
const ramp = 'Keep the radio on while passengers use the east ramp.';
const pump = 'The ramp is empty now. Run the west pump and keep the radio on.';
export const cases = [
  { title: 'Standard handover', brief: 'Keep the radio on through both checks. Connect the equipment needed for each job.', hint: 'If a machine needs both units on its feeder, put the radio on the other feeder.', beats: [
    { capacity:{ East:2, West:2 }, demand:'ramp', order:ramp },
    { capacity:{ East:2, West:2 }, demand:'pump', order:pump },
  ] },
  { title: 'West feed maintenance', brief: 'West is off until the second check. East can take three units first, then one.', hint: 'The radio needs one unit. The ramp and radio can both use East while it has three units.', beats: [
    { capacity:{ East:3, West:0 }, demand:'ramp', order:ramp },
    { capacity:{ East:1, West:2 }, demand:'pump', order:pump },
  ] },
  { title: 'Pump first', brief: 'The work order changed. Both feeders can carry two units throughout the shift.', hint: 'Read the current order. The radio and the requested machine still need separate feeds.', beats: [
    { capacity:{ East:2, West:2 }, demand:'pump', order:'Run the west pump before the passengers arrive. Keep the radio on.' },
    { capacity:{ East:2, West:2 }, demand:'ramp', order:'The pump can stop. Keep the radio on while passengers use the east ramp.' },
  ] },
];

export const devices = {
  radio: { name:'Radio', units:1, feeds:['East','West'] },
  ramp: { name:'Ramp', units:2, feeds:['East'] },
  pump: { name:'Pump', units:2, feeds:['West'] },
};

export function loadOn(wiring, feeder) {
  return Object.entries(wiring).reduce((sum,[id,where]) => sum + (where === feeder ? devices[id].units : 0),0);
}

export function startPower() {
  return { wiring:{ radio:null, ramp:null, pump:null }, device:'radio', beat:0, checks:[], message:'' };
}

export function powerMove(fixture,state,{type,id,where}) {
  if (state.outcome) return state;
  if (type === 'device' && devices[id]) return { ...state, device:id };
  if (type === 'wire' && (where === null || devices[state.device].feeds.includes(where))) return { ...state, wiring:{ ...state.wiring,[state.device]:where } };
  if (type !== 'lock') return state;
  const beat = fixture.beats[state.beat];
  const feeders = ['East','West'].map(feed => {
    const load = loadOn(state.wiring,feed);
    const capacity = beat.capacity[feed];
    return { feed, load, capacity, state: capacity === 0 ? 'Off for maintenance' : load > capacity ? 'Tripped' : 'Ready' };
  });
  const power = Object.fromEntries(Object.entries(state.wiring).map(([dev,feed]) => [dev,feeders.some(f => f.feed === feed && f.state === 'Ready')]));
  const success = power.radio && power[beat.demand];
  const summary = [
    power.radio ? 'Radio on.' : 'Radio off.',
    power[beat.demand] ? devices[beat.demand].name + ' working.' : devices[beat.demand].name + ' service missed.',
    ...feeders.filter(feed => feed.state !== 'Ready').map(feed => feed.feed + ': ' + feed.state.toLowerCase() + (feed.state === 'Tripped' ? ' at ' + feed.load + ' / ' + feed.capacity + ' units.' : '.')),
  ].join(' ');
  const checks = [...state.checks,{ success,power,feeders,summary }];
  const count = checks.filter(check => check.success).length;
  const finished = state.beat + 1 === fixture.beats.length;
  return {
    ...state, beat:state.beat+1, checks, message:summary,
    outcome: finished ? { title: count === 2 ? 'Both services delivered' : 'Service gaps recorded', text: count + ' of 2 checks kept the radio and required equipment on. Each check stays in the shift record.', success: count === 2 } : null,
  };
}
