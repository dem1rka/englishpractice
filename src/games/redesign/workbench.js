
export const W=4,H=3;
const normal={0:'Red',1:'Blue',6:'Yellow',9:'Ring'};
export const projects=[
  {title:'Gallery sign frames',brief:'Build a two-square sign with red left of blue. Make a square sign with yellow on it.',marks:normal,budget:9},
  {title:'The reversed print',brief:'Build a two-square sign with red left of blue. The print is reversed. Make a square sign with yellow on it.',marks:{...normal,0:'Blue',1:'Red'},budget:9},
  {title:'The lower stamps',brief:'Fit red left of blue into the long frame. Fit yellow into the square frame with room to spare on the sheet.',marks:{2:'Yellow',8:'Red',9:'Blue',6:'Ring'},budget:10},
].map(f=>({...f,hint:'Cut individual seams until a part is separate. Select it, turn it if needed, then try it in a frame.'}));
const edge=(a,b)=>[Math.min(a,b),Math.max(a,b)].join('-');
export function neighbors(i){
  const x=i%W,y=Math.floor(i/W);
  return [x>0?i-1:null,x<W-1?i+1:null,y>0?i-W:null,y<H-1?i+W:null].filter(n=>n!==null);
}
export function partAt(s,cell) {
  if(s.fixed.includes(cell))return [];
  const seen=new Set([cell]), queue=[cell];
  for(const i of queue)for(const n of neighbors(i)) {
    if(!seen.has(n)&&!s.cuts.includes(edge(i,n))&&!s.fixed.includes(n)){seen.add(n);queue.push(n);}
  }
  return queue;
}
export function turnPart(part,turns){
  let points=part.map(id=>({id,x:id%W,y:Math.floor(id/W)}));
  for(let i=0;i<turns;i++)points=points.map(({id,x,y})=>({id,x:-y,y:x}));
  const minX=Math.min(...points.map(p=>p.x)),minY=Math.min(...points.map(p=>p.y));
  return points.map(p=>({...p,x:p.x-minX,y:p.y-minY}));
}
export const start=()=>({at:0,cuts:[],fixed:[],frames:{},turns:0,message:'Choose a square and cut one of its shared seams.'});
export function advance(f,s,a){
  if(s.outcome)return s;
  if(a.type==='select'&&!s.fixed.includes(a.id))return {...s,at:a.id,turns:0};
  if(a.type==='rotate')return {...s,turns:(s.turns+1)%4,message:'The part turns in your hand.'};
  if(a.type==='cut'){
    const seam=edge(s.at,a.id);
    if(s.cuts.length>=f.budget||s.cuts.includes(seam)||!neighbors(s.at).includes(a.id)||s.fixed.includes(a.id))return s;
    return {...s,cuts:[...s.cuts,seam],turns:0,message:'Seam cut. The paper will not join again.'};
  }
  if(a.type==='finish'){
    const success=Boolean(s.frames.Long&&s.frames.Square);
    return {...s,outcome:{success,title:success?'Signs installed':'Frames left empty',text:success?'Both signs fit and the marks face the right way.':'The client needs both frames filled.'}};
  }
  if(a.type!=='fit'||s.frames[a.frame])return s;
  const part=partAt(s,s.at),points=turnPart(part,s.turns);
  const red=points.find(p=>f.marks[p.id]==='Red'),blue=points.find(p=>f.marks[p.id]==='Blue');
  const fits=a.frame==='Long'?
    points.length===2&&red&&blue&&red.y===blue.y&&red.x<blue.x:
    points.length===4&&points.every(p=>p.x<2&&p.y<2)&&points.some(p=>f.marks[p.id]==='Yellow');
  if(!fits)return {...s,message:'The part does not match the frame and its marks. Try a turn or a different cut.'};
  const fixed=[...s.fixed,...part];
  const at=Array.from({length:W*H},(_,i)=>i).find(i=>!fixed.includes(i))??0;
  return {...s,at,fixed,turns:0,frames:{...s.frames,[a.frame]:points},message:a.frame+' frame filled. The part is fixed in place.'};
}
export const canCut=(s,id)=>!s.fixed.includes(id)&&!s.cuts.includes(edge(s.at,id));
export const separated=(s,a,b)=>s.cuts.includes(edge(a,b));
