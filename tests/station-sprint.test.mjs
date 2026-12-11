
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { boardsAt, closeShift, crowdsAt, interaction, nextVariant, platformFor, shifts, startShift, stationAnnouncement, stepShift } from '../src/games/station/model.js';

function walk(state,x,y) {
  for(let i=0;i<600;i++){
    if(state.result || Math.hypot(state.x-x,state.y-y)<3) return;
    stepShift(state,{left:state.x>x+1,right:state.x<x-1,up:state.y>y+1,down:state.y<y-1});
  }
  assert.fail('Path blocked at '+[state.x,state.y]+' toward '+[x,y]);
}
function use(state) {
  assert.ok(interaction(state),'Expected interaction at '+[state.x,state.y]);
  stepShift(state,{use:true});
}
function advance(state,time,action={}) {
  while(!state.result && state.time<time) stepShift(state,action);
}
function route(state,path) {
  for(const point of path) {
    if(point==='E') use(state);
    else if(point==='settle') advance(state,state.time+.32);
    else walk(state,...point);
  }
  return state;
}

test('direct escort and independent platform boarding earn a full first shift',()=>{
  const s=route(startShift(0),[[175,106],'E',[340,106],[620,106],'settle','E',[228,106],[228,341],[223,341],'E',[620,341],'settle','E']);
  assert.equal(s.riders[0].train,0);
  assert.equal(s.riders[1].train,null);
  advance(s,32);
  assert.deepEqual(s.result,{success:true,count:2,missed:[]});
});

test('a platform change invalidates old staging until the passenger is moved',()=>{
  const s=startShift(1), train=shifts[1].trains[0];
  assert.equal(platformFor(train,5.9),0);
  assert.equal(platformFor(train,6),2);
  s.riders[0].x=620;
  s.riders[0].y=106;
  advance(s,17);
  assert.equal(s.riders[0].train,null);
  s.riders[0].y=341;
  advance(s,18);
  assert.equal(s.riders[0].train,0);
});

test('staging checks the rider position and explains a recoverable platform mismatch',()=>{
  const s=startShift(0);
  Object.assign(s,{x:620,y:219,escort:0});
  assert.equal(interaction(s).label,'Ask Mira to wait');
  Object.assign(s.riders[0],{x:610,y:219});
  assert.equal(interaction(s).label,'Leave Mira at platform 2');
  use(s);
  assert.equal(s.event.text,'Mira is waiting at platform 2. No train Mira can take is due here.');
  assert.equal(s.escort,null);
  assert.equal(s.riders[0].train,null);
  use(s);
  assert.equal(s.escort,0);
});

test('step-free passengers cannot follow over stairs and opening the service gate permits crossing',()=>{
  const s=route(startShift(1),[[290,106],'E',[375,106]]);
  advance(s,s.time+.5,{right:true});
  assert.ok(s.x<386);
  route(s,[[335,106],[337,187],'E',[335,219],[500,219]]);
  assert.equal(s.gate,true);
  assert.ok(s.riders[0].x>434);
});

test('the gate cannot close onto a waiting passenger',()=>{
  const s=startShift(2);
  Object.assign(s,{x:337,y:187});
  Object.assign(s.riders[0],{x:400,y:218});
  stepShift(s,{use:true});
  assert.equal(s.gate,true);
  assert.equal(s.event.type,'warning');
});

test('precise state-aware route serves the changed platform and reaches both destinations',()=>{
  const s=route(startShift(1),[[290,106],'E',[335,219],[335,341]]);
  advance(s,6.1);
  route(s,[[620,341],'settle','E',[171,341],'E',[490,341],[500,219],[620,219],'settle']);
  advance(s,16);
  assert.equal(s.riders[0].train,0);
  assert.equal(s.riders[1].train,1);
  closeShift(s);
  assert.deepEqual(s.result,{success:true,count:2,missed:[]});
});

test('late train offers a second plan in the final shift',()=>{
  const s=route(startShift(2),[[228,106],[228,327],[164,327],'E',[343,342],[620,341],'settle','E',[331,341],[331,105],[197,105],'E',[331,106],[331,341],[620,341],'settle','E']);
  advance(s,40);
  assert.equal(s.result.success,true);
  assert.equal(s.riders[0].train,2);
  assert.equal(s.riders[1].train,1);
});

test('planning for the first service also wins the final shift',()=>{
  const s=route(startShift(2),[[197,105],'E',[335,105],[335,218],[620,218],'settle','E',[480,218],[480,341],[164,341],[164,327],'E',[620,341],'settle']);
  advance(s,40);
  assert.equal(s.result.success,true);
  assert.equal(s.riders[0].train,0);
  assert.equal(s.riders[1].train,1);
});

