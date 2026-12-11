export const landings = { north: 'North Landing', south: 'South Landing' };
export const routes = {
  cut: { title: 'Narrows', duration: 2 },
  outer: { title: 'Outer channel', duration: 4 },
};

export const watches = [
  {
    id: 'dusk', title: 'The dusk watch',
    brief: 'Deliver Alder and Lark to the landings requested in the calls. The Narrows can take one boat at a time.',
    hint: 'The caller’s location gives “here” its meaning. “Before the fourth bell” leaves bells one to three. A boat can depart directly on the next bell after you signal it.',
    closed: [], limit: 5,
    calls: [
      { boat: 'Alder', caller: 'Maya', dock: 'north', from: 1, by: 3, text: 'Could you send Alder here? It has to be in before the fourth bell.' },
      { boat: 'Lark', caller: 'Rafi', dock: 'south', from: 1, by: 5, text: 'Bring Lark over to me, please. It can come as late as the fifth bell.' },
    ],
  },
  {
    id: 'survey', title: 'The survey launch',
    brief: 'One boat cannot take the long channel. The other must arrive during the handover window.',
    hint: '“By the third bell” includes bell three. “After the third” starts at bell four. A two-bell route that starts on bell three arrives on bell four.',
    closed: [], limit: 5,
    calls: [
      { boat: 'Alder', caller: 'Rafi', dock: 'north', from: 4, by: 5, text: 'We can take Alder after the third bell, but it needs to be here by the fifth.' },
      { boat: 'Lark', caller: 'Maya', station: 'north', dock: 'south', from: 1, by: 3, cutOnly: true, text: 'Lark needs to reach South Landing by the third bell. Tell the crew not to take the outer channel.' },
    ],
  },
  {
    id: 'blackout', title: 'Blackout at the Narrows',
    brief: 'The Narrows closes on bells two and three. Plan around the outage and the two callers’ arrival windows.',
    hint: 'A route has to stay safe for its whole duration. “Not until the fifth bell” allows an arrival on five. You can prepare a signal and choose when to send it.',
    closed: [2, 3], limit: 6,
    calls: [
      { boat: 'Alder', caller: 'Maya', dock: 'south', from: 1, by: 4, text: 'Please send Alder over here. It needs to arrive before the fifth bell. Either channel is fine.' },
      { boat: 'Lark', caller: 'Rafi', station: 'south', dock: 'north', from: 5, by: 6, text: 'Send Lark to the landing opposite this one. The crew there cannot take it until the fifth bell. The sixth is fine too.' },
    ],
  },
];

export function startWatch(fixture) {
  return {
    bell: 0,
    boats: fixture.calls.map(({ boat }) => ({ boat, dock: '', route: '', phase: 'waiting', progress: 0 })),
    message: 'Open a call, then signal a landing and channel.',
  };
}

function reviseBoat(state, action) {
  const boat = state.boats[action.index];
  if (!boat || (boat.phase !== 'waiting' && boat.phase !== 'staged')) return state;
  let next;
  if (action.type === 'dock' && landings[action.value]) next = { ...boat, dock: action.value };
  if (action.type === 'route' && routes[action.value]) next = { ...boat, route: action.value };
  if (action.type === 'signal' && boat.dock && boat.route) {
    next = { ...boat, phase: boat.phase === 'waiting' ? 'staged' : 'waiting' };
  }
  if (!next) return state;
  const message = action.type === 'signal'
    ? boat.boat + (next.phase === 'staged' ? ' got the signal and leaves on the next bell.' : ' will hold at its mooring.')
    : boat.boat + ' received a new instruction.';
  return { ...state, boats: state.boats.map((entry, index) => index === action.index ? next : entry), message };
}

function stop(state, title, text, success = false) {
  return { ...state, message: text, outcome: { success, title, text } };
}

export function advanceWatch(fixture, state, action) {
  if (state.outcome) return state;
  if (action.type !== 'bell') return reviseBoat(state, action);
  const bell = state.bell + 1;
  const boats = state.boats.map(boat => boat.phase === 'staged' ? { ...boat, phase: 'sailing' } : boat);
  const sailing = boats.filter(boat => boat.phase === 'sailing');
  const inNarrows = sailing.filter(boat => boat.route === 'cut');
  const live = { ...state, bell, boats };
  if (inNarrows.length > 1) return stop(live, 'Traffic stopped', 'Both crews entered the Narrows on the same bell. Stagger their signals or use the outer channel.');
  if (inNarrows.length && fixture.closed.includes(bell)) return stop(live, 'Channel blocked', 'The Narrows closed on bell ' + bell + ' while ' + inNarrows[0].boat + ' was in it.');
  const denied = fixture.calls.find((call, index) => call.cutOnly && boats[index].phase === 'sailing' && boats[index].route === 'outer');
  if (denied) return stop(live, 'Crew refused the route', denied.caller + ' told ' + denied.boat + ' not to take the outer channel. The crew held offshore.');

  const events = [];
  const progressed = boats.map(boat => {
    if (boat.phase !== 'sailing') return boat;
    const progress = boat.progress + 1;
    const arriving = progress === routes[boat.route].duration;
    events.push(boat.boat + (arriving ? ' reached ' + landings[boat.dock] + '.' : ' is under way.'));
    return { ...boat, progress, phase: arriving ? 'arrived' : 'sailing', arrival: arriving ? bell : undefined };
  });
  const next = { ...live, boats: progressed, message: events.join(' ') || 'Both moorings are quiet. The clock moved one bell.' };
  for (const [index, call] of fixture.calls.entries()) {
    const boat = progressed[index];
    if (boat.phase === 'arrived') {
      if (boat.dock !== call.dock) {
        const explanation = call.station
          ? call.caller + ' called from ' + landings[call.station] + ' but requested ' + landings[call.dock] + '.'
          : call.caller + ' was at ' + landings[call.dock] + '. That was the “here” in the call.';
        return stop(next, 'Wrong landing', explanation);
      }
      if (boat.arrival < call.from) return stop(next, 'Arrived too early', boat.boat + ' arrived on bell ' + bell + '. ' + call.caller + ' could first receive it on bell ' + call.from + '.');
    } else if (bell >= call.by) {
      return stop(next, 'Arrival missed', boat.boat + ' was due by bell ' + call.by + '. It had not reached ' + landings[call.dock] + ' when the bell rang.');
    }
  }
  return progressed.every(boat => boat.phase === 'arrived')
    ? stop(next, 'Both crews received', 'The landings confirmed both boats inside their arrival windows.', true)
    : next;
}
