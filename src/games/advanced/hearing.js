export const stances = {
  must: { phrase:'must have', act:'Issue a finding' },
  might: { phrase:'might have', act:'Hold the file' },
  cannot: { phrase:'cannot have', act:'Clear the allegation' },
};

const world = (text, supports) => ({ text, supports });
const record = (title, description, finding, survivors) => ({ title,description,finding,survivors });
export const hearings = [
  {
    title: 'The missing cue sheet',
    brief: 'The producer needs an accountable handover. Open two records and issue a finding only if every possible reconstruction supports it.',
    hint: 'The sign-out strip can place Sera in the archive. Compare it with the time window, which excludes different reconstructions.',
    lesson: '“Must have” is a deduction. The two records must eliminate the alternative explanations in this hearing.',
    person:'Sera', verb:'filed the cue sheet',
    required:'must', budget:2,
    worlds:[
      world('Sera filed it before closing.',true), world('Sera filed it during the last rehearsal.',true),
      world('Jo filed it before closing.',false), world('Nika filed it after closing.',false),
    ],
    records:[
      record('Sign-out strip','Identifies archive users during both earlier periods.','Only Sera and Jo entered before closing. Nobody entered afterward.',[0,1,2]),
      record('Late hallway photo','Shows the door, but its clock is unreliable.','The archive door stood open. The photo cannot separate these reconstructions.',[0,1,2,3]),
      record('Rehearsal log','Checks whether Jo was free to file the sheet.','Jo was on cue duty during the only opening available before closing.',[0,1,3]),
    ],
  },
  {
    title: 'A crossing in question',
    brief: 'The night watch has blamed the rider for a bridge crossing. Compare two records before clearing the allegation.',
    hint: 'The counter reduces the possible crossing times. The closure log covers the time band the counter leaves open.',
    lesson: '“Cannot have” is justified here only after both possible crossing periods are ruled out.',
    person:'The rider', verb:'crossed the bridge',
    required:'cannot', budget:2,
    worlds:[
      world('The rider crossed during the first watch.',true), world('The rider crossed during the late watch.',true),
      world('The rider waited on the riverbank.',false), world('The rider used the underpass.',false),
    ],
    records:[
      record('Glove on the path','Places an object near the bridge.','The glove was found on the path. Its owner and time of arrival are unknown.',[0,1,2,3]),
      record('Bridge counter','Counts crossings in the first watch.','The first watch recorded zero crossings.',[1,2,3]),
      record('Closure log','Records when the gate could open.','The bridge was closed throughout the late watch.',[0,2,3]),
    ],
  },
  {
    title: 'The pilot recording',
    brief: 'Two records must be cited before the producer will act. If the time remains uncertain, keep the file open.',
    hint: 'The two clocks disagree about the cut point. If both timelines survive, “might have” licenses a hold without alleging certainty.',
    lesson: '“Might have” preserves a possibility while the timing evidence leaves another explanation open.',
    person:'The crew', verb:'recorded the pilot before rehearsal',
    required:'might', budget:2,
    worlds:[
      world('The crew recorded the pilot just before rehearsal.',true), world('The crew recorded it the night before.',true),
      world('The crew recorded it just after rehearsal.',false), world('The crew recorded it after closing.',false),
    ],
    records:[
      record('Camera clock','Narrows the time to the two slots nearest rehearsal.','The clip was made just before or just after rehearsal.',[0,2]),
      record('Crew register','Confirms who was working around rehearsal.','The crew worked immediately before and after rehearsal and after closing. They were absent the night before.',[0,2,3]),
      record('Room booking','Checks whether the room was available around rehearsal.','The room was available the night before and on both sides of rehearsal. It was locked after closing.',[0,1,2]),
    ],
  },
];

export function startHearing(fixture) {
  return { opened: [], possible: fixture.worlds.map((_,index)=>index), message:'Open up to two records. Watch which reconstructions they rule out before you issue a ruling.' };
}

export function warranted(fixture,state) {
  const possible = state.possible.map(index => fixture.worlds[index].supports);
  if (possible.every(Boolean)) return 'must';
  if (possible.every(value => !value)) return 'cannot';
  return 'might';
}

export function runHearing(fixture, state, action) {
  if (state.outcome) return state;
  if (action.type === 'open' && fixture.records[action.index] && state.opened.length < fixture.budget && !state.opened.includes(action.index)) {
    const evidence = fixture.records[action.index];
    const possible = state.possible.filter(index => evidence.survivors.includes(index));
    const ruledOut = state.possible.length - possible.length;
    const message = ruledOut ? evidence.title + ' ruled out ' + ruledOut + (ruledOut === 1 ? ' reconstruction.' : ' reconstructions.') : evidence.title + ' leaves the same reconstructions possible.';
    return { ...state, opened:[...state.opened,action.index], possible, message };
  }
  if (action.type !== 'rule' || !stances[action.stance] || state.opened.length < 2) return state;
  const warrantedStance = warranted(fixture,state);
  const success = warrantedStance === action.stance && warrantedStance === fixture.required;
  const reason = warrantedStance === 'must' ? 'Every surviving reconstruction supports the claim.'
    : warrantedStance === 'cannot' ? 'Every surviving reconstruction rules the claim out.'
    : 'The records still allow it to have happened or not to have happened.';
  return { ...state, choice:action.stance, outcome: {
    success, title: success ? { must:'Finding entered', might:'File held open', cannot:'Allegation cleared' }[action.stance] : 'Ruling returned',
    lesson: fixture.lesson,
    text: success ? reason + ' The hearing can record this action.'
      : reason + (action.stance === warrantedStance ? ' The assignment required stronger evidence before closing the file.' : ' The language is grammatical, but the wording does not match the available evidence.'),
  } };
}
