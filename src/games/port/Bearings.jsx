
import { useEffect, useRef } from 'react';
import { Anchor, AudioLines, Ship, RadioTower } from 'lucide-react';
import { Icon, asset } from '../../Shell.jsx';
import { Control, Mission, Readout } from './Mission.jsx';
import { bearingMove, cases, radioSignal, startBearing } from './bearings.js';

export default function Bearings() {
  return <Mission cases={cases} reset={startBearing} transition={bearingMove} Board={BearingBoard} />;
}

function BearingBoard({ state, fixture, act }) {
  const clip = useRef(null);
  const { file, lines } = radioSignal(fixture, state.focus);
  useEffect(() => {
    const element = clip.current;
    return () => element?.pause();
  }, [file]);
  function operate(action) {
    clip.current?.pause();
    act(action);
  }
  return (
    <div className="port-stack">
      <div className="port-scene bearing-scene">
        {['West', 'Pier 2', 'East'].map(place => (
          <div className="bearing-place" data-lit={state.aim === place} key={place}>
            <Icon as={state.arrival === place ? Ship : place === 'Pier 2' ? RadioTower : Anchor} size={32} />
            <strong>{place}</strong>
            <small>{state.arrival === place ? 'Pilot here' : state.aim === place ? 'Lit slip' : place === 'Pier 2' ? 'Lamp' : 'Slip'}</small>
          </div>
        ))}
      </div>
      <div className="port-meter"><strong>{3 - state.beat} beats before fog</strong><meter aria-label="Beats remaining" min={0} max={3} value={3 - state.beat} /></div>
      <Readout>{state.message || 'Shared receiver open. Each tune, aim or launch uses one beat.'}</Readout>
      <div className="port-stack compact">
        <h3>{state.focus} receiver</h3>
        <div className="bearing-signal" aria-label="Signal quality">
          {['North','South'].map(bearing => <p key={bearing}><strong>{bearing}</strong> {state.focus !== 'Shared' && state.focus !== bearing ? 'Filtered' : fixture.masked && state.focus === 'Shared' && bearing === fixture.source ? 'Speech with a dropout' : !fixture.masked && bearing !== fixture.source ? 'Quiet' : 'Clear speech'}</p>)}
        </div>
        <div className="port-actions">
          <Control onClick={() => { const player = clip.current; player.currentTime = 0; void player.play().catch(() => { if (!state.captions) act({ type: 'captions' }); }); }}><span><Icon as={AudioLines} size={17} /> Play call</span></Control>
          <Control pressed={state.captions} onClick={() => act({ type: 'captions' })}>Captions</Control>
          {['North','South'].map(target => <Control key={target} disabled={state.focus === target} onClick={() => operate({ type: 'focus', target })}>Tune {target}</Control>)}
        </div>
        <audio ref={clip} src={asset('mission/' + file + '.wav')} preload="auto" />
        {state.captions && <div className="port-reading" aria-label="Radio caption">{lines.map(line => <p key={line}>{line}</p>)}</div>}
      </div>
      <div className="board-actions">
        {['West','East'].map(target => <Control key={target} pressed={state.aim === target} onClick={() => operate({ type: 'aim', target })}>Aim {target}</Control>)}
        <button type="button" className="button button-primary" disabled={!state.aim} onClick={() => operate({ type: 'launch' })}>Launch pilot</button>
      </div>
    </div>
  );
}
