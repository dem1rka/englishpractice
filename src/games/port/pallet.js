
export const cases = [
  { title: 'Film night loading', brief: 'Bring two bottles of water, a blanket and a radio. Keep the blanket with the radio. Keep the water away from the radio.', hint: '“With” means the same bay. Two loose bottles use two slots, but one crate uses one.', withItem: 'radio', separate: true, slots: 2 },
  { title: 'One tent, one pickup', brief: 'Bring two bottles of water, a blanket and a radio. Keep the blanket with the water. Keep the water away from the radio.', hint: 'The blanket and both bottles need one bay. Can the crate save a slot?', withItem: 'water', separate: true, slots: 2 },
  { title: 'The wet loading bay', brief: 'Bring two bottles of water, a blanket and a dry radio. Keep the water with the radio. Keep the blanket in the other bay.', hint: 'A case protects the radio. The wide bay has four slots and the cart can carry five kilograms.', together: true, slots: 4 },
];

export const stock = {
  one: { name: 'Bottle 1', kg: 1, slots: 1, water: 1, loose: true },
  two: { name: 'Bottle 2', kg: 1, slots: 1, water: 1, loose: true },
  crate: { name: 'Sealed crate', kg: 3, slots: 1, water: 2 },
  blanket: { name: 'Blanket', kg: 1, slots: 1 },
  radio: { name: 'Radio', kg: 1, slots: 1 },
  cased: { name: 'Radio in case', kg: 2, slots: 2 },
};

export function startPallet() { return { bays: [[], []], selected: 'one', message: '' }; }
export function loadTotal(ids, key) { return ids.reduce((total, id) => total + (stock[id][key] ?? 0), 0); }

export function palletMove(fixture, state, { type, id, bay }) {
  if (state.outcome) return state;
  const { bays, selected } = state;
  if (type === 'select' && stock[id]) return { ...state, selected: id };
  if (type === 'remove') return { ...state, bays: bays.map(items => items.filter(item => item !== id)), message: '' };
  if (type === 'place' && (bay === 0 || bay === 1)) {
    const remove = selected === 'radio' || selected === 'cased' ? ['radio','cased'] : [selected];
    const next = bays.map(items => items.filter(item => !remove.includes(item)));
    if (loadTotal(next[bay], 'slots') + stock[selected].slots > (bay === 0 ? fixture.slots : 2)) {
      return { ...state, message: 'This bay has no space for ' + stock[selected].name.toLowerCase() + '.' };
    }
    next[bay].push(selected);
    return { ...state, bays: next, message: stock[selected].name + ' is in Bay ' + (bay + 1) + '.' };
  }
  if (type !== 'send') return state;
  const all = bays.flat();
  const weight = loadTotal(all, 'kg');
  if (weight > 5) return { ...state, message: 'The scale stops the cart at ' + weight + ' kg. Remove something to reach 5 kg or less.' };
  const radio = bays.findIndex(items => items.includes('radio') || items.includes('cased'));
  const blanket = bays.findIndex(items => items.includes('blanket'));
  if (radio === -1 || blanket === -1 || loadTotal(all,'water') !== 2) {
    return { ...state, message: 'The crew needs exactly two bottles, a blanket and one radio before the cart leaves.' };
  }
  if (bays[radio].includes('radio') && bays[radio].some(item => stock[item].loose)) {
    return { ...state, outcome: { title: 'Radio waterlogged', text: 'Loose bottles shared the bay with the bare radio. A sealed crate or radio case keeps it dry.', success: false } };
  }
  const waterWithRadio = loadTotal(bays[radio], 'water');
  if (fixture.separate && waterWithRadio > 0) return { ...state, message: 'Keep the water and the radio in different bays.' };
  if (fixture.withItem === 'radio' && blanket !== radio) return { ...state, message: 'The crew picks up the blanket and radio together. Put them in one bay.' };
  if (fixture.withItem === 'water' && loadTotal(bays[blanket], 'water') !== 2) return { ...state, message: 'The tent crew needs the blanket with both bottles in one bay.' };
  if (fixture.together && (waterWithRadio !== 2 || blanket === radio)) return { ...state, message: 'Put both bottles with the radio. Send the blanket in the other bay.' };
  return { ...state, outcome: { title: 'Kit ready at the venue', text: 'Both bays arrive with the requested kit. Cart weight ' + weight + ' kg.', success: true } };
}
