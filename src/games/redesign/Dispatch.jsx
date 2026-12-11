
import { Cloud, DoorOpen, Ship, Snowflake, Truck, Zap } from 'lucide-react';
import { Icon } from '../../Shell.jsx';
import { Control, Mission, Readout } from '../port/Mission.jsx';
import { advance, assignments, equipment, start } from './dispatch.js';
import './arcade.css';

const icons=[DoorOpen,Ship,Zap,Snowflake];
const stops=['Yard','Route','Dock','Cold room'];

export default function Dispatch(){
  return <Mission cases={assignments} reset={start} transition={advance} Board={DispatchDesk}/>;
}
function DispatchDesk({fixture,state,act}){
  return <div className="port-stack redesign dispatch-night">
    <div className="arc-surface dispatch-map">
      <div className="arc-status"><span><Icon as={Cloud} /> Freight quay</span><strong>{fixture.limit-state.turn} min left</strong><span>{state.parts} repair parts</span></div>
      <div className="dispatch-road">{stops.map(stop=><span key={stop}>{stop}</span>)}</div>
      {state.vans.map((van,id)=><div key={id} className="dispatch-road freight-track" aria-label={'Van '+(id+1)+' at '+stops[van.at]}>
        {stops.map((stop,i)=><div className="dispatch-cell" key={stop}>{i===van.at&&<span key={van.at} className="arc-arrival freight-vehicle"><span><Icon as={Truck} size={17}/> Van {id+1}</span><small>{van.lane?'Ferry':'Gate'}</small></span>}</div>)}
      </div>)}
      <p className="arc-log">{fixture.note}</p>
    </div>
    <div className="arc-context"><strong>Control a van</strong><div className="port-actions">{state.vans.map((van,id)=><Control key={id} disabled={van.at>1} onClick={()=>act({type:'route',id,lane:1-van.lane})}>Van {id+1} to {van.lane?'Gate':'Ferry'}</Control>)}</div></div>
    <Readout>{state.message}</Readout>
    <div className="arc-context"><strong>Choose equipment</strong><div className="port-actions">{equipment.map((id,i)=><Control key={id} pressed={state.selected===id} onClick={()=>act({type:'select',id})}><span><Icon as={icons[i]} size={15}/> {id}</span></Control>)}</div></div>
    <div className="board-actions">
      <Control pressed={state.archive} onClick={()=>act({type:'archive'})}>At six</Control>
      <Control onClick={()=>act({type:'read'})}>Read {state.archive?'old report':'live report'}</Control>
      <Control disabled={!state.parts} onClick={()=>act({type:'repair'})}>Fix {state.selected}</Control>
      <button type="button" className="button button-primary" onClick={()=>act({type:'wait'})}>Wait one minute</button>
    </div>
    {Object.keys(state.records).length>0&&<ul className="arc-reports">{Object.entries(state.records).map(([id,report])=><li key={id}>{report}</li>)}</ul>}
  </div>;
}
