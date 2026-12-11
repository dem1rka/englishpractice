
export const W=5,H=3;
export const pieces={
  Camera:{shape:[[0,0],[1,0],[0,1]],mass:3},
  Water:{shape:[[0,0],[1,0]],mass:4},
  Blanket:{shape:[[0,0],[1,0]],mass:2},
  Radio:{shape:[[0,0]],mass:1},
};
export const assignments=[
  {title:'Fragile load',brief:'Keep water away from the radio. Put the blanket below the camera. Balance the truck.',limit:3,rule:'below'},
  {title:'Fast unload',brief:'Put water on the right. Keep the radio next to the blanket. Balance the truck.',limit:2,rule:'beside'},
  {title:'Rain stop',brief:'Put the radio above the water. Keep the radio and the water apart so they do not touch. Balance the truck.',limit:2,rule:'gap'},
].map(f=>({...f,hint:'The middle column is over the axle. Pick a box, rotate it, and press a floor square to place it.'}));
export const start=()=>({active:'Camera',turns:0,placed:{},message:'Pick an item and press a floor square. You can move it before driving.'});
export function footprint(id,placement) {
  let shape=pieces[id].shape;
  for(let i=0;i<placement.turns;i++){
    const raw=shape.map(([x,y])=>[-y,x]);
    const min=Math.min(...raw.map(([x])=>x));
    shape=raw.map(([x,y])=>[x-min,y]);
  }
  return shape.map(([x,y])=>[x+placement.x,y+placement.y]);
}
export function load(placed) {
  let left=0,right=0;
  for(const [id,placement] of Object.entries(placed)){
    const cells=footprint(id,placement);
    const weight=pieces[id].mass/cells.length;
    for(const [x] of cells) if(x<2) left+=weight; else if(x>2) right+=weight;
  }
  return {left,right};
}
const gap=(a,b)=>Math.min(...a.flatMap(([x,y])=>b.map(([u,v])=>Math.abs(x-u)+Math.abs(y-v))));
const top=cells=>Math.min(...cells.map(([,y])=>y));
const bottom=cells=>Math.max(...cells.map(([,y])=>y));
export function advance(f,s,a){
  if(s.outcome) return s;
  if(a.type==='pick')return {...s,active:a.id,turns:s.placed[a.id]?.turns??0};
  if(a.type==='rotate') return {...s,turns:(s.turns+1)%4};
  if(a.type==='lift') { const placed={...s.placed};delete placed[s.active];return {...s,placed,message:s.active+' lifted off the truck.'}; }
  if(a.type==='place'){
    const p={x:a.x,y:a.y,turns:s.turns};
    const other=Object.entries(s.placed).filter(([id])=>id!==s.active).flatMap(([id,pos])=>footprint(id,pos).map(cell=>cell.join(',')));
    if(footprint(s.active,p).some(([x,y])=>x<0||x>=W||y<0||y>=H||other.includes([x,y].join(','))))return {...s,message:'The '+s.active.toLowerCase()+' does not fit there.'};
    return {...s,placed:{...s.placed,[s.active]:p},message:s.active+' set in place.'};
  }
  if(a.type!=='drive') return s;
  if(Object.keys(s.placed).length!==4)return {...s,message:'Load all four items first.'};
  const {left,right}=load(s.placed);
  const [camera,water,blanket,radio]=Object.keys(pieces).map(id=>footprint(id,s.placed[id]));
  const tip=Math.abs(left-right)>f.limit;
  let error='';
  if(tip)error='The heavier side tipped at the bend.';
  else if(f.rule==='below'&&(gap(water,radio)<2||top(blanket)<=bottom(camera)))error='The water reached the radio or the blanket was not below the camera.';
  else if(f.rule==='beside'&&(water.some(([x])=>x<=2)||gap(radio,blanket)!==1))error='Water needs the right side. The radio needs to touch the blanket.';
  else if(f.rule==='gap'&&(bottom(radio)>=top(water)||gap(water,radio)<2))error='The radio needs to be above the water with a space in between.';
  return {...s,message:error||'Load held at the bend.',outcome:{success:!error,title:error?'Load failed the road test':'Load delivered',text:error||'The load held and reached the crew.'}};
}
