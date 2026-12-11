
import { Clock3, Droplets, PackageCheck, ScanLine, Truck } from 'lucide-react';
import { Icon } from '../../Shell.jsx';
import { Control, Mission, Readout } from '../port/Mission.jsx';
import { advance,cases,start,stations } from './shift.js';
import './arcade.css';
const icons={Wash:Droplets,Check:ScanLine,Load:PackageCheck};
export default function Shift(){return <Mission cases={cases} reset={start} transition={advance} Board={ServiceYard}/>;}
function ServiceYard({fixture:f,state:s,act}){
  return <div className="port-stack redesign">
    <div className="arc-surface shift-yard">
      <div className="arc-status"><span><Icon as={Clock3}/> Service yard</span><strong>Minute {Math.min(s.minute,f.limit)} of {f.limit}</strong></div>
      <div className="shift-tracks">{Object.entries(stations).map(([name,length])=>{
        const task=s.lanes[name];
        const closed=f.closed?.[0]===name&&f.closed[1]===s.minute&&!task;
        return <div key={name} className="shift-track" data-closed={closed}>
          <strong><Icon as={icons[name]} size={18}/> {name}</strong>
          <span>{task?<span className="arc-arrival"><Icon as={Truck} size={18}/> {f.jobs[task.id].name}</span>:closed?'Closed this minute':'Lane clear'}</span>
          <span>{task?task.left+' min left':length+' min'}</span>
        </div>;
      })}</div>
    </div>
    <Readout>{s.message}</Readout>
    <div className="port-actions" aria-label="Van ticket queue">{f.jobs.map((job,id)=>{
      const progress=s.progress[id];
      return <Control key={job.name} disabled={s.minute<job.arrival||progress===job.order.length} pressed={id===s.active} onClick={()=>act({type:'select',id})}>
        {job.name}<small>{s.minute<job.arrival?'Arrives at minute '+job.arrival:job.note}</small><small>{progress} of {job.order.length} jobs done</small>
      </Control>
    })}</div>
    <div className="port-actions">{Object.keys(stations).map(lane=><Control key={lane} onClick={()=>act({type:'send',lane})}>Send to {lane}</Control>)}
      <Control disabled={!s.express||s.lanes.Check?.left!==2} onClick={()=>act({type:'express'})}>Use express check</Control>
      <button type="button" className="button button-primary" onClick={()=>act({type:'tick'})}>Advance minute</button>
    </div>
  </div>;
}
