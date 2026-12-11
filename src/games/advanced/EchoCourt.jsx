import { BookOpen, Scale } from 'lucide-react';
import { Icon } from '../../Shell.jsx';
import { Control, Mission, Readout } from '../port/Mission.jsx';
import { hearings, runHearing, stances, startHearing } from './hearing.js';
import './quality-advanced.css';

function HearingDesk({ fixture,state,act }) {
  const opened = state.opened.length;
  return (
    <section className="evidence-desk">
      <div className="evidence-reconstruction">
        <strong><Icon as={Scale} size={18} /> {state.possible.length} reconstructions still possible</strong>
        <ul>
          {fixture.worlds.map(({ text },index) => (
            <li key={text} data-possible={state.possible.includes(index)}>
              <span>{text}</span>
              <small>{state.possible.includes(index) ? 'Possible' : 'Ruled out'}</small>
            </li>
          ))}
        </ul>
      </div>
      <Readout>{state.message}</Readout>
      <div className="evidence-archive">
        <h3><Icon as={BookOpen} size={17} /> Open {fixture.budget - opened} more {fixture.budget - opened === 1 ? 'record' : 'records'}</h3>
        {fixture.records.map((record,index) => {
          const read = state.opened.includes(index);
          return (
            <div key={record.title}>
              <strong>{record.title}</strong>
              <p>{read ? record.finding : record.description}</p>
              {!read && <Control disabled={opened === fixture.budget} onClick={() => act({ type:'open', index })}>Open {record.title.toLowerCase()}</Control>}
            </div>
          );
        })}
      </div>
      <div className="hearing-rulings">
        <h3>Make the ruling</h3>
        {Object.entries(stances).map(([id,stance]) => (
          <div key={id}>
            <p>{fixture.person} {stance.phrase} {fixture.verb}.</p>
            <Control disabled={opened < 2} onClick={() => act({ type:'rule', stance:id })}>{stance.act}</Control>
          </div>
        ))}
      </div>
    </section>
  );
}

export default function EchoCourt() {
  return <Mission cases={hearings} reset={startHearing} transition={runHearing} Board={HearingDesk} />;
}
