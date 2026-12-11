import assert from 'node:assert/strict';
import test from 'node:test';
import { canCommand, runSchedule, schedules, startSchedule } from '../src/games/intermediate/workorders.js';
import { finishRoute, loadMass, routeCases, startRoute } from '../src/games/intermediate/manifest.js';
import { runSegment, segments, signalEvidence, startSegment } from '../src/games/advanced/argument.js';
import { hearings, runHearing, startHearing, warranted } from '../src/games/advanced/hearing.js';

const action = (type,index) => ({ type,index });
const wait = { type:'wait' };
const load = id => ({ type:'cargo',id });
const deliver = id => ({ type:'deliver',id });
const drive = road => ({ type:'drive',road });
const open = index => action('open',index);
const rule = stance => ({ type:'rule',stance });
const air = { type:'air' };

function schedule(index, ...actions) {
  const game = schedules[index];
  return actions.reduce((state,choice)=>runSchedule(game,state,choice),startSchedule(game));
}

function route(index, ...actions) {
  const game = routeCases[index];
  return actions.reduce((state,choice)=>finishRoute(game,state,choice),startRoute(game));
}

function relay(index, ...actions) {
  const game = segments[index];
  return actions.reduce((state,choice)=>runSegment(game,state,choice),startSegment(game));
}

function hearing(index, ...actions) {
  const game = hearings[index];
  return actions.reduce((state,choice)=>runHearing(game,state,choice),startHearing(game));
}

test('putting off and picking up preserve work while a free bench starts a second order', () => {
  const start = startSchedule(schedules[0]);
  assert.equal(canCommand(start,2,'start'),false);
  const held = schedule(0,action('defer',1));
  assert.deepEqual(held.jobs[1],{ phase:'held', done:1 });
  assert.equal(held.jobs[0].done,1);
  const cleared = schedule(0,action('defer',1),action('start',2),action('resume',1),wait);
  assert.equal(cleared.outcome.success,true);
  assert.equal(schedule(0,wait,wait,wait).outcome.success,false);
});

test('recall requires cancellation and moving either initial job can make time for the clip', () => {
  assert.equal(schedule(1,wait).outcome.success,false);
  assert.equal(schedule(1,action('cancel',0),action('start',2),wait).outcome.success,true);
  assert.equal(schedule(1,action('defer',0),action('start',2),action('cancel',0)).outcome.success,true);
  for (const bench of [0,1]) {
    assert.equal(schedule(2,action('defer',bench),action('start',2),action('resume',bench),wait,wait).outcome.success,true);
  }
});

test('refusal keeps cargo and offloading makes the crossing reachable', () => {
  const ridge = route(0,load('field'),load('long'),drive('Bridge'));
  const refused = finishRoute(routeCases[0],ridge,deliver('long'));
  assert.equal(refused.cargo,ridge.cargo);
  assert.equal(refused.fuel,ridge.fuel);
  const result = finishRoute(routeCases[0],refused,deliver('field'));
  assert.equal(loadMass(result.cargo),3);
  const inlet = finishRoute(routeCases[0],result,drive('Crossing'));
  assert.equal(finishRoute(routeCases[0],inlet,deliver('long')).outcome.success,true);
});

test('closed and overloaded roads preserve fuel and two routes can complete the final delivery', () => {
  assert.equal(route(1,drive('Bridge')).fuel,5);
  const closed = route(1,load('storm'),load('paper'),drive('Depot road'),drive('Slope'),deliver('storm'),drive('Crossing'),deliver('paper'));
  assert.equal(closed.outcome.success,true);
  assert.equal(closed.fuel,0);
  const heavy = route(2,load('storm'),load('field'),drive('Bridge'));
  assert.equal(heavy.at,'depot');
  assert.equal(heavy.fuel,7);
  const separate = route(2,load('storm'),drive('Bridge'),deliver('storm'),drive('Bridge'),load('field'),drive('Low tunnel'),deliver('field'));
  assert.equal(separate.outcome.success,true);
  const combined = route(2,load('storm'),load('field'),drive('Depot road'),drive('Slope'),deliver('storm'),drive('Crossing'),deliver('field'));
  assert.equal(combined.outcome.success,true);
  assert.equal(route(0,load('paper'),drive('Low tunnel'),drive('Crossing')).outcome.success,false);
});

test('parallel signal paths from one caller count as a single source', () => {
  const initial = startSegment(segments[1]);
  assert.deepEqual(signalEvidence(segments[1],initial,'broad'),['caller']);
  assert.equal(relay(1,action('cut',3),air).outcome.success,false);
  assert.equal(relay(1,action('cut',2),air).outcome.success,true);
  assert.equal(relay(1,{type:'withdraw',id:'caller'},air).outcome.success,true);
});

test('cutting a citation can preserve a source needed for the measured claim', () => {
  assert.equal(relay(0,air).outcome.success,false);
  assert.equal(relay(0,action('cut',2),air).outcome.success,true);
  assert.equal(relay(0,action('cut',3),air).outcome.success,true);
  assert.equal(relay(2,{type:'withdraw',id:'log'},action('cut',3),air).outcome.success,false);
  assert.equal(relay(2,action('cut',3),action('cut',4),air).outcome.success,true);
});

test('only the corroborating pair reaches a finding and the two-record budget holds', () => {
  const incomplete = hearing(0,open(0),open(1),open(2));
  assert.equal(incomplete.opened.length,2);
  assert.equal(warranted(hearings[0],incomplete),'might');
  assert.equal(hearing(0,open(0),open(1),rule('must')).outcome.success,false);
  const first = hearing(0,open(2),open(0),rule('must'));
  assert.equal(first.outcome.success,true);
  assert.deepEqual(first.possible,[0,1]);
});

test('complete corroboration can justify rejection or a responsible hold', () => {
  assert.equal(hearing(1,open(1),open(2),rule('cannot')).outcome.title,'Allegation cleared');
  assert.equal(hearing(1,open(0),open(1),rule('cannot')).outcome.title,'Ruling returned');
  for (const [first,second] of [[0,1],[1,2],[0,2]]) {
    assert.equal(hearing(2,open(first),open(second),rule('might')).outcome.title,'File held open');
  }
});
