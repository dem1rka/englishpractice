export const basinCapacity = 3;
export const orders = {
  pump: {
    name: 'Pump',
    clauses: [
      ['yard2', 'Pump two units if the yard has at least two.', 'At least two'],
      ['yard3', 'Pump two units unless the yard has fewer than three.', 'Unless below three'],
      ['yard1', 'Pump as soon as water enters the yard.', 'As soon as water enters'],
    ],
  },
  divert: {
    name: 'Divert',
    clauses: [
      ['yard2Room', 'If the yard has at least two units, divert one unless the basin is full.', 'Unless full'],
      ['yard2Full', 'If the yard has at least two units, divert one unless the basin is below capacity.', 'Unless below limit'],
      ['yard1Room', 'If the yard has any water and the basin has room, divert one.', 'Any water if there is room'],
    ],
  },
  release: {
    name: 'Release',
    clauses: [
      ['openFull', 'If the outlet is clear and the basin is full, release one unit to sea.', 'If open and full'],
      ['openDry', 'Release one unit if the outlet is clear, unless it is raining.', 'If open unless raining'],
      ['openAny', 'Release one unit whenever the outlet is clear.', 'Whenever it is open'],
    ],
  },
};

export const storms = [
  {
    title: 'Rain over the apron',
    brief: 'Keep the apron usable at every checkpoint. You have one pump charge and need at least two units in reserve.',
    hint: 'Try using the basin before spending the battery. “Unless the basin is full” allows diversion while it has room.',
    startBasin: 1, yardLimit: 1, finishYard: 1, reserve: 2,
    forecast: [{ rain: 2 }, { rain: 1 }, { rain: 1 }],
  },
  {
    title: 'The estuary window',
    brief: 'The basin is full. The first checkpoint is your only safe outlet before the heavy rain.',
    hint: 'A release at the first checkpoint opens one slot. Keep enough reserve by diverting before you run the pump.',
    startBasin: 3, yardLimit: 1, finishYard: 1, reserve: 2,
    forecast: [{ rain: 0, outlet: true }, { rain: 2 }, { rain: 2 }, { rain: 0 }],
  },
  {
    title: 'Clear the apron',
    brief: 'The loading crew can work through two units of water. Leave at most one by the last checkpoint.',
    hint: 'Every order reads the water after the rain. There is an outlet window between showers. If two rules could run, order matters.',
    startBasin: 1, yardLimit: 2, finishYard: 1, reserve: 2,
    forecast: [{ rain: 1 }, { rain: 2 }, { rain: 0, outlet: true }, { rain: 2 }, { rain: 1 }],
  },
];

export function startStorm(fixture) {
  return {
    tick: 0,
    yard: 0,
    basin: fixture.startBasin,
    charge: 1,
    priority: ['pump', 'divert', 'release'],
    rules: { pump: 'yard2', divert: 'yard2Full', release: 'off' },
    edits: 1,
    editing: true,
    history: [],
    message: 'Set the standing orders, then advance to the first forecast checkpoint.',
  };
}

function qualifies(clause, { yard, basin, weather }) {
  switch (clause) {
    case 'yard1': return yard > 0;
    case 'yard2': return yard >= 2;
    case 'yard3': return yard >= 3;
    case 'yard2Room': return yard >= 2 && basin < basinCapacity;
    case 'yard2Full': return yard >= 2 && basin >= basinCapacity;
    case 'yard1Room': return yard > 0 && basin < basinCapacity;
    case 'openFull': return weather.outlet && basin === basinCapacity;
    case 'openDry': return weather.outlet && weather.rain === 0;
    case 'openAny': return weather.outlet;
    default: return false;
  }
}

function equipmentBlock(id, { yard, basin, charge, weather }) {
  if (id === 'pump' && !charge) return 'the battery was empty';
  if (id === 'divert' && basin >= basinCapacity) return 'the basin could not receive more water';
  if (id === 'release' && !weather.outlet) return 'the outlet was shut';
  if (id === 'release' && basin === 0) return 'the basin was dry';
  if (id !== 'release' && yard === 0) return 'the apron was dry';
  return '';
}

function advanceWater(fixture, state) {
  const weather = fixture.forecast[state.tick];
  const tick = state.tick + 1;
  let yard = state.yard + weather.rain;
  let { basin, charge } = state;
  const readings = [];
  let fired;
  for (const id of state.priority) {
    const clause = state.rules[id];
    if (clause === 'off') continue;
    const phrase = orders[id].clauses.find(([key]) => key === clause)[1];
    if (!qualifies(clause, { yard, basin, weather })) {
      readings.push(phrase + ' Condition not met.');
      continue;
    }
    const blocked = equipmentBlock(id, { yard, basin, charge, weather });
    if (blocked) {
      readings.push(phrase + ' Skipped because ' + blocked + '.');
      continue;
    }
    fired = id;
    if (id === 'pump') {
      const amount = Math.min(yard, 2);
      yard -= amount;
      charge = 0;
      readings.push('Pumped ' + amount + ' to sea. Battery spent.');
    } else if (id === 'divert') {
      yard--;
      basin++;
      readings.push('Diverted one from the apron into reserve.');
    } else {
      basin--;
      readings.push('Released one from reserve to the estuary.');
    }
    break;
  }
  const message = readings[readings.length - 1] ?? 'Rain entered the apron. All orders were off.';
  const entry = { tick, fired, yard, basin, charge, readings };
  const next = { ...state, yard, basin, charge, tick, editing: false, history: [...state.history, entry], message };
  if (yard > fixture.yardLimit) {
    return { ...next, outcome: { success: false, title: 'Apron flooded', text: 'Checkpoint ' + tick + ' left ' + yard + ' units on the apron. The safe limit was ' + fixture.yardLimit + '.' } };
  }
  if (tick < fixture.forecast.length) return next;
  if (basin < fixture.reserve || yard > fixture.finishYard) {
    const reasons = [];
    if (basin < fixture.reserve) reasons.push('Only ' + basin + ' units stayed in reserve. The crew needed ' + fixture.reserve + '.');
    if (yard > fixture.finishYard) reasons.push('The apron held ' + yard + ' units at delivery. The crew could accept at most ' + fixture.finishYard + '.');
    return { ...next, outcome: { success: false, title: 'Handover refused', text: reasons.join(' ') } };
  }
  return { ...next, outcome: { success: true, title: 'Apron handed over', text: 'The apron stayed within limits, the reserve held, and the loading crew can move in.' } };
}

export function runStorm(fixture, state, action) {
  if (state.outcome) return state;
  if (action.type === 'tick') return advanceWater(fixture, state);
  if (action.type === 'revise' && !state.editing && state.edits) return { ...state, edits: 0, editing: true, message: 'Live revision open. The next checkpoint will use the new orders.' };
  if (!state.editing) return state;
  if (action.type === 'set' && orders[action.id] &&
    (action.value === 'off' || orders[action.id].clauses.some(([id]) => id === action.value))) {
    return { ...state, rules: { ...state.rules, [action.id]: action.value } };
  }
  if (action.type === 'earlier') {
    const at = state.priority.indexOf(action.id);
    if (at <= 0) return state;
    const priority = [...state.priority];
    [priority[at - 1], priority[at]] = [priority[at], priority[at - 1]];
    return { ...state, priority };
  }
  return state;
}
