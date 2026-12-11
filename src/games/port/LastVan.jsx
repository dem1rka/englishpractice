
import { ClipboardList, Truck } from 'lucide-react';
import { Icon, asset } from '../../Shell.jsx';
import { Control, Mission, Readout } from './Mission.jsx';
import { cases, crews, dispatchMove, initialDispatch, sources } from './dispatch.js';

export default function LastVan() {
  return <Mission cases={cases} reset={initialDispatch} transition={dispatchMove} Board={DispatchBoard} />;
}

function DispatchBoard({ state, act }) {
  return (
    <div className="port-stack">
      <div className="port-scene dispatch-scene" style={{ backgroundImage: 'url(' + asset('mission/freight-quay.webp') + ')' }} data-status={state.status ?? 'waiting'} data-departure={state.departure}>
        <div className="dispatch-berth">West <Icon as={Truck} size={42} /><span>Van 4</span></div>
        <div className="dispatch-lane" aria-hidden="true" />
        <div className="dispatch-berth">North <Icon as={state.departure === 'north' ? Truck : ClipboardList} size={33} /><span>{state.departure === 'north' ? 'Redirected' : 'Berth ledger'}</span></div>
        <p className="port-scene-status">{state.status === 'departed' ? 'Shipment on the road' : 'Shipment waiting'}</p>
      </div>
      <div className="port-meter"><strong>{state.remaining} dispatch slots left</strong><meter aria-label="Dispatch slots" min={0} max={3} value={state.remaining} /></div>
      <Readout>{state.message || 'One slot per new inquiry. Keep one for the crew.'}</Readout>
      <div className="port-columns">
        <section className="port-stack compact"><h3>Contact or inspect</h3>
          {sources.map(([id, label]) => <Control key={id} onClick={() => act({ type: 'read', id })}>{label}{state.records.some(record => record.id === id) && <small>Read again · free</small>}</Control>)}
        </section>
        <section className="port-stack compact"><h3>Dispatch</h3>
          {crews.map(([id, label]) => <Control key={id} onClick={() => act({ type: 'send', id })}>{label}</Control>)}
          <h3>Pin one record for the crew</h3>
          {state.records.length === 0 && <p className="port-muted">New records appear here.</p>}
          {state.records.map(record => <Control key={record.id} pressed={state.pin === record.id} onClick={() => act({ type: 'pin', id: record.id })}><span>{record.source} · {record.time}</span><small>{record.text}</small></Control>)}
        </section>
      </div>
    </div>
  );
}
