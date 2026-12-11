
import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, CircleHelp, Pause, Play, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { asset, Icon } from '../../Shell.jsx';
import { closeShift, inputFrame, interaction, nextVariant, platformFor, shifts, startShift, stepShift, TICK } from './model.js';
import { createPainter } from './render.js';
import './station-sprint.css';

const keys = {
  arrowup:'up',w:'up',arrowdown:'down',s:'down',arrowleft:'left',a:'left',arrowright:'right',d:'right',
};
const directionIcons = { up:ArrowUp, left:ArrowLeft, down:ArrowDown, right:ArrowRight };
const frequency = {
  gate:[294,392,.14], train:[392,523,.21], change:[523,349,.22], board:[440,659,.29], warning:[246,164,.24], guide:[330,407,.1],
};
const variantKey='wordport-station-timetables';

function savedTimetables() {
  let previous;
  try {
    previous=JSON.parse(sessionStorage.getItem(variantKey));
  } catch { /* The game still works with browser storage disabled. */ }
  return previous;
}

const drawTimetables=previous=>shifts.map((_,index)=>nextVariant(previous?.[index]));

function saveTimetables(variants) {
  try { sessionStorage.setItem(variantKey,JSON.stringify(variants)); } catch {}
}

function playCue(context,event) {
  const values=frequency[event?.type];
  if (!context || !values || context.state!=='running') return;
  const [from,to,duration]=values;
  const start=context.currentTime;
  const oscillator=context.createOscillator();
  const volume=context.createGain();
  oscillator.type='triangle';
  oscillator.frequency.setValueAtTime(from,start);
  oscillator.frequency.setValueAtTime(to,start+duration*.55);
  volume.gain.setValueAtTime(.001,start);
  volume.gain.exponentialRampToValueAtTime(.045,start+.025);
  volume.gain.exponentialRampToValueAtTime(.001,start+duration);
  oscillator.connect(volume).connect(context.destination);
  oscillator.start(start);
  oscillator.stop(start+duration);
}

function readView(world) {
  return {
    index:world.index,shift:world.shift,announcement:world.announcement,time:world.time,gate:world.gate,escort:world.escort,x:world.x,y:world.y,riders:world.riders.map(person=>({...person})),
    event:world.event,result:world.result,action:interaction(world)?.label??'Move close to a passenger or lever',
  };
}

function passengerLine(person) {
  const trip=person.firstOnly ? 'I need the first train to '+person.destination+'.' : 'I can take any train to '+person.destination+'.';
  return trip+(person.stepFree?' I need a step-free way.':'');
}

