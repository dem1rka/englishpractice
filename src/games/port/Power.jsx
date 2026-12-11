
import { Accessibility, Droplets, Radio, Zap } from 'lucide-react';
import { Icon } from '../../Shell.jsx';
import { Control, Mission, Readout } from './Mission.jsx';
import { cases, devices, loadOn, powerMove, startPower } from './power.js';

const glyphs = { radio:Radio, ramp:Accessibility, pump:Droplets };

export default function Power() {
  return <Mission cases={cases} reset={startPower} transition={powerMove} Board={PowerBoard} />;
}

function PowerBoard({ state, fixture, act }) {
  const current = fixture.beats[Math.min(state.beat,fixture.beats.length - 1)];
  const latest = state.checks.at(-1);
  const selected = devices[state.device];
  return (
    <div className="port-stack">
      <p className="port-reading"><strong>{state.outcome ? 'Final order' : 'Check ' + (state.beat + 1) + ' of 2'}</strong><br />{current.order}</p>
      <div className="port-scene power-scene">
        {['East','West'].map(feed => {
          const load = loadOn(state.wiring,feed);
          return <div className="power-feed" data-risk={load > current.capacity[feed]} key={feed}>
            <strong><Icon as={Zap} size={17} /> {feed}</strong>
            <span>{load} / {current.capacity[feed]} units staged</span>
            <small>{current.capacity[feed] === 0 ? 'Supply off' : load > current.capacity[feed] ? 'Over capacity' : 'Within capacity'}</small>
          </div>;
        })}
        <div className="power-devices">
          {Object.entries(devices).map(([id,device]) => (
            <div className="power-device" key={id} data-powered={latest?.power[id]}>
              <Icon as={glyphs[id]} size={22} /><strong>{device.name}</strong>
              <small>{latest ? latest.power[id] ? 'On last check' : 'Off last check' : 'Ready to test'}</small>
            </div>
          ))}
        </div>
      </div>
      <Readout>{state.message || 'Nothing changes until you apply the wiring.'}</Readout>
      <div className="port-actions">
        {Object.entries(devices).map(([id,device]) => <Control key={id} pressed={state.device === id} onClick={() => act({ type:'device',id })}>{device.name}<small>{device.units} {device.units === 1 ? 'unit' : 'units'} · {state.wiring[id] ?? 'Disconnected'}</small></Control>)}
      </div>
      <div className="port-stack compact">
        <h3>Wire the {selected.name.toLowerCase()}</h3>
        <div className="board-actions">
          {selected.feeds.map(where => <Control key={where} pressed={state.wiring[state.device] === where} onClick={() => act({ type:'wire',where })}>Connect {where}</Control>)}
          <Control pressed={state.wiring[state.device] === null} onClick={() => act({ type:'wire',where:null })}>Disconnect</Control>
          <button type="button" className="button button-primary" onClick={() => act({ type:'lock' })}>Apply wiring</button>
        </div>
      </div>
      {state.checks.length > 0 && <ol className="port-list" aria-label="Service record">{state.checks.map((check,i) => <li key={i}><strong>Check {i+1}</strong> {check.summary}</li>)}</ol>}
    </div>
  );
}
