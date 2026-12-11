export const places = { depot: 'Depot', ridge: 'Ridge', inlet: 'Inlet', yard: 'Back road' };
export const crates = {
  paper: { name: 'Paper case', mass: 1, seal: 1 },
  field: { name: 'Field case', mass: 2, seal: 2 },
  long: { name: 'Long case', mass: 3, seal: 3 },
  storm: { name: 'Storm case', mass: 4, seal: 4 },
};
export const roads = [
  { from: 'depot', to: 'ridge', name: 'Bridge', fuel: 2, limit: 5 },
  { from: 'depot', to: 'inlet', name: 'Low tunnel', fuel: 2, limit: 3 },
  { from: 'ridge', to: 'inlet', name: 'Crossing', fuel: 2, limit: 4 },
  { from: 'depot', to: 'yard', name: 'Depot road', fuel: 1, limit: 6 },
  { from: 'yard', to: 'ridge', name: 'Slope', fuel: 2, limit: 6 },
  { from: 'yard', to: 'inlet', name: 'Shore road', fuel: 2, limit: 6 },
];
export const routeCases = [
  {
    title: 'Two deliveries, one tank',
    brief: 'Deliver one case to Ridge and another to Inlet. There is enough fuel for one efficient loop.',
    hint: 'The bridge carries at most five. Check how much your van will weigh after the first delivery.',
    lesson: '“Higher than” excludes an equal rating. “At least” includes the stated rating.',
    fuel: 5, requests: {
      ridge: ['The lightest case with a seal rating of at least two.', ['field']],
      inlet: ['A case with a higher seal rating than the Field case.', ['long', 'storm']],
    },
  },
  {
    title: 'Bridge closed',
    brief: 'The bridge is down for repairs. Both teams need a case before you run out of fuel.',
    hint: 'The back road carries a heavier load. Once the Storm case is off the van, the crossing can handle the remaining load.',
    lesson: '“At least as well sealed as the Storm case” includes the Storm case itself.',
    fuel: 5, closed: 'Bridge', requests: {
      ridge: ['A case at least as well sealed as the Storm case.', ['storm']],
      inlet: ['The lightest case on the manifest.', ['paper']],
    },
  },
  {
    title: 'Two ways around',
    brief: 'Ridge changed its request overnight. Take one load over the back road or make two separate runs.',
    hint: 'Six units are too heavy for the bridge. Offloading the heavier case first can open a crossing. With enough fuel, a depot return also works.',
    lesson: '“The lightest case with a seal rating no lower than two” compares weight only among cases that meet the seal requirement.',
    fuel: 7, requests: {
      ridge: ['A case better sealed than the Long case.', ['storm']],
      inlet: ['The lightest case with a seal rating no lower than two.', ['field']],
    },
  },
];

export const loadMass = cargo => cargo.reduce((sum, id) => sum + crates[id].mass, 0);
export const roadsFrom = place => roads.filter(road => road.from === place || road.to === place);
export const otherEnd = (road, place) => road.from === place ? road.to : road.from;

export function startRoute(fixture) {
  return { at: 'depot', fuel: fixture.fuel, cargo: [], delivered: {}, message: 'Load at the depot. Check the request at both destinations before you leave.' };
}

export function runRoute(fixture, state, action) {
  if (state.outcome) return state;
  if (action.type === 'cargo' && state.at === 'depot' && crates[action.id] && !Object.values(state.delivered).includes(action.id)) {
    const loaded = state.cargo.includes(action.id);
    const cargo = loaded ? state.cargo.filter(id => id !== action.id) : [...state.cargo, action.id];
    if (loadMass(cargo) > 6) return { ...state, message: 'The van holds six units at most.' };
    return { ...state, cargo, message: crates[action.id].name + (loaded ? ' returned to stock.' : ' loaded.') };
  }
  if (action.type === 'deliver' && state.cargo.includes(action.id) && fixture.requests[state.at] && !state.delivered[state.at]) {
    const [request, accepts] = fixture.requests[state.at];
    if (!accepts.includes(action.id)) {
      return { ...state, message: places[state.at] + ' refused the ' + crates[action.id].name.toLowerCase() + '. ' + request };
    }
    const delivered = { ...state.delivered, [state.at]: action.id };
    return { ...state, cargo: state.cargo.filter(id => id !== action.id), delivered,
      message: places[state.at] + ' accepted the ' + crates[action.id].name.toLowerCase() + '. The van is lighter.' };
  }
  if (action.type !== 'drive') return state;
  const road = roadsFrom(state.at).find(item => item.name === action.road);
  if (!road) return state;
  if (road.name === fixture.closed) return { ...state, message: 'The ' + road.name.toLowerCase() + ' is closed.' };
  if (loadMass(state.cargo) > road.limit) return { ...state, message: 'This road allows at most ' + road.limit + ' units. The van stayed on this side.' };
  if (state.fuel < road.fuel) return { ...state, message: 'There is not enough fuel for that road.' };
  return { ...state, at: otherEnd(road, state.at), fuel: state.fuel - road.fuel, message: 'Arrived at ' + places[otherEnd(road, state.at)] + '.' };
}

export function finishRoute(fixture, state, action) {
  const next = runRoute(fixture, state, action);
  if (state.outcome || next === state) return state;
  if (Object.keys(next.delivered).length === 2) {
    return { ...next, outcome: { success: true, title: 'Both teams supplied', text: 'Both manifests were satisfied. Fuel left ' + next.fuel + '.', lesson: fixture.lesson } };
  }
  const deliveryPossible = fixture.requests[next.at]?.[1].some(id => next.cargo.includes(id)) && !next.delivered[next.at];
  if (!deliveryPossible && !roadsFrom(next.at).some(road => road.name !== fixture.closed && road.fuel <= next.fuel && (next.at === 'depot' || loadMass(next.cargo) <= road.limit))) {
    return { ...next, outcome: { success: false, title: 'The van is stranded', text: 'No remaining road fits the fuel and load. Check both route limits before departure.', lesson: fixture.lesson } };
  }
  return next;
}
