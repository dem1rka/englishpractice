
const low = { name: 'Low-deck boat', clearance: 'Above zero and below three.', min: 1, max: 2 };
const high = { name: 'High-deck boat', clearance: 'At least three. No more than four.', min: 3, max: 4 };
const ferry = { name: 'Work ferry', clearance: 'Four or five. Five is safe.', min: 4, max: 5 };

export const cases = [
  { title: 'Low-deck return', brief: 'Two low-deck boats need the lock. Keep their deck above zero and below three.', hint: 'The tide rises by one first. Pumping out at the same time keeps the water at level two.', level: 2, drift: [1,0,-1], boats: [low,low] },
  { title: 'High-deck return', brief: 'Two high-deck boats need the lock. Use level three or four.', hint: '“At least three” includes three. You can pump before sending or catch two early openings.', level: 2, drift: [1,0,-1], boats: [high,high] },
  { title: 'Mixed traffic', brief: 'The work ferry goes first. The high-deck boat follows. Read each boat’s clearance and check the tide.', hint: 'Level five is safe for the ferry. The other boat cannot pass until the water falls to four or below.', level: 4, drift: [1,0,-1], boats: [ferry, high] },
];

const pump = { in: 1, out: -1, hold: 0, send: 0 };

export function startLock(fixture) {
  return { level: fixture.level, beat: 0, passed: 0, message: '' };
}

export function lockMove(fixture, state, { type }) {
  if (state.outcome || !Object.hasOwn(pump,type)) return state;
  const level = state.level + fixture.drift[state.beat] + pump[type];
  const beat = state.beat + 1;
  const boat = fixture.boats[state.passed];
  if (level < 0 || level > 5) {
    return { ...state, level, beat, outcome: { title: 'Safety shutoff', text: 'The level reached ' + level + '. The lock shuts outside levels zero to five.', success: false } };
  }
  const canPass = type === 'send' && level >= boat.min && level <= boat.max;
  const passed = state.passed + Number(canPass);
  const message = 'Level ' + level + '. ' + (canPass ? boat.name + ' crossed.' : type === 'send' ? 'The crew holds the boat. ' + boat.clearance : 'The boat stays in the queue.');
  const success = passed === fixture.boats.length;
  return {
    level, beat, passed, message,
    outcome: success ? { title: 'Both boats through', text: 'The last boat leaves at level ' + level + '. The outer gate closes behind it.', success }
      : beat === fixture.drift.length ? { title: 'Outer gate closed', text: message + ' ' + (fixture.boats.length - passed) + ' still waiting. ' + fixture.hint, success: false }
      : null,
  };
}
