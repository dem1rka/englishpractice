
export const jobs = { fuel: { name: 'Fuel', duration: 1 }, unload: { name: 'Unload', duration: 2 }, inspect: { name: 'Inspect', duration: 1 } };
export const cases = [
  { title: 'The officer at two', brief: 'The officer is here at minute two only. If you call, she can come at minute four instead. Fuel before unloading. Unloading takes two minutes together.', hint: 'Leave two neighboring minutes for unload. The inspection takes one minute.', confirmed: 2, backup: 4 },
  { title: 'The officer at four', brief: 'The officer is here at minute four only. If you call, she can come at minute two instead. Fuel before unloading. Unloading takes two minutes together.', hint: 'Intervals 2–3 can carry the two-minute unloading job. Keep the officer at the confirmed time.', confirmed: 4, backup: 2 },
  { title: 'The lane closes early', brief: 'The film crew needs the lane by minute five. The officer comes at minute one. Fuel before unloading. Finish unloading before the lane closes.', hint: 'An inspection at one leaves minute two for fuel and two open minutes after it.', confirmed: 1, backup: 4 },
];

export function startSlot() {
  return { selected: 'fuel', bookings: {}, minute: 0, called: false, running: false, done: {}, message: '' };
}

export function retrySlot(previous) {
  return { ...startSlot(), bookings: previous.bookings };
}

export function inspectionTime(fixture, state) {
  return state.called ? fixture.backup : fixture.confirmed;
}

export function jobAt(bookings, minute) {
  return Object.entries(bookings).find(([id, start]) => minute >= start && minute < start + jobs[id].duration)?.[0];
}

export function slotMove(fixture, state, { type, id, minute }) {
  if (state.outcome) return state;
  if (state.running) return type === 'step' ? runSlot(fixture, state) : state;
  if (type === 'select' && jobs[id]) return { ...state, selected: id };
  if (type === 'call' && !state.called) return { ...state, called: true, message: 'Backup confirmed for minute ' + fixture.backup + '.' };
  if (type === 'remove' && state.bookings[id]) {
    const bookings = { ...state.bookings };
    delete bookings[id];
    return { ...state, bookings, message: jobs[id].name + ' removed from the lane.' };
  }
  if (type === 'book' && Number.isInteger(minute) && minute >= 1 && minute <= 4) {
    const bookings = { ...state.bookings };
    delete bookings[state.selected];
    const job = jobs[state.selected];
    const span = Array.from({length:job.duration}, (_, i) => minute + i);
    if (span.some(slot => slot > 4 || jobAt(bookings,slot))) {
      return { ...state, message: job.name + ' needs ' + job.duration + ' free consecutive ' + (job.duration === 1 ? 'minute.' : 'minutes.') };
    }
    return { ...state, bookings: { ...bookings, [state.selected]: minute }, message: job.name + ' reserved at minute ' + minute + '.' };
  }
  if (type === 'run') {
    return { ...state, running: true, message: 'The lane opens. The timetable is locked for this run.' };
  }
  return state;
}

function runSlot(fixture, state) {
  const minute = state.minute + 1;
  const done = { ...state.done };
  const id = jobAt(state.bookings, minute);
  let message = 'Minute ' + minute + ' is empty.';
  if (id) {
    if (id === 'inspect' && minute !== inspectionTime(fixture,state)) {
      done[id] = 'Deferred: the officer is here at minute ' + inspectionTime(fixture,state) + '.';
    } else if (id === 'unload' && state.bookings[id] === minute && done.fuel !== 'Complete') {
      done[id] = 'Deferred: fuel must finish before unloading starts.';
    } else if (!done[id]) {
      done[id] = id === 'unload' && state.bookings[id] === minute ? 'In service' : 'Complete';
    } else if (done[id] === 'In service') {
      done[id] = 'Complete';
    }
    message = jobs[id].name + ' · ' + done[id];
  }
  if (minute < 4) return { ...state, minute, done, message };
  const missing = Object.keys(jobs).filter(id => done[id] !== 'Complete');
  const success = !missing.length;
  const reasons = missing.map(id => jobs[id].name + ' — ' + (done[id] ?? 'No time was reserved.'));
  return {
    ...state, minute, done, message, running: false,
    outcome: { title: success ? 'Lane cleared' : 'Service deferred', text: success ? (state.called ? 'All three jobs complete with the standby appointment.' : 'All three jobs complete. The backup call is still available.') : reasons.join(' '), success },
  };
}
