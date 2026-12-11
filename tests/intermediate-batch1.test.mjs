import assert from 'node:assert/strict';
import test from 'node:test';
import { readFile } from 'node:fs/promises';
import { advanceWatch, startWatch, watches } from '../src/games/intermediate/relay.js';
import { runStorm, startStorm, storms } from '../src/games/intermediate/floodworks.js';

const bell = { type: 'bell' };
const tick = { type: 'tick' };
const repeat = (action, count) => Array(count).fill(action);
const send = (index, dock, route) => [
  { type: 'dock', index, value: dock }, { type: 'route', index, value: route }, { type: 'signal', index },
];
const set = (id, value) => ({ type: 'set', id, value });
const divertFirst = { type: 'earlier', id: 'divert' };

function playWatch(index, ...actions) {
  const watch = watches[index];
  return actions.flat().reduce((state, action) => advanceWatch(watch, state, action), startWatch(watch));
}

function playStorm(index, ...actions) {
  const storm = storms[index];
  return actions.flat().reduce((state, action) => runStorm(storm, state, action), startStorm(storm));
}

test('different departures and route mixes both clear the opening watch', () => {
  const fast = send(0, 'north', 'cut');
  const bypass = playWatch(0, fast, send(1, 'south', 'outer'), repeat(bell, 4));
  const stagger = playWatch(0, fast, bell, bell, send(1, 'south', 'cut'), bell, bell);
  for (const result of [bypass, stagger]) {
    assert.equal(result.outcome.title, 'Both crews received');
    assert.deepEqual(result.boats.map(boat => boat.arrival), [2, 4]);
  }
  assert.equal(playWatch(0, fast, send(1, 'south', 'cut'), bell).outcome.title, 'Traffic stopped');
  assert.equal(playWatch(0, repeat(bell, 5)).outcome.title, 'Arrival missed');
});

test('reported place, negation and inclusive timing change the outcome', () => {
  assert.equal(playWatch(0, send(0, 'south', 'cut'), bell, bell).outcome.title, 'Wrong landing');
  assert.equal(playWatch(1, send(1, 'south', 'outer'), bell).outcome.title, 'Crew refused the route');
  assert.equal(playWatch(1, send(0, 'north', 'cut'), bell, bell).outcome.title, 'Arrived too early');
  const handover = playWatch(1, send(0, 'north', 'outer'), bell, send(1, 'south', 'cut'), repeat(bell, 3));
  assert.deepEqual(handover.boats.map(boat => boat.arrival), [4, 3]);
  assert.equal(handover.outcome.success, true);
});

test('the outage covers a boat already in the Narrows and held signals reset', () => {
  assert.equal(playWatch(2, send(0, 'south', 'cut'), bell, bell).outcome.title, 'Channel blocked');
  const held = playWatch(2, send(0, 'south', 'outer'), { type: 'signal', index: 0 }, bell);
  assert.equal(held.boats[0].phase, 'waiting');
  assert.equal(held.boats[0].progress, 0);
  assert.equal(playWatch(2, send(0, 'south', 'outer'), repeat(bell, 3), send(1, 'north', 'cut'), bell, bell).outcome.success, true);
});

test('every Signal Tower call has a packaged audio clip', async () => {
  for (const watch of watches) for (const call of watch.calls) {
    const url = new URL('../public/mission/relay/' + watch.id + '-' + call.boat.toLowerCase() + '.wav', import.meta.url);
    const clip = await readFile(url);
    assert.equal(clip.toString('ascii', 0, 4), 'RIFF');
    assert.equal(clip.toString('ascii', 8, 12), 'WAVE');
    assert.ok(clip.length > 2000, call.boat);
  }
});

test('one changed exception preserves or spends the pump before the last shower', () => {
  const good = playStorm(0, set('divert', 'yard2Room'), divertFirst, repeat(tick, 3));
  assert.deepEqual(good.history.map(s => [s.fired, s.yard, s.basin, s.charge]), [
    ['divert', 1, 2, 1], ['divert', 1, 3, 1], ['pump', 0, 3, 0],
  ]);
  assert.equal(good.outcome.success, true);
  const polarity = playStorm(0, set('divert', 'yard2Full'), divertFirst, repeat(tick, 3));
  assert.equal(polarity.history[0].fired, 'pump');
  assert.equal(polarity.outcome.title, 'Apron flooded');
  const priority = playStorm(0, set('divert', 'yard2Room'), repeat(tick, 3));
  assert.deepEqual(priority.history.map(s => s.fired), ['pump', undefined, 'divert']);
  assert.equal(priority.outcome.success, true);
});

test('the crew can revise once and the changed rule applies at the next beat', () => {
  const run = playStorm(0, tick);
  assert.equal(runStorm(storms[0], run, set('divert', 'yard1Room')), run);
  const recovered = playStorm(0, tick, { type: 'revise' }, set('divert', 'yard1Room'), divertFirst, tick);
  assert.equal(runStorm(storms[0], recovered, { type: 'revise' }), recovered);
  assert.equal(runStorm(storms[0], recovered, tick).outcome.success, true);
});

test('the outlet window counts and both later storms can hand over', () => {
  const standard = [divertFirst, set('divert', 'yard2Room'), set('release', 'openFull')];
  const estuary = playStorm(1, standard, repeat(tick, 4));
  assert.deepEqual(estuary.history.map(s => s.fired), ['release', 'divert', 'pump', undefined]);
  assert.equal(estuary.outcome.success, true);
  assert.equal(playStorm(1, standard, set('release', 'off'), repeat(tick, 4)).outcome.title, 'Apron flooded');
  const apron = playStorm(2, standard, set('divert', 'yard1Room'), repeat(tick, 5));
  assert.equal(apron.outcome.success, true);
  assert.equal(apron.yard, 1);
  const pumpFirst = playStorm(2, set('divert', 'yard1Room'), set('release', 'openFull'), repeat(tick, 5));
  assert.equal(pumpFirst.outcome.title, 'Handover refused');
});
