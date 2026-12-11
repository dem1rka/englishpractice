
import test from 'node:test';
import assert from 'node:assert/strict';
import * as dispatch from '../src/games/port/dispatch.js';
import * as station from '../src/games/port/station.js';
import * as pallet from '../src/games/port/pallet.js';
import * as bearings from '../src/games/port/bearings.js';
import * as slot from '../src/games/port/slot.js';
import * as lock from '../src/games/port/lock.js';
import * as sheet from '../src/games/port/sheet.js';
import * as power from '../src/games/port/power.js';

function trace(fixture, initial, move, actions) {
  return actions.reduce((s,a) => move(fixture,s,a), initial(fixture));
}

test('dispatch binds the verified record to the cause and charges new inquiries only', () => {
  const start = dispatch.initialDispatch();
  for (const [index, cause] of ['gate','power','north'].entries()) {
    const fixture = dispatch.cases[index];
    const inquire = dispatch.dispatchMove(fixture,start,{type:'read',id:'past'});
    assert.equal(inquire.records[0].text,'Yes. The van was on at 18:00.');
    assert.equal(dispatch.dispatchMove(fixture,inquire,{type:'read',id:'past'}).remaining,2);
    const actions = [{type:'read',id:cause},{type:'pin',id:cause},{type:'send',id:cause}];
    assert.equal(trace(fixture,dispatch.initialDispatch,dispatch.dispatchMove,actions).outcome.verified,true);
    assert.equal(dispatch.dispatchMove(fixture,start,{type:'send',id:'gate'}).outcome.success,index===0);
  }
});

test('station routes reverse as restrictions change and respect the exact deadline', () => {
  const paths = [['C','L','P'],['R','P']];
  for (const [f,fixture] of station.cases.slice(0,2).entries()) {
    for (const [r,path] of paths.entries()) {
      const state = trace(fixture,station.startStation,station.stationMove,path.map(to=>({type:'move',to})));
      assert.equal(state.outcome?.success ?? false,f===r);
      if (f===r) assert.equal(state.time,3);
    }
  }
  const ice = station.cases[0];
  const atLimit = trace(ice,station.startStation,station.stationMove,['T','T','C','L','P'].map(to=>({type:'move',to})));
  assert.equal(atLimit.time,5);
  assert.ok(atLimit.outcome.success);
});

test('pallet substitutions are transactional and the same radio has one location', () => {
  const place = (id,bay)=>[{type:'select',id},{type:'place',bay}];
  const load = [...place('one',0),...place('two',0),...place('radio',1),...place('blanket',1),{type:'send'}];
  assert.ok(trace(pallet.cases[0],pallet.startPallet,pallet.palletMove,load).outcome.success);
  assert.match(trace(pallet.cases[1],pallet.startPallet,pallet.palletMove,load).message,/both bottles/);
  const change = trace(pallet.cases[2],pallet.startPallet,pallet.palletMove,[...place('radio',1),...place('cased',0)]);
  assert.deepEqual(change.bays,[['cased'],[]]);
});

test('radio bearing reverses with the signal while the masked public channel stays incomplete', () => {
  for (const f of bearings.cases.slice(1)) {
    const opposite = f.source === 'South' ? 'North' : 'South';
    assert.match(bearings.radioSignal(f,'Shared').lines[1],/static/);
    assert.match(bearings.radioSignal(f,f.source).lines[0],new RegExp(f.slip.toLowerCase()+' of Pier 2'));
    assert.match(bearings.radioSignal(f,opposite).lines[0],/safe/);
    const actions = [{type:'focus',target:f.source},{type:'aim',target:f.slip},{type:'launch'}];
    assert.ok(trace(f,bearings.startBearing,bearings.bearingMove,actions).outcome.success);
    const wrong = trace(f,bearings.startBearing,bearings.bearingMove,[{type:'focus',target:opposite},...actions]);
    assert.equal(wrong.outcome.title,'Approach closed');
  }
});

test('the same timetable changes from complete to deferred when the officer window moves', () => {
  const actions = [
    {type:'book',minute:1},{type:'select',id:'inspect'},{type:'book',minute:2},
    {type:'select',id:'unload'},{type:'book',minute:3},{type:'run'},
    ...Array.from({length:4},()=>({type:'step'})),
  ];
  assert.ok(trace(slot.cases[0],slot.startSlot,slot.slotMove,actions).outcome.success);
  assert.deepEqual(trace(slot.cases[1],slot.startSlot,slot.slotMove,actions).done,{
    fuel:'Complete', inspect:'Deferred: the officer is here at minute 4.', unload:'Complete',
  });
  assert.ok(trace(slot.cases[1],slot.startSlot,slot.slotMove,[{type:'call'},...actions]).outcome.success);
});

test('low clearance requires active control, high clearance permits the early two-boat window', () => {
  const run = (i,types) => trace(lock.cases[i],lock.startLock,lock.lockMove,types.map(type=>({type})));
  assert.equal(run(0,['send','send','send']).passed,1);
  assert.equal(run(0,['hold','send','send']).passed,1);
  assert.equal(run(0,['out','send','send']).passed,2);
  assert.equal(run(1,['in','send','send']).passed,2);
  assert.equal(run(1,['send','send']).beat,2);
  assert.equal(run(2,['in']).outcome.title,'Safety shutoff');
});

test('sheet partitions have unique cells and feasibility reflects the order', () => {
  const initial = sheet.startSheet();
  const preview = (axis,line)=>({type:'preview',axis,line});
  for (const first of sheet.seams(initial.pieces[0])) {
    const cuts = sheet.split(initial.pieces[0],first);
    assert.deepEqual(cuts.flatMap(sheet.cells).sort(),[0,1,2,3,4,5]);
  }
  for (const [i,axis,line,expected] of [[0,'vertical',1,false],[0,'horizontal',1,false],[0,'vertical',2,true],[1,'horizontal',1,false],[1,'vertical',1,true],[1,'vertical',2,true]]) {
    const state = trace(sheet.cases[i],sheet.startSheet,sheet.sheetMove,[preview(axis,line),{type:'cut'}]);
    assert.equal(state.outcome == null,expected);
  }
});

test('a trip cuts power only on its feeder and recovery preserves the missed check', () => {
  const base = power.startPower();
  const state = { ...base, wiring:{radio:'West',ramp:'East',pump:'West'} };
  const first = power.powerMove(power.cases[0],state,{type:'lock'});
  assert.deepEqual(first.checks[0].power,{radio:false,ramp:true,pump:false});
  const recovered = { ...first, wiring:{radio:'East',ramp:null,pump:'West'} };
  const done = power.powerMove(power.cases[0],recovered,{type:'lock'});
  assert.deepEqual(done.checks.map(check=>check.success),[false,true]);
  assert.equal(done.outcome.success,false);
  const exact = { ...base, wiring:{radio:'East',ramp:'East',pump:null} };
  assert.ok(power.powerMove(power.cases[1],exact,{type:'lock'}).checks[0].success);
});
