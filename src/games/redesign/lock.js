
const ferry={name:'Ferry',min:3,max:5,note:'The ferry needs water at least three and at most five.'};
const skiff={name:'Skiff',min:1,max:3,note:'The skiff needs water above zero and below four.'};
const tug={name:'Tug',min:4,max:6,note:'The tug needs water at least four.'};
export const missions=[
  {title:'Two chambers',brief:'Move both boats from the river to the basin. For the middle gate, the water levels must differ by at most one.',water:[3,2],tide:[0],limit:11,boats:[ferry,skiff],intakes:2},
  {title:'Rising tide',brief:'The basin side rises during the first two minutes. Choose which boat goes first.',water:[2,1],tide:[1,1,0],limit:11,boats:[skiff,tug],intakes:3},
  {title:'The evening drop',brief:'The east chamber loses water in minutes two and four. Save the intake for a useful moment.',water:[4,3],tide:[0,-1,0,-1],limit:12,boats:[tug,skiff],intakes:3},
].map(f=>({...f,hint:'A transfer takes one unit from one chamber and gives it to the other. Check the next tide before opening a gate.'}));
export const start=f=>({water:f.water,at:f.boats.map(()=>0),selected:0,t:0,intakes:f.intakes,message:'Choose a boat and check both water levels.'});
const fits=(boat,n)=>n>=boat.min&&n<=boat.max;
export function advance(f,s,a){
  if(s.outcome)return s;
  if(a.type==='select')return {...s,selected:a.id};
  const water=[...s.water],at=[...s.at],boat=f.boats[s.selected];
  let {intakes}=s;
  water[1]+=f.tide[s.t]??0;
  let message='';
  if(a.type==='transfer'){
    if(water[a.from]<=0)return {...s,message:'There is no water to transfer.'};
    water[a.from]--;water[1-a.from]++;message='One unit moved between chambers.';
  } else if(a.type==='intake'&&intakes){
    water[a.to]++;intakes--;message='The intake adds one unit.';
  } else if(a.type==='gate'){
    const position=at[s.selected];
    if(position===3)return s;
    const occupied=position<2&&at.includes(position+1);
    const valid=position===0?fits(boat,water[0]):position===1?fits(boat,water[0])&&fits(boat,water[1])&&Math.abs(water[0]-water[1])<=1:fits(boat,water[1]);
    if(!valid||occupied)message=occupied?'The next chamber is full.':'Gate blocked. '+boat.note+' Levels are '+water.join(' and ')+'.';
    else {at[s.selected]++;message=boat.name+(position===2?' reached the basin.':' passed the gate.');}
  } else if(a.type==='hold')message='One minute passes. The tide changes the east chamber.';
  else return s;
  const t=s.t+1;
  const unsafe=water.some(level=>level<0||level>6);
  const success=!unsafe&&at.every(value=>value===3);
  const ended=unsafe||success||t===f.limit;
  return {...s,t,water,at,intakes,message,
    outcome:ended?{success,title:success?'Boats through':unsafe?'Lock flooded':'Lock closed',text:success?'Both boats made it to the basin.':unsafe?'A chamber went outside levels zero to six.':'One of the boats missed closing time.'}:null};
}
