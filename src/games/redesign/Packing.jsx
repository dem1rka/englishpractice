
import { Icon } from '../../Shell.jsx';
import { Camera, Droplet, Radio, Square, Truck } from 'lucide-react';
import { Control, Mission, Readout } from '../port/Mission.jsx';
import { advance, assignments, footprint, load, pieces, start, H, W } from './pallet.js';
import './arcade.css';

const marks={Camera,Droplet,Water:Droplet,Radio,Blanket:Square};
export default function Packing(){return <Mission cases={assignments} reset={start} transition={advance} Board={TruckBed}/>;}
function TruckBed({fixture,state,act}){
  const {left,right}=load(state.placed);
  const cells=Object.fromEntries(Object.entries(state.placed).flatMap(([name,p])=>footprint(name,p).map(([x,y])=>[x+','+y,name])));
  return <div className="port-stack redesign pack-game">
    <div className="arc-surface pack-bed">
      <div className="arc-status"><span><Icon as={Truck}/> Truck bed</span><strong>Left {left} kg</strong><strong>Right {right} kg</strong></div>
      <div className="pack-floor" aria-label="Loading floor">{Array.from({length:W*H},(_,i)=>{
        const x=i%W,y=Math.floor(i/W),id=cells[x+','+y];
        return <button type="button" key={i} className="pack-cell" data-item={id} data-axle={x===2} aria-label={'Row '+(y+1)+', column '+(x+1)+(id?', '+id:'')}
          onClick={()=>act(id&&id!==state.active?{type:'pick',id}:{type:'place',x,y})}>{id?<Icon as={marks[id]} size={23}/>:null}</button>;
      })}</div>
      <p className="arc-log">Keep the sides within {fixture.limit} kg of each other.</p>
    </div>
    <Readout>{state.message}</Readout>
    <div className="port-actions">{Object.entries(pieces).map(([id,piece])=><Control key={id} pressed={id===state.active} onClick={()=>act({type:'pick',id})}><span><Icon as={marks[id]} size={15}/> {id}</span><small>{piece.mass} kg</small></Control>)}</div>
    <div className="port-actions">
      <div className="pack-preview" aria-label={state.active+' shape'}>{Array.from({length:4},(_,i)=><i key={i} data-filled={footprint(state.active,{x:0,y:0,turns:state.turns}).some(([x,y])=>x===i%2&&y===Math.floor(i/2))}/>)}</div>
      <Control onClick={()=>act({type:'rotate'})}>Rotate</Control><Control disabled={!state.placed[state.active]} onClick={()=>act({type:'lift'})}>Lift</Control>
      <button type="button" className="button button-primary" onClick={()=>act({type:'drive'})}>Road test</button>
    </div>
  </div>;
}
