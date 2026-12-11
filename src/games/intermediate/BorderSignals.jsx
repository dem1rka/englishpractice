import { Fuel, PackageCheck, Truck } from 'lucide-react';
import { Icon } from '../../Shell.jsx';
import { Control, Mission, Readout } from '../port/Mission.jsx';
import { crates, finishRoute, loadMass, otherEnd, places, roads, roadsFrom, routeCases, startRoute } from './manifest.js';
import './quality-intermediate.css';

const points = { depot:[60,97], ridge:[274,37], inlet:[275,149], yard:[148,153] };

function CargoMap({ fixture, state }) {
  return (
    <div className="manifest-map" aria-label={'Route map. Van at ' + places[state.at] + '.'}>
      <svg viewBox="0 0 340 188" aria-hidden="true">
        <path className="manifest-water" d="M188 0Q155 75 216 109T248 188H340V0Z" />
        {roads.map(road => {
          const [x1,y1] = points[road.from];
          const [x2,y2] = points[road.to];
          return <line key={road.name} x1={x1} y1={y1} x2={x2} y2={y2}
            data-closed={road.name === fixture.closed} data-safe={road.limit >= loadMass(state.cargo) && road.fuel <= state.fuel} />;
        })}
        {Object.entries(points).map(([id,[x,y]]) => (
          <g key={id} data-current={state.at === id} data-delivered={Boolean(state.delivered[id])}>
            <circle cx={x} cy={y} r={10} />
            <text x={x} y={y - 15}>{places[id]}</text>
          </g>
        ))}
      </svg>
      <span className="manifest-position"><Icon as={Truck} size={17} /> Van at {places[state.at]}</span>
    </div>
  );
}

function DeliveryBoard({ fixture, state, act }) {
  const { at, delivered, cargo, fuel } = state;
  const atDepot = at === 'depot';
  return (
    <div className="manifest-board">
      <div className="manifest-counters">
        <strong><Icon as={Fuel} size={17} /> Fuel {fuel}</strong>
        <strong><Icon as={Truck} size={18} /> Cargo {loadMass(cargo)} / 6</strong>
      </div>
      <CargoMap fixture={fixture} state={state} />
      <div className="manifest-orders">
        {Object.entries(fixture.requests).map(([id,[request]]) => (
          <div key={id}>
            <strong>{places[id]} {delivered[id] ? <Icon as={PackageCheck} size={17} /> : null}</strong>
            <p>{delivered[id] ? crates[delivered[id]].name + ' accepted.' : request}</p>
          </div>
        ))}
      </div>
      <Readout>{state.message}</Readout>
      <div className="manifest-choices">
        <h3>{atDepot ? 'Depot manifest' : 'On the van'}</h3>
        {atDepot ? Object.entries(crates).filter(([id]) => !Object.values(delivered).includes(id)).map(([id, crate]) => (
          <div key={id}>
            <span>{crate.name} <small>{crate.mass} load, seal {crate.seal}</small></span>
            <Control pressed={cargo.includes(id)} onClick={() => act({ type:'cargo', id })}>
              {cargo.includes(id) ? 'Unload ' : 'Load '}{crate.name}
            </Control>
          </div>
        )) : cargo.length ? cargo.map(id => (
          <div key={id}>
            <span>{crates[id].name} <small>{crates[id].mass} load, seal {crates[id].seal}</small></span>
            {fixture.requests[at] && !delivered[at] && <Control onClick={() => act({ type:'deliver', id })}>Offer {crates[id].name}</Control>}
          </div>
        )) : <p>No cargo.</p>}
      </div>
      <div className="manifest-choices">
        <h3>Roads from {places[at]}</h3>
        {roadsFrom(at).map(road => (
          <div key={road.name}>
            <span>{road.name} <small>{fixture.closed === road.name ? 'Closed' : road.fuel + ' fuel, max load ' + road.limit}</small></span>
            <Control disabled={fixture.closed === road.name} onClick={() => act({ type:'drive', road: road.name })}>
              Drive to {places[otherEnd(road, at)]}
            </Control>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function BorderSignals() {
  return <Mission cases={routeCases} reset={startRoute} transition={finishRoute} Board={DeliveryBoard} />;
}
