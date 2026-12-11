
export const WIDTH = 820;
export const HEIGHT = 426;
export const TICK = 1 / 60;
export const PLATFORM = [{x:620,y:106},{x:620,y:219},{x:620,y:341}];
export const LEVERS = [{x:337,y:187},{x:483,y:187}];
export const CROSSINGS = [
  {name:'Stairs', left:386, right:434, top:82, bottom:132},
  {name:'Service gate', left:386, right:434, top:194, bottom:244},
  {name:'Ramp', left:386, right:434, top:314, bottom:368},
];
export const WALLS = [
  {x:386,y:0,w:48,h:82}, {x:386,y:132,w:48,h:62},
  {x:386,y:244,w:48,h:70}, {x:386,y:368,w:48,h:58},
  {x:121,y:172,w:95,h:66}, {x:244,y:252,w:67,h:48},
  {x:539,y:147,w:112,h:28}, {x:539,y:261,w:112,h:28},
];
const CENTER = {x:235,y:111};
const RADIUS = 9;
const SPEED = 128;
const CROWD_RADIUS = 29;
const PICKUP_RANGE = 33;
const PAD_RANGE = 38;
const TRAIL_TICKS = 12;

const rider = (name,destination,x,y,stepFree=false,extra=false,firstOnly=false) => ({name,destination,x,y,stepFree,extra,firstOnly});
const rail = (destination,platform,arrive,leave,move=null) => ({destination,platform,arrive,leave,move});
export const shifts = [
  {
    title:'Evening service', duration:34, serviceGate:false, traffic:[],
    brief:'Bring Mira and Sol to their trains. A passenger can wait at a platform while you help someone else.',
    riders:[rider('Mira','Eastport',175,106,false,false,true),rider('Sol','Harbour',223,343,true)],
    trains:[rail('Eastport',0,7,15),rail('Harbour',2,19,32),rail('Eastport',0,24,33)],
  },
  {
    title:'Platform change', duration:40, serviceGate:false,
    brief:'Get Jo and Lina aboard. Watch the departure board, and check what Teo asks for.',
    riders:[rider('Jo','Eastport',290,106,true),rider('Lina','Harbour',171,338),rider('Teo','Eastport',291,327,false,true)],
    trains:[rail('Eastport',0,11,21,{at:6,to:2}),rail('Harbour',1,14,29),rail('Eastport',0,29,38)],
    traffic:[{y:341,period:8,offset:0.9},{y:107,period:9,offset:3}],
  },
  {
    title:'Close of service', duration:42, serviceGate:true,
    brief:'Ada and Niko must make their trains. Help Ren if you can. Check who needs the first train.',
    riders:[rider('Ada','Eastport',197,105,true),rider('Niko','Harbour',164,327,false,false,true),rider('Ren','Eastport',289,110,false,true,true)],
    trains:[rail('Eastport',1,10,19),rail('Harbour',0,14,29,{at:8,to:2}),rail('Eastport',2,31,41)],
    traffic:[{y:107,period:8,offset:1},{y:219,period:7,offset:4,east:true},{y:341,period:7,offset:1}],
  },
];

const platformOrders = [[0,1,2],[1,2,0],[2,0,1]];

export function nextVariant(previous,random=Math.random) {
  if (!platformOrders[previous]) return Math.floor(random()*platformOrders.length);
  const next=Math.floor(random()*(platformOrders.length-1));
  return next>=previous?next+1:next;
}

export function stationAnnouncement(kind,train,platform) {
  const name=train.destination;
  const number=platform+1;
  const phrases={
    opening:'The '+name+' train leaves from platform '+number+'.',
    change:'The '+name+' train is now at platform '+number+'.',
    boarding:'The '+name+' train is boarding at platform '+number+'.',
    departed:'The '+name+' train has left platform '+number+'.',
  };
  return {file:name.toLowerCase()+'-'+number+'-'+kind,text:phrases[kind]};
}

function scheduleFor(index,variant) {
  const shift=shifts[index];
  if (!variant) return shift;
  const order=platformOrders[variant];
  const trains=shift.trains.map(train=>({
    ...train,platform:order[train.platform],move:train.move?{...train.move,to:order[train.move.to]}:null,
  }));
  const riders=shift.riders.map((person,id)=>{
    if (variant===1) {
      if (id<2) {
        const other=shift.riders[1-id];
        return {...person,destination:other.destination,stepFree:other.stepFree,firstOnly:other.firstOnly};
      }
      return {...person,destination:'Harbour',stepFree:true,firstOnly:false};
    }
    return {...person,stepFree:!person.stepFree,firstOnly:id!==0};
  });
  return {...shift,riders,trains};
}

