
import { Accessibility, Coffee, DoorOpen, Footprints, TrainFront, TrendingUp } from 'lucide-react';
import { Icon } from '../../Shell.jsx';
import { Control, Mission, Readout } from './Mission.jsx';
import { cases, legs, nodes, startStation, stationMove } from './station.js';

const landmarks = { S: DoorOpen, C: Coffee, L: Accessibility, T: Footprints, R: TrendingUp, P: TrainFront };

export default function Station() {
  return <Mission cases={cases} reset={startStation} transition={stationMove} Board={StationBoard} />;
}

function StationBoard({ fixture, state, act }) {
  const current = legs(fixture, state.at);
  const { plan } = state;
  const previewFrom = plan.at(-1) ?? state.at;
  const planned = legs(fixture, previewFrom);
  return (
    <div className="port-stack">
      <div className="port-scene station-scene" aria-label="Station diagram with three paths to the platform">
        <div className="station-lines" aria-hidden="true"><i /><i /><i /></div>
        {['S','C','L','T','R','P'].map(id => (
          <div key={id} className="station-stop" data-stop={id} data-party={state.at === id} data-planned={plan.includes(id)}>
            <Icon as={landmarks[id]} size={25} /><strong>{nodes[id]}</strong>
            <small>{state.at === id ? 'Your party' : id === 'P' ? 'Train' : id === 'L' && !fixture.lift ? 'Closed' : id === 'R' && !fixture.ramp ? 'Ice' : id === 'T' && fixture.wheelchair ? 'Steps only' : plan.includes(id) ? 'In preview' : 'Open'}</small>
          </div>
        ))}
        <p className="port-scene-status">Inside via café and lift · Stairs · Outside via ramp</p>
      </div>
      <div className="port-meter"><strong>Minute {state.time} of 5</strong><meter aria-label="Station time" min={0} max={5} value={state.time} /></div>
      <Readout>{state.message || 'The party is at the concourse. Choose the next stop.'}</Readout>
      <div className="port-stack compact">
        <h3>Move the party</h3>
        <div className="port-actions">{current.map(leg => <Control key={leg.to} onClick={() => act({ type: 'move', to: leg.to })}>Go to {nodes[leg.to]}<small>{leg.cost} min · {leg.notice || 'Passable'}</small></Control>)}</div>
      </div>
      <details className="round-help"><summary>Preview a route</summary>
        <p>{[state.at, ...plan].map(id => nodes[id]).join(' → ')}</p>
        <div className="port-actions">
          {planned.map(leg => <Control key={leg.to} disabled={plan.length >= 5} onClick={() => act({ type: 'preview', to: leg.to })}>Preview {nodes[leg.to]}<small>{leg.notice || leg.cost + ' min'}</small></Control>)}
          <Control disabled={!plan.length} onClick={() => act({ type: 'undo' })}>Undo preview step</Control>
        </div>
      </details>
    </div>
  );
}
