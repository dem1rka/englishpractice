import { FileCheck2, KeyRound, LockKeyhole, ScrollText } from 'lucide-react';
import { Icon } from '../../Shell.jsx';
import { Control, Mission, Readout } from '../port/Mission.jsx';
import { dockets, previewDocket, qualifiers, rooms, runDocket, startDocket, subjects, wording } from './permits.js';
import './fine-print.css';

const controls = [
  ['subject', 'Who', { ...subjects, registered: 'Registered groups', stewarded: 'With a steward', invited: 'On invitation', commercial: 'Contractors' }],
  ['effect', 'Permission', { grant: 'May book', deny: 'May not book' }],
  ['room', 'Scope', { either: 'Either venue', ...rooms }],
  ['start', 'Starting time', { from: 'From 18:00', after: 'After 18:00' }],
  ['qualifier', 'Qualification', {
    none: 'No qualification',
    contractors: 'Except contractors',
    invitations: 'Unless uninvited',
    evenInvited: 'Even if invited',
  }],
];
const tags = {
  registered: 'Registered',
  stewarded: 'Has steward',
  invited: 'Written invitation',
  commercial: 'Commercial',
};

function Register({ fixture, sealed }) {
  return (
    <div className="permit-register" aria-label="Venue register">
      {Object.entries(rooms).map(([id, name]) => {
        const reserved = sealed.filter(record => record.effect === 'grant' && record.room === id);
        const total = fixture.capacity[id];
        return (
          <div key={id} className="permit-venue">
            <span><Icon as={KeyRound} size={16} /> {name}</span>
            <strong>{total ? total - reserved.length + ' open' : 'Reserved in advance'}</strong>
            {reserved.length > 0 && <ul>{reserved.map(record => <li key={record.id}>{record.name}</li>)}</ul>}
          </div>
        );
      })}
    </div>
  );
}

function Rider({ state, act }) {
  return (
    <div className="permit-rider">
      <div className="permit-rider-heading">
        <strong><Icon as={ScrollText} size={17} /> Standing policy</strong>
        {state.draft
          ? <Control onClick={() => act({ type: 'clear' })}>Discard draft</Control>
          : <Control onClick={() => act({ type: 'draft' })}>Draft a rider</Control>}
      </div>
      <p>Bookings from 18:00 are closed unless a rider applies. The newest matching rider takes precedence.</p>
      {state.riders.length > 0 && (
        <details className="permit-history">
          <summary>Published riders ({state.riders.length})</summary>
          <ol>{state.riders.map((rider, index) => <li key={index}>{wording(rider)}</li>)}</ol>
        </details>
      )}
      {state.draft && (
        <>
          <p className="permit-clause" aria-live="polite">{wording(state.draft)}</p>
          <div className="permit-phrases">
            {controls.map(([field, label, options]) => (
              <label key={field}>{label}
                <select value={state.draft[field]} onChange={e => act({ type: 'field', field, value: e.target.value })}>
                  {Object.entries(options).map(([value, text]) => <option key={value} value={value}>{text}</option>)}
                </select>
              </label>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

function DocketBoard({ state, fixture, act }) {
  const estimates = previewDocket(fixture, state);
  return (
    <section className="permit-docket" aria-label="Fine Print file">
      <Register fixture={fixture} sealed={state.sealed} />
      <Rider state={state} act={act} />
      {estimates.length > 0 && (
        <div className="permit-pending">
          <h3>Window {state.window + 1} of 2</h3>
          <ul>
            {estimates.map(record => {
              const entry = fixture.applicants.find(item => item.id === record.id);
              return (
                <li key={record.id} data-permit={record.effect}>
                  <div>
                    <strong>{record.name}</strong>
                    <span>{entry.hour}:00, {entry.tags.map(tag => tags[tag]).join(', ')}</span>
                  </div>
                  {entry.flexible ? (
                    <label>
                      <span className="visually-hidden">{record.name} venue</span>
                      <select value={record.room} onChange={e => act({ type: 'move', id: record.id, room: e.target.value })}>
                        {Object.entries(rooms).map(([value, name]) => <option key={value} value={value}>{name}</option>)}
                      </select>
                    </label>
                  ) : <span>{rooms[record.room]}</span>}
                  <div className="permit-estimate">
                    <strong>{record.effect === 'grant' ? 'Would admit' : 'Would refuse'}</strong>
                    <details>
                      <summary>Why</summary>
                      <p>{record.reason}</p>
                    </details>
                  </div>
                </li>
              );
            })}
          </ul>
          <button type="button" className="button button-primary" onClick={() => act({ type: 'seal' })}>Seal window {state.window + 1}</button>
        </div>
      )}
      {state.sealed.length > 0 && (
        <div className="permit-sealed">
          <h3><Icon as={LockKeyhole} size={17} /> Sealed decisions</h3>
          <ul>{state.sealed.map(record => (
            <li data-permit={record.effect} key={record.id}>
              <details>
                <summary><Icon as={FileCheck2} size={15} /> {record.name} {record.effect === 'grant' ? 'admitted to ' + rooms[record.room] : 'refused'}</summary>
                <p>{record.reason}</p>
              </details>
            </li>
          ))}</ul>
        </div>
      )}
      <Readout>{state.message}</Readout>
    </section>
  );
}

export default function FinePrint() {
  return <Mission cases={dockets} reset={startDocket} transition={runDocket} Board={DocketBoard} />;
}
