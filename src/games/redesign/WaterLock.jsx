
import { ArrowLeftRight, Ship, Waves } from 'lucide-react';
import { Icon } from '../../Shell.jsx';
import { Control, Mission, Readout } from '../port/Mission.jsx';
import { advance,missions,start } from './lock.js';
import './arcade.css';
const zones=['River','West chamber','East chamber','Basin'];
const tideText=v=>v===1?'East rises by one':v===-1?'East drops by one':'East stays level';
export default function WaterLock(){return <Mission cases={missions} reset={start} transition={advance} Board={Lockside}/>;}
function Lockside({state:s,fixture:f,act}){
  return <div className="port-stack redesign">
    <div className="arc-surface lock-plant">
      <div className="arc-status"><span><Icon as={Waves}/> Lockside</span><strong>{f.limit-s.t} min left</strong><span>{tideText(f.tide[s.t])}</span></div>
      <div className="lock-cross-section">{zones.map((zone,i)=><div key={zone} className="lock-channel">
        <strong>{zone}</strong>
        {[1,2].includes(i)&&<><span>Level {s.water[i-1]}</span><meter min={0} max={6} value={s.water[i-1]} aria-label={zone+' level'}/></>}
        {f.boats.map((b,id)=>s.at[id]===i&&<span className="arc-arrival" key={b.name}><Icon as={Ship} size={18}/> {b.name}</span>)}
      </div>)}</div>
    </div>
    <Readout>{s.message}</Readout>
    <div className="port-actions">{f.boats.map((boat,id)=><Control key={boat.name} pressed={s.selected===id} disabled={s.at[id]===3} onClick={()=>act({type:'select',id})}>{boat.name}<small>{boat.note}</small></Control>)}</div>
    <div className="port-actions">
      <Control onClick={()=>act({type:'transfer',from:0})}><span><Icon as={ArrowLeftRight} size={16}/> Transfer west to east</span></Control>
      <Control onClick={()=>act({type:'transfer',from:1})}>Transfer east to west</Control>
      <Control disabled={!s.intakes} onClick={()=>act({type:'intake',to:0})}>Fill west ({s.intakes})</Control>
      <Control disabled={!s.intakes} onClick={()=>act({type:'intake',to:1})}>Fill east ({s.intakes})</Control>
      <Control onClick={()=>act({type:'hold'})}>Wait one minute</Control>
      <button type="button" className="button button-primary" disabled={s.at[s.selected]===3} onClick={()=>act({type:'gate'})}>Open next gate</button>
    </div>
  </div>;
}
