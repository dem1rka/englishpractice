export const rooms = { gallery: 'Gallery', annex: 'Annex' };
export const subjects = {
  registered: 'Registered societies',
  stewarded: 'Groups with a steward',
  invited: 'Invited exhibitors',
  commercial: 'Commercial contractors',
  all: 'All applicants',
};
export const qualifiers = {
  none: '',
  contractors: ', except commercial contractors',
  invitations: ', unless they lack a written invitation',
  evenInvited: ', even if they have a written invitation',
};

const baseDraft = { effect: 'grant', subject: 'registered', room: 'either', start: 'from', qualifier: 'none' };
const fields = {
  effect: ['grant','deny'],
  subject: Object.keys(subjects),
  room: ['either', ...Object.keys(rooms)],
  start: ['from','after'],
  qualifier: Object.keys(qualifiers),
};

export const dockets = [
  {
    title: 'Opening night',
    brief: 'Open the show for the Choir and Night Paper. Keep Express off the register. The Choir needs the Gallery.',
    hint: 'A room booked in the first window stays booked. Night Paper can move to the Annex. A new exception does not touch a signed ruling.',
    capacity: { gallery: 1, annex: 1 },
    applicants: [
      { id: 'choir', name: 'The Choir', window: 0, room: 'gallery', hour: 19, tags: ['registered','stewarded'], goal: 'grant', needs: 'gallery' },
      { id: 'paper', name: 'Night Paper', window: 1, room: 'gallery', hour: 20, tags: ['stewarded'], flexible: true, goal: 'grant' },
      { id: 'express', name: 'Express', window: 1, room: 'annex', hour: 19, tags: ['stewarded','commercial'], goal: 'deny' },
    ],
  },
  {
    title: 'The inherited rider',
    brief: 'Rehearsal and the invited Restorers should get rooms. Refuse commercial bookings, even if the previous registrar would have admitted them.',
    hint: 'The inherited rider admitted stewarded groups. A newer denial applies first. “From 18:00” includes 18:00 itself.',
    capacity: { gallery: 1, annex: 1 },
    inherited: [{ ...baseDraft, subject: 'stewarded' }],
    applicants: [
      { id: 'northlight', name: 'Northlight', window: 0, room: 'gallery', hour: 19, tags: ['stewarded','commercial','invited'], goal: 'deny' },
      { id: 'rehearsal', name: 'Rehearsal', window: 0, room: 'annex', hour: 18, tags: ['registered','stewarded'], goal: 'grant' },
      { id: 'restorers', name: 'Restorers', window: 1, room: 'gallery', hour: 18, tags: ['invited'], goal: 'grant' },
    ],
  },
  {
    title: 'The quiet annex',
    brief: 'Keep the Annex for Coal and Glass. Refuse both commercial groups. Glass needs a quiet space, and the Gallery was reserved in advance.',
    hint: 'Glass and Coal both have written invitations. An invitation can satisfy one condition and still leave a group outside a separate exception.',
    capacity: { gallery: 0, annex: 2 },
    inherited: [{ ...baseDraft, subject: 'commercial', effect: 'deny' }],
    applicants: [
      { id: 'coal', name: 'Coal Collective', window: 0, room: 'annex', hour: 18, tags: ['stewarded','invited'], goal: 'grant', needs: 'annex' },
      { id: 'meridian', name: 'Meridian', window: 0, room: 'annex', hour: 18, tags: ['commercial','invited'], goal: 'deny' },
      { id: 'glass', name: 'Glass Project', window: 1, room: 'gallery', hour: 20, tags: ['invited'], flexible: true, goal: 'grant', needs: 'annex' },
      { id: 'flare', name: 'Flare Events', window: 1, room: 'annex', hour: 20, tags: ['commercial','stewarded'], goal: 'deny' },
    ],
  },
];

