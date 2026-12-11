
import { Circle, Scissors, Square, Triangle } from 'lucide-react';
import { Icon } from '../../Shell.jsx';
import { Control, Mission, Readout } from '../port/Mission.jsx';
import { advance,canCut,neighbors,partAt,projects,separated,start,turnPart,H,W } from './workbench.js';
import './arcade.css';
const stamp={Red:Triangle,Blue:Square,Yellow:Circle,Ring:Circle};
const point=i=>'row '+(Math.floor(i/W)+1)+', column '+(i%W+1);
export default function Workbench(){return <Mission cases={projects} reset={start} transition={advance} Board={SheetTable}/>;}
function SheetTable({fixture:f,state:s,act}){
  const part=partAt(s,s.at);
  const preview=turnPart(part,s.turns);
  return <div className="port-stack redesign">
    <div className="arc-surface cut-table">
      <div className="arc-status"><span><Icon as={Scissors}/> Sign shop</span><strong>{f.budget-s.cuts.length} cuts left</strong></div>
      <div className="cut-paper" aria-label="Paper stock">{Array.from({length:W*H},(_,i)=>{
        const mark=f.marks[i];
        return <button type="button" className="cut-tile" aria-label={'Paper '+point(i)+(mark?', '+mark:'')} aria-pressed={s.at===i} disabled={s.fixed.includes(i)}
          key={i} data-group={part.includes(i)} data-mark={mark} data-cut-right={separated(s,i,i+1)&&i%W<W-1} data-cut-down={separated(s,i,i+W)}
          onClick={()=>act({type:'select',id:i})}>{mark&&<><Icon as={stamp[mark]} size={17}/><small>{mark}</small></>}</button>;
      })}</div>
      <p className="arc-log">The light outline shows the selected piece. A dark seam is cut.</p>
    </div>
    <Readout>{s.message}</Readout>
    <div className="port-actions">{neighbors(s.at).map(id=><Control key={id} disabled={!canCut(s,id)||s.cuts.length>=f.budget} onClick={()=>act({type:'cut',id})}>Cut to {point(id)}</Control>)}</div>
    <div className="cut-station">
      <div><strong>Selected part</strong><div className="cut-preview">{preview.map(p=><i key={p.id} data-mark={f.marks[p.id]} style={{gridArea:(p.y+1)+' / '+(p.x+1)}}>{f.marks[p.id]?.slice(0,1)}</i>)}</div><Control onClick={()=>act({type:'rotate'})}>Turn piece</Control></div>
      {['Long','Square'].map(frame=><div key={frame}><strong>{frame} frame</strong><div className="cut-preview cut-frame" data-filled={Boolean(s.frames[frame])}>{Array.from({length:frame==='Long'?2:4},(_,i)=><i key={i} data-mark={f.marks[s.frames[frame]?.find(p=>p.x===i%2&&p.y===Math.floor(i/2))?.id]} style={{gridArea:(Math.floor(i/2)+1)+' / '+(i%2+1)}}>{s.frames[frame]?'✓':''}</i>)}</div>
        <Control disabled={!!s.frames[frame]} onClick={()=>act({type:'fit',frame})}>Fit {frame.toLowerCase()} frame</Control></div>)}
    </div>
    <div><button type="button" className="button button-primary" onClick={()=>act({type:'finish'})}>Finish signs</button></div>
  </div>;
}
