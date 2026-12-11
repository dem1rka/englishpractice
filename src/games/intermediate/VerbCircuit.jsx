import { useState } from 'react';
import { CirclePause, TimerReset, Wrench } from 'lucide-react';
import { Icon } from '../../Shell.jsx';
import { Control, Mission, Readout } from '../port/Mission.jsx';
import { canCommand, commands, runSchedule, schedules, startSchedule } from './workorders.js';
import './quality-intermediate.css';

const status = { queued:'Queued', running:'On a bench', held:'On hold', cancelled:'Cancelled', finished:'Finished' };

function Workshop({ fixture, state, act }) {
  const [selected, setSelected] = useState(0);
  const running = state.jobs.map((job, index) => ({ ...job, index })).filter(job => job.phase === 'running');
  return (
    <div className="workshop-board">
      <div className="workshop-machine" aria-label="Live workshop benches">
        <div className="workshop-clock"><Icon as={TimerReset} size={17} /> <strong>Beat {state.beat}</strong></div>
        <div className="workshop-benches">
          {[0,1].map(bench => {
            const job = running[bench];
            const order = job && fixture.jobs[job.index];
            return (
              <div className="workshop-bench" key={bench}>
                <span>Bench {bench + 1}</span>
                {job ? <><strong key={order.name + job.done}><Icon as={Wrench} size={17} /> {order.name}</strong>
                  <progress value={job.done} max={order.effort} aria-label={order.name + ' work complete'} /></> : <strong>Free</strong>}
              </div>
            );
          })}
        </div>
      </div>
      <Readout>{state.message}</Readout>
      <div className="workshop-orders" aria-label="Service orders">
        {fixture.jobs.map((order, index) => (
          <Control key={order.name} pressed={selected === index} onClick={() => setSelected(index)}>
            {order.name}
            <small>{status[state.jobs[index].phase]}, {state.jobs[index].done} of {order.effort}, due {order.due}{order.recalled ? ', recalled' : ''}</small>
          </Control>
        ))}
      </div>
      <div className="workshop-command">
        {Object.entries(commands).map(([type, [name, detail]]) => (
          <div key={type}>
            <Control disabled={!canCommand(state, selected, type)} onClick={() => act({ type, index: selected })}>{name}</Control>
            <p>{detail}</p>
          </div>
        ))}
      </div>
      <button type="button" className="button button-primary" onClick={() => act({ type: 'wait' })}><Icon as={CirclePause} size={17} /> Advance a beat</button>
    </div>
  );
}

export default function VerbCircuit() {
  return <Mission cases={schedules} reset={startSchedule} transition={runSchedule} Board={Workshop} />;
}
