
import { ArrowDownToLine, ArrowUpFromLine, Ship, Waves } from 'lucide-react';
import { Icon } from '../../Shell.jsx';
import { Control, Mission, Readout } from './Mission.jsx';
import { cases, lockMove, startLock } from './lock.js';

const controls = [
  ['in','Pump in',ArrowUpFromLine], ['out','Pump out',ArrowDownToLine], ['hold','Hold',Waves], ['send','Send boat',Ship],
];
const forecast = amount => amount === 1 ? 'rises by one' : amount === -1 ? 'falls by one' : 'stays level';

export default function Lock() {
  return <Mission cases={cases} reset={startLock} transition={lockMove} Board={LockBoard} />;
}

function LockBoard({ state, fixture, act }) {
  const next = fixture.boats[state.passed];
  return (
    <div className="port-stack">
      <div className="port-scene lock-scene" data-shut={state.level < 0 || state.level > 5}>
        <div className="lock-gauge" aria-label={'Water level ' + state.level}>
          {[5,4,3,2,1,0].map(level => <div key={level} data-water={level <= state.level} className="lock-line"><span>{level}</span>{level === state.level && <Icon as={Ship} size={24} />}</div>)}
        </div>
        <div className="lock-information">
          <strong>Water level {state.level}</strong>
          <span>{fixture.boats.length - state.passed} waiting · {state.passed} through</span>
          <strong>{next?.name ?? 'Queue clear'}</strong>
          <span>{next?.clearance}</span>
        </div>
      </div>
      <div className="port-meter"><strong>{3 - state.beat} beats left</strong><span>{state.beat < 3 && !state.outcome ? 'Next tide ' + forecast(fixture.drift[state.beat]) : 'Lock closed'}</span></div>
      {!state.outcome && <p className="port-muted">Forecast: {fixture.drift.slice(state.beat).map(forecast).join(' → ')}</p>}
      <Readout>{state.message || 'The tide and your action apply together. One boat can pass per beat.'}</Readout>
      <div className="port-actions">{controls.map(([type, label, Glyph]) => <Control key={type} onClick={() => act({ type })}><span><Icon as={Glyph} size={16} /> {label}</span></Control>)}</div>
    </div>
  );
}