export default function StationSprint() {
  const canvas=useRef(null);
  const speaker=useRef(null);
  const variants=useRef(null);
  const game=useRef(null);
  if (game.current===null) {
    variants.current=drawTimetables(savedTimetables());
    game.current=startShift(0,variants.current[0]);
  }
  const phase=useRef('brief');
  const held=useRef(new Map());
  const actionEdge=useRef(false);
  const fx=useRef(null);
  const sound=useRef(true);
  const startLabel=useRef(null);
  const [mode,setMode]=useState('brief');
  const [enabled,setEnabled]=useState(true);
  const [view,setView]=useState(()=>readView(game.current));
  const [cleanShifts,setCleanShifts]=useState([]);
  const current=view.shift;

  function changeMode(next) {
    if (next!=='play') speaker.current?.pause();
    phase.current=next;
    held.current.clear();
    actionEdge.current=false;
    setMode(next);
    setView(readView(game.current));
  }

  function prepareSound() {
    if (!sound.current) return;
    try {
      fx.current??=new AudioContext();
      if (fx.current.state==='suspended') void fx.current.resume().catch(()=>{});
    } catch { /* The same cues are presented on screen. */ }
  }

  function say(announcement) {
    const player=speaker.current;
    if (!player || !sound.current) return;
    player.src=asset('mission/station/'+announcement.file+'.wav');
    void player.play().catch(()=>{ /* The announcement stays visible. */ });
  }

  function run() {
    if (phase.current==='brief') say(game.current.announcement);
    prepareSound();
    changeMode('play');
    canvas.current.focus({preventScroll:true});
  }

  function reset(index,next='brief',newTimetable=false) {
    if (newTimetable) {
      variants.current[index]=nextVariant(variants.current[index]);
      saveTimetables(variants.current);
    }
    game.current=startShift(index,variants.current[index]);
    changeMode(next);
    if (next==='play') {
      say(game.current.announcement);
      canvas.current.focus({preventScroll:true});
    }
  }

  useEffect(()=>{
    if (mode!=='play') startLabel.current?.focus({preventScroll:true});
  },[mode,view.index]);

  useEffect(()=>{
    saveTimetables(variants.current);
    const paint=createPainter(canvas.current);
    const player=speaker.current;
    let frame, previous=0, accumulator=0, nextUpdate=0;
    function animate(now) {
      const elapsed=Math.min(.1,(now-(previous||now))/1000);
      previous=now;
      const world=game.current;
      if (phase.current==='play') {
        accumulator+=elapsed;
        const directions=new Set(held.current.values());
        const lastSequence=world.sequence;
        const lastAnnouncement=world.announcement.id;
        while (accumulator>=TICK && !world.result) {
          stepShift(world,inputFrame(directions,actionEdge.current));
          actionEdge.current=false;
          accumulator-=TICK;
        }
        if (world.sequence!==lastSequence && sound.current) playCue(fx.current,world.event);
        if (world.result) changeMode('result');
        else if (now>=nextUpdate || world.sequence!==lastSequence) {
          nextUpdate=now+100;
          setView(readView(world));
        }
        if (world.announcement.id!==lastAnnouncement) say(world.announcement);
      } else accumulator=0;
      paint(world,phase.current==='play');
      frame=requestAnimationFrame(animate);
    }
    frame=requestAnimationFrame(animate);
    function resetHeld() { held.current.clear(); actionEdge.current=false; }
    function pauseOnBlur() {
      resetHeld();
      if (phase.current==='play') changeMode('pause');
    }
    function hide() { if (document.hidden) pauseOnBlur(); }
    window.addEventListener('blur',pauseOnBlur);
    document.addEventListener('visibilitychange',hide);
    return ()=>{
      cancelAnimationFrame(frame);
      window.removeEventListener('blur',pauseOnBlur);
      document.removeEventListener('visibilitychange',hide);
      player?.pause();
      if (fx.current) void fx.current.close().catch(()=>{});
    };
  },[]);

  function keyDown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const key=event.key.toLowerCase();
    const action=keys[key];
    if (key==='escape' || key==='p') {
      if (event.repeat) return;
      if (phase.current==='play') changeMode('pause');
      else if (phase.current==='pause') run();
      return;
    }
    if (phase.current!=='play' || (!action && key!=='e')) return;
    event.preventDefault();
    if (action) held.current.set(event.code,action);
    else if (!event.repeat) actionEdge.current=true;
  }

  function touchStart(event,direction) {
    if (phase.current!=='play') return;
    event.currentTarget.setPointerCapture(event.pointerId);
    held.current.set('pointer'+event.pointerId,direction);
  }

  function touchEnd(event) {
    held.current.delete('pointer'+event.pointerId);
  }

  function close() {
    closeShift(game.current);
    if (game.current.result) changeMode('result');
  }

  function forward() {
    setCleanShifts([...cleanShifts,view.result.count]);
    if (view.index+1<shifts.length) reset(view.index+1);
    else changeMode('finish');
  }

  const readyToClose=mode==='play' && view.riders.every(person=>person.extra || person.train!==null);
  const clock=Math.max(0,Math.ceil(current.duration-view.time));
  const activeRider=view.riders[view.escort];
  const instrumentation=import.meta.env.DEV?{'data-x':view.x,'data-y':view.y,'data-time':view.time}:undefined;

  return (
    <section className="night-dispatch" aria-labelledby="station-title" onKeyDown={keyDown} onKeyUp={event=>held.current.delete(event.code)}
      onBlur={event=>{if (!event.currentTarget.contains(event.relatedTarget)) held.current.clear();}}>
      <audio ref={speaker} preload="none" />
      <div className="night-header">
        <div><h2 id="station-title">{current.title}</h2><p>Shift {view.index+1} of {shifts.length}</p></div>
        <div className="night-tools">
          <button type="button" className="button button-quiet" aria-label="Station sound" aria-pressed={enabled}
            onClick={()=>{sound.current=!sound.current;setEnabled(sound.current);if (!sound.current) speaker.current?.pause();else prepareSound();}}>
            <Icon as={enabled?Volume2:VolumeX} size={17}/><span>{enabled?'Sound on':'Sound off'}</span>
          </button>
          {mode==='play' && <button type="button" className="button button-quiet" onClick={()=>changeMode('pause')}><Icon as={Pause} size={16}/> Pause</button>}
        </div>
      </div>
      <div className="night-stage">
        <div className="night-boardbar">
          <span><strong>{view.riders.filter(p=>p.train!==null).length}</strong> / {view.riders.length} aboard</span>
          <span>{view.gate?'Service gate open':'Stairs open'}</span>
          <time aria-label="Seconds left">{clock}s</time>
        </div>
        <div className="night-field">
          <canvas ref={canvas} tabIndex={0} {...instrumentation} aria-label="Wordport station. Move with arrow keys or WASD. Press E to interact, and P to pause."/>
          {mode!=='play' && (
            <div className="night-cover">
              <div role="group" aria-label="Shift controls" className="night-brief">
                {mode==='brief' && <><h3 ref={startLabel} tabIndex={-1}>Night Dispatch</h3><p>{current.brief}</p>
                  <p className="night-keys">Arrows or WASD to move. E to interact.</p><p className="night-fingers">Hold a direction button to move. Tap the action to interact.</p>
                  <button type="button" className="button button-primary" onClick={run}><Icon as={Play} size={17}/> Start shift</button></>}
                {mode==='pause' && <><h3 ref={startLabel} tabIndex={-1}>Shift paused</h3>
                  <div className="night-tools"><button type="button" className="button button-primary" onClick={run}>Resume shift</button>
                  <button type="button" className="button button-quiet" onClick={()=>reset(view.index,'play')}><Icon as={RotateCcw} size={16}/> Restart shift</button>
                  <button type="button" className="button button-quiet" onClick={()=>reset(view.index,'brief',true)}>New timetable</button></div></>}
                {mode==='result' && <><h3 ref={startLabel} tabIndex={-1}>{view.result.success?'Shift cleared':'Train missed'}</h3>
                  <p>{view.result.success?view.result.count+' of '+view.riders.length+' passengers aboard.':view.result.missed.join(' and ')+' missed the last available train.'}</p>
                  <div className="night-tools">
                    {view.result.success && <button type="button" className="button button-primary" onClick={forward}>{view.index+1===shifts.length?'View dispatch report':'Next shift'}</button>}
                    <button type="button" className="button button-quiet" onClick={()=>reset(view.index,'play')}><Icon as={RotateCcw} size={16}/> Replay shift</button>
                    <button type="button" className="button button-quiet" onClick={()=>reset(view.index,'brief',true)}>New timetable</button>
                  </div></>}
                {mode==='finish' && <><h3 ref={startLabel} tabIndex={-1}>Night Dispatch complete</h3>
                  <p>{cleanShifts.reduce((total,count)=>total+count,0)} of {shifts.reduce((total,shift)=>total+shift.riders.length,0)} passengers aboard across three shifts.</p>
                  <button type="button" className="button button-primary" onClick={()=>{
                    variants.current=drawTimetables(variants.current);
                    saveTimetables(variants.current);
                    setCleanShifts([]);
                    reset(0);
                  }}>Play again</button></>}
              </div>
            </div>
          )}
        </div>
        <div className="night-actionbar">
          {view.event && view.event.text!==view.announcement.text && <span role="status">{view.event.text}</span>}
          {mode==='play' && <button type="button" className="button button-quiet" disabled={view.action.startsWith('Move close')}
            onClick={()=>{actionEdge.current=true;}}><kbd>E</kbd> {view.action}</button>}
          {readyToClose&&<button type="button" className="button button-primary" onClick={close}>Close shift</button>}
          {activeRider && <p className="night-voice"><strong>{activeRider.name}</strong> “{passengerLine(activeRider)}”</p>}
          <div className="night-announcement">
            <p role="status">{view.announcement.text}</p>
            <button type="button" className="button button-quiet" onClick={()=>say(view.announcement)} disabled={!enabled}>
              <Icon as={Volume2} size={17}/> Play announcement
            </button>
          </div>
        </div>
      </div>
      {mode==='play' && <div className="night-touch" aria-label="Movement controls">
        {Object.entries(directionIcons).map(([direction,Glyph])=><button key={direction} type="button" className="button button-quiet" data-dir={direction}
          aria-label={'Move '+direction} onPointerDown={event=>touchStart(event,direction)} onPointerUp={touchEnd}
          onKeyDown={event=>{if (event.key===' ' || event.key==='Enter') { event.preventDefault(); held.current.set(event.code,direction); }}}
          onPointerCancel={touchEnd} onLostPointerCapture={touchEnd}><Icon as={Glyph} size={20}/></button>)}
      </div>}
      <div className="night-live">
        <div>
          <h3>Departures</h3>
          <ul>{current.trains.map((train,i)=><li key={i} className={view.time>=train.leave?'night-departed':''}>
            <strong>{train.destination}</strong><span>Platform {platformFor(train,view.time)+1}</span>
            <span>{view.time>=train.leave?'Left':view.time>=train.arrive?'Leaves in '+Math.ceil(train.leave-view.time)+'s':'Arrives in '+Math.ceil(train.arrive-view.time)+'s'}</span>
          </li>)}</ul>
        </div>
        <div>
          <h3>Passengers</h3>
          <ul>{view.riders.map(person=><li key={person.id} className="night-passenger">
            <strong>{person.name}{person.extra?' (extra)':''}</strong>
            <span>{person.train!==null?'Aboard':person.id===view.escort?'Following':passengerLine(person)}</span>
          </li>)}</ul>
        </div>
      </div>
      <details className="round-help">
        <summary><Icon as={CircleHelp} size={16}/> Controls and station signs</summary>
        <p>Move with arrows, WASD, or the direction buttons. Press E near a passenger to guide them. Press E again to let them wait. Passengers board the right train when they reach its platform. Use E by a lever to switch the stairs and service gate. The ramp stays open. Pause with P or Escape.</p>
      </details>
    </section>
  );
}
