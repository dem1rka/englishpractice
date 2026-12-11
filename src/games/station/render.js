
import { CROSSINGS, HEIGHT, LEVERS, PLATFORM, WALLS, WIDTH, crowdsAt, interaction, platformFor } from './model.js';

export const scenePalette = {
  deck:'#161d29', tile:'#1d2735', seam:'#283849', edge:'#344960',
  ink:'#f6eade', muted:'#a7bac4', steel:'#516272', shadow:'#101722',
  amber:'#ffa36a', gold:'#f3ce87', cyan:'#81ded8', green:'#d4e89a',
  red:'#ff8a8a', brass:'#83634a', window:'#fce5b4',
};

export function createPainter(canvas) {
  const ctx=canvas.getContext('2d');
  const background=document.createElement('canvas');
  background.width=WIDTH;
  background.height=HEIGHT;
  let compact;
  const steady=window.matchMedia('(prefers-reduced-motion: reduce)');

  return (state, animate) => {
    const narrow=canvas.clientWidth<560;
    if (compact!==narrow) {
      compact=narrow;
      staticScene(background.getContext('2d'),compact);
    }
    const scale=Math.min(2,window.devicePixelRatio||1);
    if (canvas.width!==WIDTH*scale || canvas.height!==HEIGHT*scale) {
      canvas.width=WIDTH*scale;
      canvas.height=HEIGHT*scale;
    }
    ctx.setTransform(scale,0,0,scale,0,0);
    ctx.drawImage(background,0,0);
    const motion=animate && !steady.matches;
    const shift=state.shift;
    drawCrossings(ctx,state,compact);
    for (const [index,pad] of PLATFORM.entries()) stationPad(ctx,pad,index,shift,state,compact);
    for (const train of shift.trains) drawTrain(ctx,train,state.time,motion);
    for (const crowd of crowdsAt(state)) crowdGroup(ctx,crowd,state.time,motion);
    for (const person of state.riders) {
      if (person.train===null) passenger(ctx,person,state,person.id===state.escort,motion,compact);
    }
    drawPlayer(ctx,state,motion);
    const action=interaction(state);
    if (action) {
      const target=action.at ?? (action.type==='escort' ? state.riders[action.id] : state);
      ring(ctx,target.x,target.y,16,scenePalette.gold,1.3);
    }
    if (state.event && ['gate','board','change'].includes(state.event.type)) drawPulse(ctx,state.event,state.time,motion);
  };
}

const p=scenePalette;

function box(ctx,x,y,w,h,r,fill,stroke) {
  ctx.beginPath();
  ctx.roundRect(x,y,w,h,r);
  if (fill) { ctx.fillStyle=fill;ctx.fill(); }
  if (stroke) { ctx.strokeStyle=stroke;ctx.lineWidth=1;ctx.stroke(); }
}
function line(ctx,x1,y1,x2,y2,stroke,width=1) {
  ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.lineWidth=width;ctx.strokeStyle=stroke;ctx.stroke();
}
function text(ctx,str,x,y,size=12,fill=p.ink,align='center',weight=650) {
  ctx.font=weight+' '+size+'px "Chivo Variable", system-ui, sans-serif';
  ctx.textAlign=align;ctx.textBaseline='middle';ctx.fillStyle=fill;ctx.fillText(str,x,y);
}
function ring(ctx,x,y,r,stroke,width) {
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.strokeStyle=stroke;ctx.lineWidth=width;ctx.stroke();
}
function spot(ctx,x,y,r,fill) {
  ctx.beginPath();ctx.arc(x,y,r,0,Math.PI*2);ctx.fillStyle=fill;ctx.fill();
}

