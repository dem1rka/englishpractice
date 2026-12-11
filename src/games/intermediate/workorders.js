const work = (name, effort, due, initial = 'queued', recalled = false) => ({ name, effort, due, initial, recalled });
export const schedules = [
  {
    title: 'Keep your place',
    brief: 'Finish all three orders. Two benches are already busy, and the Intake ring is due before the Panel seal.',
    hint: 'Put off the Panel seal to free a bench. Picking it up later keeps every beat of work it already had.',
    lesson: '“Put off” delays an order. You can “pick it up” again from the point where work stopped.',
    jobs: [
      work('Safety tag', 2, 2, 'running'), { ...work('Panel seal', 3, 5, 'running'), advance: 1 }, work('Intake ring', 2, 3),
    ],
  },
  {
    title: 'The recall',
    brief: 'The old coil has been recalled. Take it out of production permanently and finish both service orders.',
    hint: 'Putting an order off only pauses it. Calling it off cancels the order. A recalled part must never leave a bench finished.',
    lesson: '“Call off” cancels the recalled order. “Put off” leaves it available for a later decision.',
    jobs: [
      work('Old coil', 1, 4, 'running', true), work('Meter bracket', 2, 2, 'running'), work('Spare lock', 2, 3),
    ],
  },
  {
    title: 'The late order',
    brief: 'Finish the inspection clip first. The Mount has already had a beat of work before your shift begins.',
    hint: 'Either bench can make room. Think about the remaining work and the due beat before putting an order off.',
    lesson: '“Take on” accepts new work. “Pick up” resumes work you had already started.',
    jobs: [
      { ...work('Mount', 4, 5, 'running'), advance: 1 }, work('Drive plate', 3, 5, 'running'), work('Inspection clip', 1, 2),
    ],
  },
];
export const commands = {
  start: ['Take on', 'Start a fresh order on a free bench.'],
  defer: ['Put off', 'Free the bench and keep the work done.'],
  resume: ['Pick up', 'Continue an order that was put off.'],
  cancel: ['Call off', 'Cancel the order permanently.'],
};
const commandResults = {
  start: ' received a free bench.',
  defer: ' was put off with its progress intact.',
  resume: ' was picked up from its previous progress.',
  cancel: ' was called off.',
};

export function startSchedule(fixture) {
  return {
    beat: 0, jobs: fixture.jobs.map(job => ({ phase: job.initial, done: job.advance ?? 0 })),
    message: 'Choose an order. Each command gives both benches a beat to work.',
  };
}

export function canCommand(state, index, command) {
  if (state.outcome || !state.jobs[index]) return false;
  const { phase } = state.jobs[index];
  const room = state.jobs.filter(job => job.phase === 'running').length < 2;
  return command === 'start' && phase === 'queued' && room ||
    command === 'resume' && phase === 'held' && room ||
    command === 'defer' && phase === 'running' ||
    command === 'cancel' && ['queued', 'running', 'held'].includes(phase);
}

export function runSchedule(fixture, state, action) {
  if (state.outcome || action.type !== 'wait' && !canCommand(state, action.index, action.type)) return state;
  const beat = state.beat + 1;
  const notes = [];
  const jobs = state.jobs.map((original, index) => {
    const job = fixture.jobs[index];
    let { phase, done } = original;
    if (index === action.index) {
      if (action.type === 'cancel') phase = 'cancelled';
      else if (action.type === 'defer') phase = 'held';
      else if (action.type === 'start' || action.type === 'resume') phase = 'running';
      if (commandResults[action.type]) notes.push(job.name + commandResults[action.type]);
    }
    if (phase === 'running') {
      done++;
      if (done === job.effort) {
        phase = 'finished';
        notes.push(job.name + ' left the bench.');
      }
    }
    return { phase, done };
  });
  const failed = fixture.jobs.find((job, index) => job.recalled
    ? jobs[index].phase === 'finished' || beat >= job.due && jobs[index].phase !== 'cancelled'
    : jobs[index].phase === 'cancelled' || beat >= job.due && jobs[index].phase !== 'finished');
  const success = fixture.jobs.every((job, index) => jobs[index].phase === (job.recalled ? 'cancelled' : 'finished'));
  const outcome = failed ? {
    success: false, title: 'The order book failed',
    text: failed.recalled ? failed.name + ' had to be called off before it left the workshop.'
      : failed.name + ' was cancelled or missed beat ' + failed.due + '. Review which work was on each bench.',
  } : success ? { success: true, title: 'Orders cleared', text: 'The workshop finished its service orders and pulled any recalled work.' } : null;
  return { beat, jobs, message: notes.join(' ') || 'A beat passed. No order finished.', outcome: outcome && { ...outcome, lesson: fixture.lesson } };
}
