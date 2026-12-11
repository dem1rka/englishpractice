
import { useEffect,useRef,useState } from 'react';
import { Anchor, ArrowDown, ArrowLeft, ArrowRight, ArrowUp, AudioLines, RadioTower, Ship, TriangleAlert } from 'lucide-react';
import { Icon,asset } from '../../Shell.jsx';
import { Control, Mission, Readout } from '../port/Mission.jsx';
import { advance, contact, currentCell, heard, missions, start, H, W } from './bearings.js';
import './arcade.css';

const directions=[['North',0,-1,ArrowUp],['West',-1,0,ArrowLeft],['South',0,1,ArrowDown],['East',1,0,ArrowRight]];
export default function Rescue(){return <Mission cases={missions} reset={start} transition={advance} Board={Waterway}/>;}
function Waterway({state:s,fixture:f,act}){
  const audio=useRef(null);
  const [caption,setCaption]=useState(false);
  useEffect(()=>{const clip=audio.current;return()=>clip.pause();},[]);
  const isContact=contact(f,s);
  return <div className="port-stack redesign">
    <div className="arc-surface radar-water">
      <div className="arc-status"><span><Icon as={RadioTower}/> Pier 2 rescue</span><strong>{s.charge} battery</strong><span>{s.aboard?'Crew aboard':'Find Moon'}</span></div>
      <div className="radar-grid">{Array.from({length:H*W},(_,i)=>{
        const x=i%W,y=Math.floor(i/W);
        const player=s.p[0]===x&&s.p[1]===y;
        const land=f.rocks.some(([rx,ry])=>x===rx&&y===ry);
        const target=isContact&&x===f.target[0]&&y===f.target[1];
        const station=x===3&&y===4;
        const flow=f.flow&&currentCell(x,y);
        return <div className="radar-cell" key={i} data-contact={target} data-flow={!!flow} data-pier={x===3} aria-label={player?'Pilot boat':land?'Reef':target?'Moon':station?'Base':flow?'Current':'Water'}>
          {player?<Icon as={Ship} className="arc-arrival" size={22}/>:land?<Icon as={TriangleAlert} size={16}/>:target?<Icon as={RadioTower} size={20}/>:station?<Icon as={Anchor} size={19}/>:flow?<Icon as={f.flow===1?ArrowRight:ArrowLeft} size={15}/>:null}
        </div>;
      })}</div>
      <p className="arc-log">West · Pier 2 · East</p>
    </div>
    <Readout>{s.message}</Readout>
    <audio ref={audio} src={asset('mission/moon-'+f.side+'.wav')} preload="none"/>
    <div className="port-actions">
      <Control onClick={()=>{audio.current.currentTime=0;void audio.current.play().catch(()=>setCaption(true));}}><span><Icon as={AudioLines}/> Play radio call</span></Control>
      <Control pressed={caption} onClick={()=>setCaption(!caption)}>Show radio text</Control>
    </div>
    {caption&&<p className="port-reading">{heard(f)}</p>}
    <div className="port-actions" aria-label="Pilot controls">{directions.map(([label,dx,dy,Glyph])=><Control key={label} onClick={()=>act({type:'move',dx,dy})}><span><Icon as={Glyph} size={17}/> {label}</span></Control>)}</div>
    <div className="port-actions"><button type="button" className="button button-primary" onClick={()=>act({type:'scan'})}>Sweep sonar</button><Control disabled={s.aboard||s.p[0]!==f.target[0]||s.p[1]!==f.target[1]} onClick={()=>act({type:'rescue'})}>Take crew aboard</Control></div>
  </div>;
}
