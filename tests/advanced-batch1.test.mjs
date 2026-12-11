import assert from 'node:assert/strict';
import test from 'node:test';
import { dockets, previewDocket, runDocket, startDocket } from '../src/games/advanced/permits.js';
import { inquiries, runInquiry, startInquiry, statements } from '../src/games/advanced/inquiry.js';

const draft = { type: 'draft' };
const seal = { type: 'seal' };
const field = (field, value) => ({ type: 'field', field, value });
const annex = id => ({ type: 'move', id, room: 'annex' });
const ask = (focus, crew, audience = 'private', alternate = false) => ({ type:'send', focus, crew, audience, alternate });
const preserve = ask('method','technician');
const privateInterview = ask('actor','host');
const publicInterview = ask('actor','host','public');
const publish = ask('place','technician','public');
const postpone = ask('place','host');

function playPermit(index, ...actions) {
  const fixture = dockets[index];
  return actions.reduce((state, action) => runDocket(fixture, state, action), startDocket(fixture));
}

function playInquiry(index, ...actions) {
  const fixture = inquiries[index];
  return actions.reduce((state, action) => runInquiry(fixture, state, action), startInquiry(fixture));
}

test('different legislative paths open the first docket', () => {
  const exception = playPermit(0, draft, seal, draft, field('subject','stewarded'), field('qualifier','contractors'), annex('paper'), seal);
  const override = playPermit(0, draft, field('subject','stewarded'), seal, draft, field('subject','commercial'), field('effect','deny'), annex('paper'), seal);
  assert.deepEqual(exception.sealed.map(record => [record.effect,record.room]), [['grant','gallery'],['grant','annex'],['deny','annex']]);
  assert.equal(exception.outcome.success, true);
  assert.equal(override.outcome.success, true);
  assert.deepEqual(override.sealed.map(record => record.effect), exception.sealed.map(record => record.effect));
  assert.notEqual(override.sealed[2].reason, exception.sealed[2].reason);
});

test('drafts cannot rewrite sealed rulings, and capacity is distinct from eligibility', () => {
  const state = playPermit(0, draft, seal, draft, field('subject','stewarded'));
  assert.equal(previewDocket(dockets[0], state)[0].eligible, true);
  assert.equal(previewDocket(dockets[0], state)[0].effect, 'deny');
  assert.equal(previewDocket(dockets[0], state)[0].room, 'gallery');
  assert.equal(runDocket(dockets[0],state,annex('choir')),state);
  const moved = runDocket(dockets[0],state,annex('paper'));
  assert.equal(moved.sealed, state.sealed);
  const sealed = runDocket(dockets[0],moved,seal);
  assert.equal(sealed.sealed[2].effect, 'deny');
  assert.equal(sealed.sealed[2].eligible, true);
  assert.equal(sealed.outcome.success, false);
  assert.match(sealed.outcome.text, /barred by policy/);
});

test('inclusive timing, inherited policy and scoped exceptions survive later windows', () => {
  const inherited = [draft,field('effect','deny'),field('subject','commercial'),field('qualifier','evenInvited'),seal,draft,field('subject','invited')];
  assert.equal(playPermit(1,...inherited,field('start','after'),seal).outcome.success, false);
  assert.equal(playPermit(1,...inherited,seal).outcome.success, true);
  const quiet = playPermit(2,draft,field('room','annex'),field('subject','invited'),field('qualifier','contractors'),seal,annex('glass'),seal);
  assert.deepEqual(quiet.sealed.map(record => record.effect), ['grant','deny','grant','deny']);
  assert.equal(quiet.outcome.success, true);
});

test('a refused outcome resets independently of prior issued permits', () => {
  const loss = playPermit(0,seal,seal);
  assert.equal(loss.outcome.title, 'The register is contested');
  assert.equal(runDocket(dockets[0],loss,draft),loss);
  assert.deepEqual(startDocket(dockets[0]).sealed,[]);
});

test('foregrounding varies consequences while an equivalent construction keeps the action', () => {
  const opening = playInquiry(0,preserve);
  const equivalent = playInquiry(0,{ ...preserve, alternate:true });
  assert.notEqual(opening.log[0].text, equivalent.log[0].text);
  assert.equal(opening.copied,true);
  assert.equal(equivalent.copied,true);
  assert.equal(playInquiry(0,ask('place','technician')).held,true);
  assert.equal(playInquiry(0,ask('actor','technician')).witness,null);
  assert.equal(new Set(statements(inquiries[0],true).map(phrase => phrase.id)).size,3);
});

test('the recipient and audience change the stage independently', () => {
  const exposed = playInquiry(0,{...preserve,audience:'public'},privateInterview,publish);
  assert.equal(exposed.copied,true);
  assert.equal(exposed.witnessLost,true);
  assert.equal(exposed.outcome.success,false);
  assert.equal(playInquiry(0,preserve,privateInterview,publish).outcome.success,true);
  assert.equal(playInquiry(1,publicInterview,preserve,publish).witness,'named');
  assert.equal(playInquiry(1,privateInterview,preserve,publish).witness,'sealed');
  assert.equal(playInquiry(1,preserve,privateInterview,publish).outcome.success,false);
});

test('a caretaker hold buys exactly one call and supports an alternate win', () => {
  const state = playInquiry(2,postpone,postpone);
  assert.equal(state.eraseAt,2);
  assert.equal(state.held,true);
  assert.equal(playInquiry(2,postpone,postpone,preserve,publish).copied,false);
  assert.equal(playInquiry(2,postpone,preserve,privateInterview,publish).outcome.success,true);
  assert.equal(playInquiry(2,preserve,privateInterview,publish).outcome.success,true);
});

test('same-focus and always-public orders cannot clear the confidential hearing', () => {
  assert.equal(playInquiry(0,preserve,preserve,preserve).outcome.success,false);
  assert.equal(playInquiry(0,publicInterview,{...preserve,audience:'public'},publish).outcome.success,false);
  assert.equal(startInquiry(inquiries[0]).witnessLost,false);
});
