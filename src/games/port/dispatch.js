
export const cases = [
  { title: 'The West gate', fault: 'gate', brief: 'Van 4 is at West. The van was on at 18:00. Find out what is stopping it now.', hint: 'The driver can tell you if the van is on. The gate sensor shows if the road is clear.' },
  { title: 'A quiet engine', fault: 'power', brief: '“I saw Van 4 at West at 18:02. I did not see why it stopped.” It is 18:04 now.', hint: '“Is the van on?” checks now. “Was the van on?” checks the past. If it has no power now, check the cabinet.' },
  { title: 'A late scan', fault: 'north', brief: '“The box was at West at 18:02.” The driver has a new message. It is 18:04 now.', hint: 'Find out where the box is now. The berth ledger records where it was last scanned.' },
];

export const sources = [
  ['now', 'Ask “Is the van on?”', 'Driver', '18:04'],
  ['past', 'Ask “Was the van on at 18:00?”', 'Driver', '18:00'],
  ['where', 'Ask “Where is the box now?”', 'Driver', '18:04'],
  ['gate', 'Read the gate sensor', 'Gate sensor', '18:04'],
  ['power', 'Open the cabinet record', 'Power cabinet', '18:04'],
  ['north', 'Read the berth ledger', 'Berth ledger', '18:04'],
];

export const crews = [
  ['gate', 'Send the gate crew'],
  ['power', 'Send the power crew'],
  ['north', 'Redirect to North'],
];

export function initialDispatch() {
  return { remaining: 3, records: [], pin: null, status: null, message: '', outcome: null };
}

export function dispatchMove(fixture, state, action) {
  if (state.outcome) return state;
  const { fault } = fixture;
  const { type, id } = action;
  if (type === 'pin') {
    if (!state.records.some(record => record.id === id)) return state;
    return { ...state, pin: state.pin === id ? null : id };
  }
  if (type === 'read') {
    const source = sources.find(([key]) => key === id);
    if (!source) return state;
    const previous = state.records.find(record => record.id === id);
    if (previous) return { ...state, message: previous.text };
    const statements = {
      now: fault === 'power' ? 'No. The van is off.' : 'Yes. The van is on.',
      past: 'Yes. The van was on at 18:00.',
      where: fault === 'north' ? 'The box is at North now.' : 'The box is in Van 4 at West.',
      gate: fault === 'gate' ? 'The West gate is closed. Van 4 is at West.' : 'The West gate is open.',
      power: fault === 'power' ? 'The cable is out. The van has no power.' : 'The cable is in. Power is on.',
      north: fault === 'north' ? 'Latest scan: box at North.' : 'Latest scan: box at West.',
    };
    const remaining = state.remaining - 1;
    return {
      ...state, remaining, records: [...state.records, { id, source: source[2], time: source[3], text: statements[id] }],
      message: statements[id],
      outcome: remaining === 0 ? { title: 'Handover missed', text: 'The last slot went to a record. Leave one slot for a crew.', success: false } : null,
    };
  }
  if (type !== 'send' || !crews.some(([key]) => key === id)) return state;
  const recovered = id === fault;
  const verified = recovered && state.pin === fault;
  const effects = {
    gate: 'The gate crew opens the West gate.',
    power: 'The power crew connects the cable.',
    north: 'The crew looks for the box at North.',
  };
  const needed = { gate: 'The gate sensor at 18:04 shows the closed gate.', power: 'The cabinet record at 18:04 shows the loose cable.', north: 'The berth ledger at 18:04 locates the box at North.' };
  return {
    ...state, remaining: state.remaining - 1, status: recovered ? 'departed' : 'stopped', departure: recovered && fault === 'north' ? 'north' : 'west',
    outcome: {
      title: verified ? 'Verified dispatch' : recovered ? 'Unverified recovery' : 'Handover missed',
      text: effects[id] + ' ' + (recovered ? 'The shipment leaves. ' : 'The shipment is still waiting. ') + needed[fault],
      success: recovered, verified,
    },
  };
}
