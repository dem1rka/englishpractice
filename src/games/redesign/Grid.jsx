
import { BatteryCharging, Droplets, Lightbulb, Radio, Zap } from 'lucide-react';
import { Icon } from '../../Shell.jsx';
import { Control,Mission,Readout } from '../port/Mission.jsx';
import { advance,draws,links,shifts,start } from './grid.js';
import './arcade.css';
const points={left:[95,61],right:[205,61],dock:[36,141],radio:[150,140],pump:[264,141]};
const labels={left:'West bus',right:'East bus',dock:'Dock',radio:'Radio',pump:'Pump'};
export default function Grid(){return <Mission cases={shifts} reset={start} transition={advance} Board={Switchboard}/>;}
function Switchboard({fixture:f,state:s,act}){
  const load=f.ticks[Math.min(s.tick,f.ticks.length-1)];
  return <div className="port-stack redesign">
    <div className="arc-surface power-board">
      <div className="arc-status"><span><Icon as={Zap}/> Quay circuits</span><strong>Run {Math.min(s.tick+1,f.ticks.length)} of {f.ticks.length}</strong><span><Icon as={BatteryCharging}/> Battery {s.charge} / 3</span></div>
      <div className="power-poles"><span>West feed <strong>{load.west}</strong></span><span>East feed <strong>{load.east}</strong></span></div>
      <svg viewBox="0 0 300 162" className="power-diagram" role="img" aria-label="West and east buses and their switched loads">
        {Object.entries(links).map(([id,[a,b]])=><line key={id} data-closed={s.closed.includes(id)} x1={points[a][0]} y1={points[a][1]} x2={points[b][0]} y2={points[b][1]}/>)}
        {Object.entries(points).map(([id,[x,y]])=><g key={id}><circle cx={x} cy={y} r="8" data-live={s.powered.includes(id)}/><text x={x} y={y-15}>{labels[id]}</text></g>)}
      </svg>
      <div className="power-poles">{[['dock',Lightbulb],['radio',Radio],['pump',Droplets]].map(([id,Glyph])=><span key={id} data-live={s.powered.includes(id)}><Icon as={Glyph} size={17}/> {labels[id]} {s.powered.includes(id)?'on':'off'} · {draws[id]} {draws[id]===1?'unit':'units'}</span>)}</div>
    </div>
    <p className="port-reading">{load.note}</p>
    <Readout>{s.message}</Readout>
    <div className="port-actions">{Object.entries(links).map(([id,[,,label]])=><Control key={id} pressed={s.closed.includes(id)} onClick={()=>act({type:'switch',id})}>{label}</Control>)}
      <Control pressed={s.battery} onClick={()=>act({type:'battery'})}>Connect battery</Control>
      <button type="button" className="button button-primary" onClick={()=>act({type:'apply'})}>Run current</button>
    </div>
  </div>;
}
