const source = (title, line) => ({ title, line });
const link = (from, to, line) => ({ from, to, line });
export const segments = [
  {
    title: 'The last ferry',
    brief: 'The editor wants to air the case for one trial crossing. Stop the announcement of permanent service while keeping two independent sources for the trial.',
    hint: 'A timetable and a count can support a trial. A petition is evidence of interest, but “therefore permanently” goes farther than it can support.',
    lesson: '“Therefore” signals a conclusion. The timetable establishes next Friday, so it supports the trial only.',
    credits: 1, support: 2, burden: 2,
    sources: {
      table: source('Timetable', 'One boat is available next Friday.'),
      count: source('Passenger count', 'Thirty people missed the last departure.'),
      petition: source('Petition', 'Fifty people signed for a later crossing.'),
    },
    nodes: { narrow: 'Air one trial crossing', broad: 'Announce a permanent service' },
    edges: [
      link('table','narrow','Since one boat is available next Friday, a trial is feasible.'),
      link('count','narrow','Given the missed departures, a trial could reveal demand.'),
      link('table','broad','A boat is available next Friday. Therefore, it is available indefinitely.'),
      link('petition','broad','People support the idea. Consequently, permanent staffing is guaranteed.'),
    ],
  },
  {
    title: 'The blackout',
    brief: 'Keep the rights to broadcast the two documented outage blocks. Prevent the desk from attributing every outage to one cause.',
    hint: 'A comparison may preserve both observations without endorsing their cause. Two statements that descend from one source are still one source.',
    lesson: '“By contrast” connects differences that the logs support. Repeating the caller’s version adds no independent corroboration.',
    credits: 1, support: 2, burden: 1,
    sources: {
      east: source('East log', 'East went dark at 21:06.'),
      west: source('West log', 'West went dark at 21:11.'),
      caller: source('Radio caller', 'A caller mentioned a loose switch.'),
    },
    nodes: { narrow:'Air the two outages', branch:'The caller identified the cause', broad:'Blame the switch for every outage' },
    edges: [
      link('east','narrow','The east log records 21:06.'),
      link('west','narrow','By contrast, the west log records 21:11.'),
      link('caller','branch','A caller mentioned a switch. Therefore, it was the cause.'),
      link('branch','broad','If the caller was right, every outage had the same cause.'),
      link('branch','broad','The cause is known, so tell both districts the switch was to blame.'),
    ],
  },
  {
    title: 'The loading bay',
    brief: 'Air the monitored safety test. Prevent an all-clear announcement and keep three independent sources attached to the test.',
    hint: 'Removing a source may also remove a useful line to the trial. You have two challenges. Target the links that overstate the evidence.',
    lesson: '“Nevertheless” lets a qualified proposal acknowledge a limit. “Hence” still requires enough evidence for the scope of the conclusion.',
    credits: 2, support: 3, burden: 1,
    sources: {
      shift: source('Shift record', 'One shift ran without serious delay.'),
      log: source('Load log', 'Loads were light in the trial period.'),
      survey: source('Crew survey', 'The crew requested a controlled test.'),
    },
    nodes: { narrow:'Recommend a monitored test', broad:'Declare the bay safe in all conditions' },
    edges: [
      link('shift','narrow','A trial went well, so repeat it with monitoring.'),
      link('log','narrow','The loads were light. Nevertheless, a controlled test can broaden the evidence.'),
      link('survey','narrow','The crew asked for a controlled test.'),
      link('shift','broad','Nothing went wrong in one shift. Hence the bay is safe every day.'),
      link('log','broad','Loads were light during the test. Accordingly, the bay is safe at any load.'),
    ],
  },
];

export const nodeName = (fixture, id) => fixture.sources[id]?.title ?? fixture.nodes[id];

export function signalEvidence(fixture, state, target) {
  return Object.keys(fixture.sources).filter(id => {
    if (state.removed.includes(id)) return false;
    const found = new Set([id]);
    const pending = [id];
    for (const from of pending) {
      fixture.edges.forEach((edge, index) => {
        if (edge.from === from && !state.cuts.includes(index) && !found.has(edge.to)) {
          found.add(edge.to);
          pending.push(edge.to);
        }
      });
    }
    return found.has(target);
  });
}

export function startSegment(fixture) {
  return { credits: fixture.credits, cuts: [], removed: [], message: 'Follow each link from its source to the bulletin. Spend a challenge on a link or withdraw a whole source.' };
}
export function runSegment(fixture, state, action) {
  if (state.outcome) return state;
  if (action.type === 'cut' && state.credits && fixture.edges[action.index] && !state.cuts.includes(action.index)) {
    const { from,to } = fixture.edges[action.index];
    if (state.removed.includes(from)) return state;
    return { ...state, credits: state.credits - 1, cuts: [...state.cuts, action.index], message: 'Challenge sustained. The link from ' + nodeName(fixture,from) + ' to ' + nodeName(fixture,to) + ' is cut.' };
  }
  if (action.type === 'withdraw' && state.credits && fixture.sources[action.id] && !state.removed.includes(action.id)) {
    return { ...state, credits: state.credits - 1, removed: [...state.removed, action.id], message: nodeName(fixture,action.id) + ' was withdrawn from every claim.' };
  }
  if (action.type !== 'air') return state;
  const grounded = signalEvidence(fixture,state,'narrow').length >= fixture.support;
  const inflated = signalEvidence(fixture,state,'broad').length >= fixture.burden;
  const success = grounded && !inflated;
  return { ...state, outcome: {
    success, title: success ? 'Bulletin cleared' : 'Broadcast rejected',
    lesson: fixture.lesson,
    text: success ? 'The measured claim can be aired. The broader statement fell below the evidence threshold.'
      : !grounded ? 'Too few independent sources still reach the measured claim.' : 'The overstatement still has a live route into the bulletin.',
  } };
}