function staticScene(ctx,compact) {
  ctx.fillStyle=p.deck;
  ctx.fillRect(0,0,WIDTH,HEIGHT);
  box(ctx,17,27,660,379,14,p.tile,p.edge);
  for (let x=23;x<675;x+=28) line(ctx,x,29,x,405,p.seam);
  for (let y=32;y<403;y+=25) line(ctx,18,y,675,y,p.seam);
  box(ctx,24,35,340,20,4,p.shadow);
  box(ctx,449,35,197,20,4,p.shadow);
  text(ctx,'Concourse',34,45,compact?19:12,p.muted,'left');
  text(ctx,'Departure platforms',461,45,compact?19:12,p.muted,'left');
  line(ctx,675,29,675,406,p.gold,2);
  line(ctx,686,28,686,405,p.shadow,6);
  for (const pad of PLATFORM) {
    box(ctx,696,pad.y-39,116,78,7,p.shadow,p.edge);
    line(ctx,701,pad.y-27,813,pad.y-27,p.steel,2);
    line(ctx,701,pad.y+27,813,pad.y+27,p.steel,2);
    line(ctx,686,pad.y,700,pad.y,p.steel,2);
    for (let x=705;x<811;x+=9) line(ctx,x,pad.y-28,x,pad.y+28,p.seam,2);
  }
  for (const r of WALLS) {
    box(ctx,r.x,r.y,r.w,r.h,4,p.shadow);
    box(ctx,r.x+2,r.y+2,r.w-4,r.h-5,3,p.seam,p.edge);
    line(ctx,r.x+3,r.y+3,r.x+r.w-3,r.y+3,p.steel);
  }
  text(ctx,'Café',169,204,14,p.ink);
  text(ctx,'Kiosk',278,276,11,p.muted);
  for (const y of [76,149,278,377]) {
    box(ctx,38,y,43,14,3,p.brass,p.steel);
    line(ctx,42,y+5,76,y+5,p.gold);
    box(ctx,44,y+11,3,6,1,p.shadow);
    box(ctx,73,y+11,3,6,1,p.shadow);
  }
  for (const [x,y] of [[99,81],[212,60],[343,62],[113,337],[313,385],[515,65],[527,378],[630,386]]) {
    const glow=ctx.createRadialGradient(x,y,1,x,y,32);
    glow.addColorStop(0,'rgba(243,206,135,.16)');glow.addColorStop(1,'rgba(243,206,135,0)');
    spot(ctx,x,y,32,glow);spot(ctx,x,y,2,p.gold);
  }
  line(ctx,25,408,656,408,p.edge,2);
  text(ctx,'Wordport Central',24,417,12,p.muted,'left');
  for (let x=24;x<650;x+=10) line(ctx,x,19,x+4,19,p.brass,2);
}

function drawCrossings(ctx,state,compact) {
  const stepFree=state.riders[state.escort]?.stepFree;
  for (const [index,crossing] of CROSSINGS.entries()) {
    const {left,right,top,bottom,name}=crossing;
    const open=index===2 || (index===1 ? state.gate : !state.gate);
    box(ctx,left,top,right-left,bottom-top,2,open?p.edge:p.shadow);
    for (let x=left+5;x<right;x+=7) line(ctx,x,top+5,x,bottom-5,open?p.steel:p.seam,2);
    if (open) {
      line(ctx,left+1,top+2,right-1,top+2,p.cyan);
      line(ctx,left+1,bottom-2,right-1,bottom-2,p.cyan);
    } else {
      line(ctx,left+15,top+4,left+15,bottom-4,p.red,4);
      line(ctx,right-15,top+4,right-15,bottom-4,p.red,4);
      for (let y=top+7;y<bottom-4;y+=9) line(ctx,left+15,y,right-15,y-5,p.red,2);
    }
    const excluded=index===0 && open && stepFree;
    if (excluded) {
      line(ctx,left+17,top+17,right-17,bottom-17,p.red,2);
      line(ctx,right-17,top+17,left+17,bottom-17,p.red,2);
    }
    text(ctx,excluded&&!compact?'Stairs · use a step-free route':name,left-9,bottom+10,compact?20:11,excluded?p.red:open?p.ink:p.muted,'right');
  }
  for (const lever of LEVERS) {
    box(ctx,lever.x-10,lever.y-9,20,18,4,p.shadow,p.brass);
    line(ctx,lever.x-4,lever.y+3,lever.x+4,lever.y-4,p.gold,3);
    spot(ctx,lever.x+4,lever.y-4,3,p.amber);
  }
}

