
export const W=7,H=5;
export const missions=[
  {title:'The first buoy',brief:'Listen to Moon. Sweep the water. Reach the boat and bring the crew back to base.',side:'east',target:[5,2],rocks:[[1,1],[5,1]],flow:0,budget:15},
  {title:'Cross current',brief:'Find Moon in moving water. The arrows show which way your pilot boat will drift.',side:'west',target:[1,2],rocks:[[2,2],[5,2]],flow:1,budget:17},
  {title:'Fog bank',brief:'The current runs left. Plan a route home before you pick up the crew.',side:'east',target:[5,1],rocks:[[4,1],[5,3],[1,3]],flow:-1,budget:19},
].map(f=>({...f,hint:'Pier 2 is the middle column. Use the radio to pick a side, then sweep to see the boat nearby.'}));
const base=[3,4];
const close=(p,q)=>Math.abs(p[0]-q[0])+Math.abs(p[1]-q[1]);
export const start=f=>({p:base,charge:f.budget,scan:0,aboard:false,message:'Listen to the radio and choose a search area.'});
export const heard=f=>'Moon here. We need a pilot. We are '+f.side+' of Pier 2.';
export const currentCell=(x,y)=>y===2&&x!==3;
export function advance(f,s,a){
  if(s.outcome)return s;
  let {p,charge,aboard,scan}=s;
  let message='';
  if(a.type==='scan'){
    scan=3;charge--;message=close(p,f.target)<=2?'Sweep found a contact.':'No contact within two squares.';
  } else if(a.type==='rescue'&&!aboard&&close(p,f.target)===0){
    aboard=true;charge--;message='Crew aboard. Head back to base.';
  } else if(a.type==='move'){
    let [x,y]=p;
    x+=a.dx;y+=a.dy;
    if(x<0||x>=W||y<0||y>=H)return {...s,message:'The shoals block that edge.'};
    const drift=currentCell(x,y)?Math.min(W-1,Math.max(0,x+f.flow)):x;
    if(f.rocks.some(([rx,ry])=>y===ry&&(x===rx||drift===rx)))return {...s,message:'The pilot boat hit a reef.',outcome:{success:false,title:'Boat grounded',text:'Keep the boat clear of reefs, including where the current carries it.'}};
    p=[drift,y];charge--;scan=Math.max(0,scan-1);message=aboard?'Pilot heads for base.':'Pilot moves through fog.';
  } else return s;
  const success=aboard&&close(p,base)===0;
  return {p,charge,aboard,scan,message,outcome:success||charge===0?{success,title:success?'Crew home':'Battery empty',text:success?'The crew and their pilot made it back.':'The pilot boat ran out of power before reaching base.'}:null};
}
export const contact=(f,s)=>!s.aboard&&(close(s.p,f.target)===0||(s.scan>0&&close(s.p,f.target)<=2));
