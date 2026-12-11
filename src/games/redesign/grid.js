
export const links={
  dock:['left','dock','Feed dock'],
  pump:['right','pump','Feed pump'],
  radioLeft:['left','radio','Radio from west'],
  radioRight:['right','radio','Radio from east'],
  tie:['left','right','Join the buses'],
};
const board=(west,east,load,note,off)=>({west,east,load,note,off});
export const shifts=[
  {title:'Keep the quay lit',brief:'Keep the radio on. Change the live network to match each request.',ticks:[
    board(3,3,'dock','Light the dock while the radio is on.'),
    board(3,3,'pump','Turn off the dock lights. Run the pump and keep the radio on.','dock'),
    board(2,3,'dock','Light the dock again. The west feed has only two units.'),
  ]},
  {title:'East feed outage',brief:'The east feed cuts out in the last run. Charge the battery while you can.',ticks:[
    board(3,3,'dock','Light the dock. Leave room to charge the battery on the east bus.'),
    board(2,3,'pump','Keep the pump and radio on.'),
    board(2,0,'pump','The east feed is off. Keep the pump and radio running.'),
  ]},
  {title:'West feed outage',brief:'The west feed cuts out at the end. The dock still needs light.',ticks:[
    board(3,3,'pump','Run the pump while the radio is on. Begin charging the battery.'),
    board(3,2,'pump','Keep the pump and radio on. Save the battery for the outage.'),
    board(0,2,'dock','The west feed is off. Light the dock and keep the radio on.'),
  ]},
].map(f=>({...f,hint:'Two live feeds on one bus trip it. The battery stores one spare unit per run and covers a shortfall when connected.'}));
export const start=()=>({tick:0,closed:[],battery:false,charge:0,powered:[],message:'Set the switches. The radio and the current service must get power.'});
const nodes=['left','right','radio','dock','pump'];
export const draws={radio:1,dock:2,pump:2};
function connected(closed) {
  const groups=[];
  const done=new Set();
  for (const node of nodes) {
    if (done.has(node)) continue;
    const queue=[node];done.add(node);
    for (const here of queue) for (const id of closed) {
      const [a,b]=links[id];
      const next=here===a?b:here===b?a:null;
      if(next&&!done.has(next)){done.add(next);queue.push(next);}
    }
    groups.push(queue);
  }
  return groups;
}
export function advance(f,s,a){
  if(s.outcome)return s;
  if(a.type==='switch'&&links[a.id])return {...s,closed:s.closed.includes(a.id)?s.closed.filter(id=>id!==a.id):[...s.closed,a.id]};
  if(a.type==='battery')return {...s,battery:!s.battery};
  if(a.type!=='apply')return s;
  const order=f.ticks[s.tick],powered=[];
  let charge=s.charge,trip=false,brown=false;
  for(const group of connected(s.closed)){
    const left=group.includes('left')?order.west:0,right=group.includes('right')?order.east:0;
    const load=group.reduce((sum,node)=>sum+(draws[node]??0),0);
    const buffer=group.includes('right')&&s.battery;
    if(left&&right){trip=true;continue;}
    const supply=left+right,deficit=Math.max(0,load-supply);
    if(deficit&&(!buffer||charge<deficit)){if(supply||group.length>1)brown=true;continue;}
    if(buffer)charge=deficit?charge-deficit:Math.min(3,charge+Number(supply>load));
    powered.push(...group.filter(node=>draws[node]));
  }
  const radioOn=powered.includes('radio');
  const requiredOn=powered.includes(order.load);
  const unwantedOn=powered.includes(order.off);
  const ok=radioOn&&requiredOn&&!unwantedOn;
  const tick=s.tick+1;
  const ended=!ok||tick===f.ticks.length;
  let message='The radio and the requested service stayed on.';
  if(trip)message='Two live feeds met. Their breaker tripped.';
  else if(brown)message='A line needed more power than it had.';
  else if(!radioOn)message='The radio lost power. Check its switches.';
  else if(!requiredOn)message=`The ${order.load} did not get power.`;
  else if(unwantedOn)message='The dock lights stayed on after the request to turn them off.';
  const title=ok?'Service stayed on':trip?'Breaker tripped':unwantedOn&&radioOn&&requiredOn?'Service request missed':'Quay went dark';
  return {...s,tick,charge,powered,message,outcome:ended?{success:ok,title,text:ok?'The radio and every requested load stayed on.':message}:null};
}