export function wording(rule) {
  const venue = rule.room === 'either' ? 'a venue' : 'the ' + rooms[rule.room];
  const time = rule.start === 'from' ? 'from 18:00 onward' : 'after 18:00';
  return subjects[rule.subject] + (rule.effect === 'deny' ? ' may not book ' : ' may book ') + venue + ' ' + time + qualifiers[rule.qualifier] + '.';
}

function matches(rule, applicant, room) {
  if (rule.room !== 'either' && rule.room !== room) return false;
  if (applicant.hour === 18 && rule.start === 'after') return false;
  if (rule.subject !== 'all' && !applicant.tags.includes(rule.subject)) return false;
  if (rule.qualifier === 'contractors' && applicant.tags.includes('commercial')) return false;
  if (rule.qualifier === 'invitations' && !applicant.tags.includes('invited')) return false;
  return true;
}

export function startDocket(fixture) {
  return {
    window: 0, riders: fixture.inherited ?? [], draft: null, sealed: [],
    placements: Object.fromEntries(fixture.applicants.map(({ id, room }) => [id, room])),
    message: 'Draft one rider or let the existing rules stand. Review the room allocations before you seal them.',
  };
}

export function previewDocket(fixture, state) {
  if (state.outcome) return [];
  const policy = state.draft ? [...state.riders, state.draft] : state.riders;
  const free = { ...fixture.capacity };
  for (const record of state.sealed) if (record.effect === 'grant') free[record.room]--;
  return fixture.applicants.filter(entry => entry.window === state.window).map(entry => {
    const room = state.placements[entry.id];
    const matched = policy.findLast(rule => matches(rule, entry, room));
    const eligible = matched?.effect === 'grant';
    const effect = eligible && free[room] > 0 ? 'grant' : 'deny';
    if (effect === 'grant') free[room]--;
    const reason = !matched ? 'Closing rule. Neither venue accepts bookings without a rider.'
      : eligible && effect === 'deny' ? rooms[room] + ' already has its full allocation. The rider allowed the booking.'
      : wording(matched);
    return { id: entry.id, name: entry.name, room, effect, eligible, reason };
  });
}

export function runDocket(fixture, state, action) {
  if (state.outcome) return state;
  if (action.type === 'draft') return { ...state, draft: { ...baseDraft } };
  if (action.type === 'clear') return { ...state, draft: null };
  if (action.type === 'field' && state.draft && fields[action.field]?.includes(action.value)) {
    return { ...state, draft: { ...state.draft, [action.field]: action.value } };
  }
  if (action.type === 'move') {
    const entry = fixture.applicants.find(item => item.id === action.id);
    if (entry?.window !== state.window || !entry.flexible || !rooms[action.room]) return state;
    return { ...state, placements: { ...state.placements, [entry.id]: action.room } };
  }
  if (action.type !== 'seal') return state;
  const sealed = [...state.sealed, ...previewDocket(fixture, state)];
  const riders = state.draft ? [...state.riders, state.draft] : state.riders;
  const next = { ...state, sealed, riders, draft: null, window: state.window + 1, message: 'Window sealed. Those decisions and their room assignments are now binding.' };
  if (next.window < 2) return next;
  const missed = fixture.applicants.flatMap(entry => {
    const record = sealed.find(item => item.id === entry.id);
    if (record.effect !== entry.goal) return [entry.name + (entry.goal === 'grant' ? ' needed a permit.' : ' needed to be refused.')];
    if (entry.goal === 'deny' && record.eligible) return [entry.name + ' needed to be barred by policy. A full room only turned the booking away this time.'];
    if (entry.needs && record.room !== entry.needs) return [entry.name + ' needed the ' + rooms[entry.needs] + '.'];
    return [];
  });
  const success = missed.length === 0;
  return { ...next, outcome: {
    success,
    title: success ? 'The evening opens' : 'The register is contested',
    text: success ? 'The intended bookings are sealed and the barred applicants are off the register.' : missed.join(' '),
  } };
}