export function startShift(index,variant=0) {
  const shift = scheduleFor(index,variant);
  return {
    index,variant,shift,time:0,x:CENTER.x,y:CENTER.y,facing:{x:1,y:0},speed:0,escort:null,trail:[],
    riders:shift.riders.map((person,id)=>({...person,id,train:null,boardedAt:null})),
    gate:shift.serviceGate, event:null, sequence:0, result:null, switched:0, crowdSeconds:0,
    announcement:{...stationAnnouncement('opening',shift.trains[0],shift.trains[0].platform),id:0},
  };
}

export function platformFor(train,time) {
  return train.move && time >= train.move.at ? train.move.to : train.platform;
}

export function boardsAt(person, train, trains) {
  if (person.destination !== train.destination) return false;
  return !person.firstOnly || trains.find(service=>service.destination===person.destination) === train;
}

export function crowdsAt(state) {
  return state.shift.traffic.map(({y,period,offset,east})=>{
    const phase = ((state.time+offset)%period)/period;
    return {
      x:(east?461:146)+(phase<.5?phase*2:(1-phase)*2)*(east?113:210),
      y:y+Math.sin(phase*Math.PI*2)*9,
      heading:phase<.5?1:-1,
    };
  });
}

const distance = (a,b) => Math.hypot(a.x-b.x,a.y-b.y);

function touches(x,y,x0,y0,x1,y1) {
  return x+RADIUS > x0 && x-RADIUS < x1 && y+RADIUS > y0 && y-RADIUS < y1;
}

function blocked(state,x,y) {
  if (x<25 || x>657 || y<25 || y>HEIGHT-24) return true;
  if (WALLS.some(r=>touches(x,y,r.x,r.y,r.x+r.w,r.y+r.h))) return true;
  const held = state.riders[state.escort];
  const stairs = CROSSINGS[0], gate = CROSSINGS[1];
  return ((state.gate || held?.stepFree) && touches(x,y,stairs.left,stairs.top,stairs.right,stairs.bottom))
    || (!state.gate && touches(x,y,gate.left,gate.top,gate.right,gate.bottom));
}

export function interaction(state) {
  if (state.result) return null;
  const lever = LEVERS.find(pos=>distance(state,pos) < PICKUP_RANGE);
  if (lever) return {type:'gate',label:state.gate ? 'Open stairs' : 'Open service gate',at:lever};
  if (state.escort !== null) {
    const person = state.riders[state.escort];
    const platform = PLATFORM.findIndex(pad=>distance(person,pad)<=PAD_RANGE && distance(state,pad)<=PAD_RANGE);
    return {type:'drop',platform,label:platform>=0 ? 'Leave '+person.name+' at platform '+(platform+1) : 'Ask '+person.name+' to wait'};
  }
  const near=state.riders.filter(person=>person.train===null && distance(state,person)<PICKUP_RANGE).sort((a,b)=>distance(state,a)-distance(state,b))[0];
  return near ? {type:'escort',label:'Guide '+near.name,id:near.id} : null;
}

function emit(state,type,text,x=state.x,y=state.y) {
  state.event = {type,text,x,y,time:state.time,id:++state.sequence};
}

function operate(state) {
  const action=interaction(state);
  if (!action) return;
  if (action.type==='gate') {
    const crossing = CROSSINGS[state.gate ? 1 : 0];
    const occupied = [state,...state.riders.filter(person=>person.train===null)].some(person=>touches(person.x,person.y,crossing.left,crossing.top,crossing.right,crossing.bottom));
    if (occupied) {
      emit(state,'warning','Someone is still in the crossing.');
      return;
    }
    state.gate=!state.gate;
    state.switched++;
    emit(state,'gate',state.gate ? 'Service gate open. Stairs closed.' : 'Stairs open. Service gate closed.',action.at.x,action.at.y);
    return;
  }
  if (action.type==='escort') {
    state.escort=action.id;
    state.trail=[{x:state.x,y:state.y}];
    const person=state.riders[action.id];
    emit(state,'guide',person.name+' is following you.');
  } else {
    const person=state.riders[state.escort];
    state.escort=null;
    state.trail=[];
    if (action.platform<0) {
      emit(state,'guide',person.name+' is waiting here.');
      return;
    }
    const trains=state.shift.trains;
    const serviceHere=trains.some(train=>train.leave>state.time && platformFor(train,state.time)===action.platform && boardsAt(person,train,trains));
    const waiting=person.name+' is waiting at platform '+(action.platform+1)+'.';
    emit(state,serviceHere?'guide':'warning',serviceHere?waiting:waiting+' No train '+person.name+' can take is due here.');
  }
}

