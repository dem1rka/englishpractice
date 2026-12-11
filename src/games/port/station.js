
export const cases = [
  { title: 'Ice on the ramp', brief: 'Take the whole party to the platform in five minutes. The ramp is icy. Stay indoors. One passenger uses a wheelchair.', hint: 'The lift is beside the café. A stair can be open and still be unusable for this party.', ramp: false, lift: true, wheelchair: true },
  { title: 'Lift service', brief: 'The lift is closed until morning. The outside ramp is open. Take the whole party to the platform in five minutes.', hint: 'Look for the route outside. Allow two minutes between the ramp and the platform.', ramp: true, lift: false, wheelchair: true },
  { title: 'The last connection', brief: 'The lift, ramp and stairs are open. This party can use stairs. Reach the platform in five minutes.', hint: 'The stairs link straight to the platform. The café route is also possible.', ramp: true, lift: true, wheelchair: false },
];
export const nodes = { S: 'Concourse', C: 'Café', L: 'Lift', T: 'Stairs', R: 'Ramp', P: 'Platform' };
const edges = [['S','C',1],['C','L',1],['L','P',1],['S','T',1],['T','P',1],['S','R',1],['R','P',2]];

export function legs(fixture, at) {
  return edges.filter(edge => edge.includes(at)).map(([a,b,cost]) => {
    const to = a === at ? b : a;
    const path = [a,b];
    const notice = path.includes('T') && fixture.wheelchair ? 'This party needs a level route.'
      : path.includes('L') && !fixture.lift ? 'The lift is closed for service.'
      : path.includes('R') && !fixture.ramp ? 'Ice outside. Take an indoor route.'
      : '';
    return { to, cost, notice };
  });
}

export function startStation() {
  return { at: 'S', time: 0, plan: [], message: '' };
}

export function stationMove(fixture, state, { type, to }) {
  if (state.outcome) return state;
  if (type === 'undo') return { ...state, plan: state.plan.slice(0, -1) };
  const { at, plan } = state;
  if (type === 'preview') {
    if (plan.length >= 5 || !legs(fixture, plan.at(-1) ?? at).some(leg => leg.to === to)) return state;
    return { ...state, plan: [...plan, to] };
  }
  const leg = legs(fixture, at).find(option => option.to === to);
  if (type !== 'move' || !leg) return state;
  const time = state.time + (leg.notice ? 1 : leg.cost);
  const position = leg.notice ? at : to;
  const success = position === 'P' && time <= 5;
  const message = leg.notice || 'The party is now at ' + nodes[position] + '.';
  return {
    at: position, time, plan: [], message,
    outcome: success ? { title: 'Party on board', text: 'Everyone reaches the train at minute ' + time + '.', success }
      : time >= 5 ? { title: 'The train has left', text: message + ' The train leaves at minute five. ' + fixture.hint, success: false }
      : null,
  };
}