function stationPad(ctx,pad,index,shift,state,compact) {
  const current=shift.trains.find(t=>platformFor(t,state.time)===index && state.time>=t.arrive && state.time<t.leave);
  const next=shift.trains.find(t=>platformFor(t,state.time)===index && state.time<t.arrive);
  const label=current??next;
  box(ctx,pad.x-44,pad.y-38,86,76,7,p.deck,current?p.gold:p.edge);
  const changed=shift.trains.some(t=>t.move && t.move.to===index && state.time>=t.move.at && state.time<t.move.at+3);
  const ink=changed?p.cyan:current?p.gold:p.ink;
  text(ctx,String(index+1),pad.x,pad.y-16,compact?35:26,ink);
  text(ctx,label?.destination??(compact?'':'Platform'),pad.x,pad.y+7,compact?18:12,ink);
  text(ctx,current?'Board now':next?(compact?'':'Arrives ')+Math.ceil(next.arrive-state.time)+'s':'',pad.x,pad.y+23,compact?15:10,p.muted);
  if (current) for (let n=0;n<6;n++) spot(ctx,674,pad.y-27+n*11,1.5,p.gold);
}

function drawTrain(ctx,train,time,motion) {
  const arrival=train.arrive-time, departure=time-train.leave;
  if (arrival>.55 || departure>.6 || (!motion && (arrival>0 || departure>=0))) return;
  const pad=PLATFORM[platformFor(train,time)];
  const offset=motion?(Math.max(0,arrival)*160+Math.max(0,departure)*195):0;
  ctx.save();
  ctx.beginPath();ctx.rect(680,pad.y-40,140,80);ctx.clip();
  const x=688+offset, y=pad.y-21;
  box(ctx,x+3,y+5,128,44,11,p.shadow);
  box(ctx,x,y,128,41,10,train.destination==='Harbour'?p.cyan:p.amber,p.ink);
  box(ctx,x+5,y+7,118,27,6,p.deck);
  for (let col=0;col<4;col++) {
    const pane=x+12+col*25;
    box(ctx,pane,y+11,15,19,3,p.window);
    line(ctx,pane+2,y+15,pane+13,y+15,p.gold);
  }
  if (arrival<=0 && departure<0) box(ctx,x+1,y+15,9,15,2,p.green);
  spot(ctx,x+121,y+8,2,p.ink);
  spot(ctx,x+121,y+32,2,p.ink);
  ctx.restore();
}

function body(ctx,x,y,color,heading=1,stride=0) {
  box(ctx,x-7,y-4,15,14,5,p.shadow);
  line(ctx,x-3,y+3,x-4-stride,y+9,p.shadow,3);
  line(ctx,x+3,y+3,x+4+stride,y+9,p.shadow,3);
  box(ctx,x-6,y-5,12,12,4,color);
  spot(ctx,x+heading*2,y-7,4,p.ink);
}

function crowdGroup(ctx,crowd,time,motion) {
  const {x,y,heading}=crowd;
  ctx.globalAlpha=.55;
  spot(ctx,x,y,29,p.edge);
  for (const [dx,dy] of [[-15,-6],[-6,9],[4,-8],[15,7]]) {
    body(ctx,x+dx,y+dy,p.steel,heading,motion?Math.sin(time*14+dx)*1.5:0);
  }
  ctx.globalAlpha=1;
}

function passenger(ctx,person,state,following,motion,compact) {
  const {x,y,stepFree,extra}=person;
  const color=extra?p.gold:p.cyan;
  ring(ctx,x,y,10,color,1);
  if (stepFree) {
    ring(ctx,x-2,y+2,6,p.ink,2);
    spot(ctx,x+1,y-6,3,p.ink);
    line(ctx,x,y-2,x+4,y+4,color,3);
  } else body(ctx,x,y,color,1,following&&state.speed&&motion?Math.sin(state.time*17)*1.5:0);
  box(ctx,x-29,y-(compact?38:32),58,compact?23:17,4,p.shadow);
  text(ctx,person.name,x,y-(compact?27:23),compact?21:12,color);
}
function drawPlayer(ctx,state,motion) {
  const {x,y,facing,speed}=state;
  ring(ctx,x,y,12,p.amber,2);
  body(ctx,x,y,p.amber,facing.x<0?-1:1,speed&&motion?Math.sin(state.time*22)*2:0);
  line(ctx,x+facing.x*11,y+facing.y*11,x+facing.x*15,y+facing.y*15,p.ink,2);
}

function drawPulse(ctx,event,time,motion) {
  const age=time-event.time;
  if (age>.7) return;
  ctx.globalAlpha=motion?Math.max(0,1-age/.75):1;
  ring(ctx,event.x,event.y,motion?16+age*29:21,event.type==='board'?p.green:p.cyan,2);
  ctx.globalAlpha=1;
}
