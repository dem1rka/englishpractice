export const crews = { host: 'Host', technician: 'Technician' };
export const subjects = { actor: 'Witness', method: 'Recording', place: 'Venue' };

export const inquiries = [
  {
    title: 'Projection after closing',
    brief: 'Preserve the recording, interview Mina, and secure the venue on the record before the hall reopens.',
    hint: 'The host can interview a person. The technician can preserve an object’s recording. Once the recording is safe, a public place-focused question closes the venue.',
    person: 'Mina', object: 'the backup reel', deed: 'restart the projection', site: 'the west gallery', preposition: 'in',
    eraseAt: 1, witnessUntil: 2, closesAt: 3, confidential: true,
  },
  {
    title: 'A witness at the side door',
    brief: 'Owen is leaving after the first call. Save his account, the tablet recording, and the stage.',
    hint: 'Save Owen’s account first. He has agreed to be named, so either a private or public interview will preserve his evidence, with different hearing records.',
    person: 'Owen', object: 'the cue tablet', deed: 'replace the lighting cue', site: 'the studio stage', preposition: 'on',
    eraseAt: 2, witnessUntil: 1, closesAt: 3, confidential: false,
  },
  {
    title: 'Four calls to curtain',
    brief: 'Recover three records. A private question about the venue can hold the reset, but the witness wants to stay off the record.',
    hint: 'A private venue inquiry postpones the wipe once. An early public call can expose a confidential witness even when pursuing another subject.',
    person: 'Leila', object: 'the editing console', deed: 'replace the sound cue', site: 'the rehearsal theatre', preposition: 'in',
    eraseAt: 1, witnessUntil: 3, closesAt: 4, confidential: true,
  },
];

export function statements(fixture, alternate = false) {
  const { person, object, deed, site, preposition } = fixture;
  const place = preposition + ' ' + site;
  if (alternate) {
    return [
      { id: 'place', text: 'Where ' + person + ' used ' + object + ' to ' + deed + ' was ' + site + '.' },
      { id: 'method', text: 'It was ' + object + ' that ' + person + ' used to ' + deed + ' ' + place + '.' },
      { id: 'actor', text: 'The person who used ' + object + ' to ' + deed + ' ' + place + ' was ' + person + '.' },
    ];
  }
  return [
    { id: 'actor', text: 'It was ' + person + ' who used ' + object + ' to ' + deed + ' ' + place + '.' },
    { id: 'place', text: 'It was ' + place + ' that ' + person + ' used ' + object + ' to ' + deed + '.' },
    { id: 'method', text: 'What ' + person + ' used to ' + deed + ' ' + place + ' was ' + object + '.' },
  ];
}

export function startInquiry(fixture) {
  return {
    turn: 0, eraseAt: fixture.eraseAt, witnessLost: false, held: false,
    witness: null, copied: false, secured: false, log: [],
    message: 'Choose a recipient and a sentence, then decide who should hear it.',
  };
}

export function runInquiry(fixture, state, action) {
  if (state.outcome || action.type !== 'send' || !crews[action.crew] || !subjects[action.focus]) return state;
  if (action.audience !== 'private' && action.audience !== 'public') return state;
  const turn = state.turn + 1;
  const onRecord = action.audience === 'public';
  let { eraseAt, witnessLost, held, witness, copied, secured } = state;
  let message;
  if (action.focus === 'actor') {
    if (action.crew !== 'host') message = 'The technician can trace devices and inspect rooms. An interview needs the host.';
    else if (witness) message = 'The witness account is already on file.';
    else if (witnessLost || turn > fixture.witnessUntil) message = fixture.person + ' has left the inquiry.';
    else if (fixture.confidential && onRecord) message = fixture.person + ' declined an on-record interview.';
    else {
      witness = onRecord ? 'named' : 'sealed';
      message = onRecord ? 'The host took a named statement on the record.' : 'The host filed a sealed witness statement.';
    }
  } else if (action.focus === 'method') {
    if (action.crew !== 'technician') message = 'The host heard a question about equipment and referred it to the technician. This call is spent.';
    else if (copied) message = 'The recording already has a verified copy.';
    else if (turn > eraseAt) message = 'The automatic reset has already wiped the recording.';
    else {
      copied = true;
      message = 'The technician copied the recording before the reset.';
    }
  } else if (onRecord) {
    if (copied) {
      secured = true;
      message = 'The venue was publicly secured with the recording entered as evidence.';
    } else {
      message = 'The venue cannot close on the record until the recording has been secured.';
    }
  } else if (held || copied || turn > eraseAt) {
    message = 'There is no useful reset hold left. A private venue question cannot close the room.';
  } else {
    held = true;
    eraseAt++;
    message = 'The caretaker held the room and delayed the reset by one call.';
  }
  if (onRecord && fixture.confidential && !witness && !witnessLost && turn <= fixture.witnessUntil) {
    witnessLost = true;
    message += ' The public call exposed the inquiry and ' + fixture.person + ' left.';
  }
  const text = statements(fixture, action.alternate).find(statement => statement.id === action.focus).text;
  const log = [...state.log, { turn, text, audience: action.audience, crew: action.crew, focus: action.focus, message }];
  const next = { ...state, turn, eraseAt, witnessLost, held, witness, copied, secured, log, message };
  if (witness && copied && secured) {
    return { ...next, outcome: { success: true, title: 'The hearing can proceed', text: witness === 'sealed'
      ? 'The record lets the hearing proceed while withholding the witness’s name.'
      : 'The hearing opens with a named witness and a verified recording.' } };
  }
  if (turn === fixture.closesAt) {
    const missing = [!witness && 'witness account', !copied && 'recording', !secured && 'venue seal'].filter(Boolean);
    return { ...next, outcome: { success: false, title: 'The inquiry closed without a full record', text: 'Missing evidence: ' + missing.join(', ') + '.' } };
  }
  return next;
}
