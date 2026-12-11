
export const stations={Wash:1,Check:2,Load:1};
const jobs=(last='Load')=>[
  {name:'Blue van',order:['Wash','Check'],arrival:1,note:'Wash it before you check it.'},
  {name:'White van',order:['Check','Load'],arrival:1,note:'Check it first. Load it after the check.'},
  {name:'Green van',order:['Wash',last],arrival:2,note:'Wash it when it arrives. '+last+' it next.'},
];
export const cases=[
  {title:'First dispatch',brief:'Run jobs in parallel. All three vans must finish by minute six.',limit:6,jobs:jobs()},
  {title:'Inspection break',brief:'The check lane closes in minute three. A check already running can continue.',limit:6,jobs:jobs('Check'),closed:['Check',3]},
  {title:'Wash pipe fault',brief:'The wash lane is closed in minute one. Ask for express service once if a two-minute check would block a queue.',limit:6,jobs:jobs(),closed:['Wash',1]},
].map(f=>({...f,hint:'Assign idle vans to free lanes, then advance the clock. A two-minute check occupies its lane into the next minute.'}));
export const start=f=>({minute:1,active:0,lanes:{},express:1,progress:f.jobs.map(()=>0),message:'Choose a van, then send it to its next lane.'});
export function advance(f,s,a){
  if(s.outcome)return s;
  if(a.type==='select')return {...s,active:a.id};
  if(a.type==='send'){
    const id=s.active,lane=a.lane;
    if(Object.values(s.lanes).some(task=>task.id===id)) return {...s,message:'This van is already in service.'};
    if(s.lanes[lane])return {...s,message:lane+' is busy.'};
    if(f.closed?.[0]===lane&&f.closed[1]===s.minute)return {...s,message:lane+' is closed this minute.'};
    if(f.jobs[id].arrival>s.minute||f.jobs[id].order[s.progress[id]]!==lane)return {...s,message:f.jobs[id].name+' cannot start that job now.'};
    return {...s,lanes:{...s.lanes,[lane]:{id,left:stations[lane]}},message:f.jobs[id].name+' enters '+lane.toLowerCase()+'.'};
  }
  if(a.type==='express' && s.express&&s.lanes.Check?.left===2)return {...s,express:0,lanes:{...s.lanes,Check:{...s.lanes.Check,left:1}},message:'Express check will finish this minute.'};
  if(a.type!=='tick')return s;
  const progress=[...s.progress],lanes={},finished=[];
  for(const [lane,task] of Object.entries(s.lanes)){
    if(task.left===1){progress[task.id]++;finished.push(f.jobs[task.id].name+' finished '+lane.toLowerCase());}
    else lanes[lane]={...task,left:task.left-1};
  }
  const success=f.jobs.every((j,i)=>progress[i]===j.order.length);
  const ended=success||s.minute===f.limit;
  return {...s,minute:s.minute+1,progress,lanes,message:finished.length?finished.join('. ')+'.':'The lanes move ahead one minute.',
    outcome:ended?{success,title:success?'Vans dispatched':'Yard closed',text:success?'Every van got the service in its work order.':'One or more vans missed the yard deadline.'}:null};
}