function resolveTrains(state,shift,previous) {
  for (const [id,train] of shift.trains.entries()) {
    const platform=platformFor(train,state.time);
    const pad=PLATFORM[platform];
    if (train.move && previous<train.move.at && state.time>=train.move.at) {
      announce(state,'change','change',train,platform);
    }
    if (previous<train.arrive && state.time>=train.arrive) {
      announce(state,'boarding','train',train,platform);
    }
    if (state.time>=train.arrive && state.time<train.leave) {
      for (const person of state.riders) {
        if (person.train!==null || !boardsAt(person,train,shift.trains) || distance(person,pad)>PAD_RANGE) continue;
        person.train=id;
        person.boardedAt=state.time;
        if (state.escort===person.id) {
          state.escort=null;
          state.trail=[];
        }
        emit(state,'board',person.name+' is on the '+train.destination+' train.',pad.x,pad.y);
      }
    }
    if (previous<train.leave && state.time>=train.leave) {
      announce(state,'departed','train',train,platform);
      const missed=state.riders.filter(person=>person.train===null && boardsAt(person,train,shift.trains)
        && !shift.trains.some(next=>next.leave>state.time && boardsAt(person,next,shift.trains)));
      if (missed.length) emit(state,'warning',train.destination+' left. '+missed.map(person=>person.name).join(' and ')+' missed the train.',pad.x,pad.y);
    }
  }
}

function announce(state,kind,type,train,platform) {
  const {text,file}=stationAnnouncement(kind,train,platform);
  const {x,y}=PLATFORM[platform];
  emit(state,type,text,x,y);
  state.announcement={file,text,id:state.sequence};
}

export function stepShift(state,input={}) {
  if (state.result) return state;
  const shift=state.shift;
  const previous=state.time;
  state.time=Math.min(shift.duration,state.time+TICK);
  if (input.use) operate(state);

  const dx=Number(Boolean(input.right))-Number(Boolean(input.left));
  const dy=Number(Boolean(input.down))-Number(Boolean(input.up));
  const moving = Boolean(dx || dy);
  state.speed=0;
  if (moving) {
    const length=Math.hypot(dx,dy);
    const blockedByCrowd=crowdsAt(state).some(crowd=>distance(state,crowd)<CROWD_RADIUS);
    const speed=SPEED*(blockedByCrowd ? 0.5 : 1);
    if (blockedByCrowd) state.crowdSeconds+=TICK;
    state.facing={x:dx/length,y:dy/length};
    const x=state.x+state.facing.x*speed*TICK, y=state.y+state.facing.y*speed*TICK;
    const beforeX=state.x, beforeY=state.y;
    if (!blocked(state,x,state.y)) state.x=x;
    if (!blocked(state,state.x,y)) state.y=y;
    if (state.x!==beforeX || state.y!==beforeY) state.speed=speed;
  }
  if (state.escort !== null) {
    const person=state.riders[state.escort];
    state.trail.push({x:state.x,y:state.y});
    if (state.trail.length>TRAIL_TICKS) {
      const target=state.trail.shift();
      const delta=distance(person,target);
      const fraction=delta ? Math.min(1, (SPEED+25)*TICK/delta) : 0;
      const x=person.x+(target.x-person.x)*fraction, y=person.y+(target.y-person.y)*fraction;
      if (!blocked(state,x,person.y)) person.x=x;
      if (!blocked(state,person.x,y)) person.y=y;
    }
  }

  resolveTrains(state,shift,previous);
  const required=state.riders.filter(person=>!person.extra);
  const success=required.every(person=>person.train!==null);
  const serviceRemains=person=>shift.trains.some(train=>train.leave>state.time && boardsAt(person,train,shift.trains));
  const extraOpportunity=state.riders.some(person=>person.extra && person.train===null && serviceRemains(person));
  const missed=required.some(person=>person.train===null && !serviceRemains(person));
  if ((success && !extraOpportunity) || missed || state.time>=shift.duration) {
    state.result={success,count:state.riders.filter(person=>person.train!==null).length,missed:required.filter(person=>person.train===null).map(person=>person.name)};
  }
  return state;
}

export function closeShift(state) {
  if (state.result || state.riders.some(person=>!person.extra && person.train===null)) return;
  state.result={success:true,count:state.riders.filter(person=>person.train!==null).length,missed:[]};
}

export const inputFrame = (active,use=false) => ({
  up:active.has('up'),down:active.has('down'),left:active.has('left'),right:active.has('right'),use,
});
