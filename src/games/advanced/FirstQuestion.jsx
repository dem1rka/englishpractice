import { useState } from 'react';
import { AudioLines, CheckCircle2, DoorClosed, Film, Mic2, UserRound } from 'lucide-react';
import { Icon } from '../../Shell.jsx';
import { Control, Mission, Readout } from '../port/Mission.jsx';
import { crews, inquiries, runInquiry, startInquiry, statements } from './inquiry.js';
import './first-question.css';

function Stage({ fixture, state }) {
  const last = state.log.at(-1);
  const panels = [
    {
      id: 'actor', name: fixture.person, icon: UserRound, done: state.witness,
      missing: !state.witness && (state.witnessLost || state.turn >= fixture.witnessUntil),
      detail: state.witness ? (state.witness === 'sealed' ? 'Sealed statement' : 'Named witness')
        : state.witnessLost || state.turn >= fixture.witnessUntil ? 'Witness departed'
        : (fixture.confidential ? 'Private only' : 'Accepts public or private') + ' through call ' + fixture.witnessUntil,
    },
    {
      id: 'method', name: 'Recording', icon: Film, done: state.copied,
      missing: !state.copied && state.turn >= state.eraseAt,
      detail: state.copied ? 'Copy on file' : state.turn >= state.eraseAt ? 'Reset erased recording' : 'Reset after call ' + state.eraseAt,
    },
    {
      id: 'place', name: 'Venue', icon: DoorClosed, done: state.secured,
      missing: !state.secured && state.turn >= fixture.closesAt,
      detail: state.secured ? 'Secured on record' : 'Public seal due by call ' + fixture.closesAt,
    },
  ];
  return (
    <div className="inquiry-stage" aria-label="Evidence stage">
      <div className="inquiry-sill">
        <span><Icon as={Mic2} size={17} /> Hearing room</span>
        <strong>{state.turn} of {fixture.closesAt} calls used</strong>
      </div>
      <div className="inquiry-screens">
        {panels.map(panel => (
          <div key={panel.id} className="inquiry-screen" data-current={last?.focus === panel.id}
            data-filed={Boolean(panel.done)} data-missing={panel.missing}>
            <span className="inquiry-object" key={panel.id + (last?.focus === panel.id ? state.turn : 0)}>
              <Icon as={panel.icon} size={34} />
              {panel.done && <Icon className="inquiry-receipt" as={CheckCircle2} size={18} />}
            </span>
            <strong>{panel.name}</strong>
            <span>{panel.detail}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function InterviewDesk({ state, fixture, act }) {
  const [crew, setCrew] = useState('host');
  const [focus, setFocus] = useState('');
  const [alternate, setAlternate] = useState(false);
  const phrases = statements(fixture, alternate);
  const current = phrases.find(phrase => phrase.id === focus);
  const send = audience => {
    act({ type: 'send', crew, focus, audience, alternate });
    setFocus('');
  };
  return (
    <section className="inquiry-desk" aria-label="First Question inquiry desk">
      <Stage fixture={fixture} state={state} />
      <Readout>{state.message}</Readout>
      <div className="inquiry-routing">
        <div>
          <h3>Address</h3>
          <div className="port-actions">
            {Object.entries(crews).map(([id, name]) => (
              <Control key={id} pressed={crew === id} onClick={() => setCrew(id)}>{name}</Control>
            ))}
          </div>
          <p>{crew === 'host' ? 'Interviews witnesses and contacts the caretaker.' : 'Preserves recordings and verifies the venue.'}</p>
        </div>
        <Control pressed={alternate} onClick={() => setAlternate(value => !value)}>Alternative wording</Control>
      </div>
      <div role="radiogroup" className="inquiry-phrases" aria-label="Choose a sentence">
        {phrases.map(phrase => (
          <label className="inquiry-phrase" key={phrase.id}>
            <input type="radio" name="inquiry-focus" value={phrase.id} checked={focus === phrase.id}
              onChange={() => setFocus(phrase.id)} />
            <span>{phrase.text}</span>
          </label>
        ))}
      </div>
      <div className="inquiry-broadcast">
        <div className="port-actions">
          <button type="button" className="button button-primary" disabled={!current} onClick={() => send('private')}>Send privately</button>
          <Control disabled={!current} onClick={() => send('public')}><span><Icon as={AudioLines} size={16} /> Put on record</span></Control>
        </div>
        <p>Only a public call can seal the venue. Confidential witnesses leave if you go public before hearing them.</p>
      </div>
      {state.log.length > 0 && (
        <details className="round-help inquiry-log">
          <summary>Call record</summary>
          <ol>{state.log.map(entry => (
            <li key={entry.turn}>
              <strong>{crews[entry.crew]}, {entry.audience === 'public' ? 'on the record' : 'private'}</strong>
              <blockquote>{entry.text}</blockquote>
              <p>{entry.message}</p>
            </li>
          ))}</ol>
        </details>
      )}
    </section>
  );
}

export default function FirstQuestion() {
  return <Mission cases={inquiries} reset={startInquiry} transition={runInquiry} Board={InterviewDesk} />;
}