test('idle, straight ahead and repeated interaction miss required service on every shift',()=>{
  for(const [index,shift] of shifts.entries()) {
    for(const action of [{},{right:true},{use:true}]) {
      const s=startShift(index);
      advance(s,shift.duration,action);
      assert.deepEqual([s.result.success,s.result.count],[false,0]);
    }
  }
});

test('crowd pressure is positional and changes actual movement speed',()=>{
  const s=startShift(1);
  const crowd=crowdsAt(s)[0];
  Object.assign(s,{x:crowd.x,y:crowd.y});
  stepShift(s,{right:true});
  assert.equal(s.speed,64);
  s.y=307;
  s.x=350;
  stepShift(s,{right:true});
  assert.equal(s.speed,128);
});

test('a new timetable changes both platform signs and passenger requirements',()=>{
  for (let index=0;index<shifts.length;index++) {
    for (let prior=0;prior<3;prior++) {
      const from=startShift(index,prior);
      for (const sample of [0,.99]) {
        const next=nextVariant(prior,()=>sample);
        const to=startShift(index,next);
        assert.notEqual(next,prior);
        assert.notEqual(to.shift.trains[0].platform,from.shift.trains[0].platform);
        const requests=s=>s.riders.map(({destination,stepFree,firstOnly})=>[destination,stepFree,firstOnly]);
        assert.notDeepEqual(requests(to),requests(from));
      }
    }
  }
  const lateEastport=startShift(0,2);
  const east=lateEastport.shift.trains.filter(train=>train.destination==='Eastport');
  const flexible=lateEastport.riders[0];
  assert.equal(boardsAt(flexible,east[1],lateEastport.shift.trains),true);
  assert.equal(boardsAt({...flexible,firstOnly:true},east[1],lateEastport.shift.trains),false);
});

test('a moved service updates the boarding rule and spoken platform together',()=>{
  const s=startShift(1,1);
  const first=s.shift.trains[0];
  advance(s,first.move.at+.02);
  assert.equal(s.announcement.file,'eastport-1-change');
  assert.equal(s.announcement.text,'The Eastport train is now at platform 1.');
  assert.equal(platformFor(first,s.time),0);
  advance(s,first.arrive+.02);
  assert.equal(s.announcement.file,'eastport-1-boarding');
});

test('all announcements resolve to playable local audio files',async()=>{
  for (const destination of ['Eastport','Harbour']) {
    for (let platform=0;platform<3;platform++) {
      for (const kind of ['opening','change','boarding','departed']) {
        const {file}=stationAnnouncement(kind,{destination},platform);
        const bytes=await readFile(new URL('../public/mission/station/'+file+'.wav',import.meta.url));
        assert.equal(bytes.toString('ascii',0,4),'RIFF',file);
        assert.ok(bytes.length>32000,file);
      }
    }
  }
});

test('all nine schedules have a route that boards every passenger',()=>{
  // Waypoints read the authored timetable and are a solvability check, not a timing benchmark.
  const pickups=[
    [[0,1],[1,0],[0,1]],
    [[0,2,1],[0,1,2],[0,2,1]],
    [[0,2,1],[0,2,1],[2,1,0]],
  ];
  const swapSides=(s,from,y)=>{
    const x=from===0?332:503;
    walk(s,x,s.y);
    walk(s,x,y);
    walk(s,from===0?503:332,y);
  };
  for(let index=0;index<shifts.length;index++){
    for(let variant=0;variant<3;variant++){
      const s=startShift(index,variant);
      for(const id of pickups[index][variant]){
        const person=s.riders[id];
        const train=s.shift.trains.find(train=>train.leave>s.time&&boardsAt(person,train,s.shift.trains));
        assert.ok(train);
        if(s.x>410) swapSides(s,1,341);
        route(s,[[332,s.y],[332,person.y],[person.x,person.y],'E']);
        const crossing=index===2&&variant===0?219:!s.gate&&!person.stepFree?106:341;
        swapSides(s,0,crossing);
        const pad=[106,219,341][platformFor(train,train.arrive)];
        route(s,[[503,pad],[620,pad],'settle']);
        if (!s.result && s.escort===id) use(s);
      }
      advance(s,s.shift.duration);
      assert.equal(s.result?.count,s.riders.length,'Shift '+index+', timetable '+variant);
    }
  }
});
