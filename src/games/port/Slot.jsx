
import { useEffect } from 'react';
import { ClipboardCheck, Fuel, PackageOpen } from 'lucide-react';
import { Icon } from '../../Shell.jsx';
import { Control, Mission, Readout } from './Mission.jsx';
import { cases, jobs, jobAt, inspectionTime, retrySlot, slotMove, startSlot } from './slot.js';

const icons = { fuel: Fuel, unload: PackageOpen, inspect: ClipboardCheck };

export default function Slot() {
  return <Mission cases={cases} reset={startSlot} restore={retrySlot} transition={slotMove} Board={SlotBoard} />;
}

function SlotBoard({ state, fixture, act }) {
  useEffect(() => {
    if (!state.running) return;
    const timer = setTimeout(() => act({ type: 'step' }), 480);
    return () => clearTimeout(timer);
  }, [act, state.running]);

  return (
    <div className="port-stack">
      <div className="port-scene slot-lane" aria-label="Service lane timeline">
        <h3>Service minutes</h3>
        {[1,2,3,4].map(minute => {
          const id = jobAt(state.bookings,minute);
          return <div className="slot-cell" key={minute} data-current={minute === state.minute}>
            <strong aria-label={'Minute ' + minute}>{minute}</strong>
            {id && <Icon as={icons[id]} size={20} />}
            <span>{id ? jobs[id].name : 'Open'}</span>
            {minute === inspectionTime(fixture,state) && <small>Officer here</small>}
          </div>;
        })}
      </div>
      <Readout>{state.message || 'Select a job, then reserve its starting minute.'}</Readout>
      <div className="port-stack compact">
        <h3>Jobs and status</h3>
        <div className="port-actions">{Object.entries(jobs).map(([id, job]) => (
          <Control key={id} pressed={state.selected === id} disabled={state.running} onClick={() => act({ type: 'select', id })}>
            {job.name}<small>{state.done[id] ?? (state.bookings[id] ? 'Starts at ' + state.bookings[id] : job.duration + ' min')}</small>
          </Control>
        ))}</div>
      </div>
      <div className="port-stack compact">
        <h3>Reserve {jobs[state.selected].name.toLowerCase()}</h3>
        <div className="port-actions">
          {[1,2,3,4].map(minute => <Control key={minute} disabled={state.running} onClick={() => act({ type: 'book', minute })}>Start at {minute}</Control>)}
          <Control disabled={state.running || !state.bookings[state.selected]} onClick={() => act({ type: 'remove', id: state.selected })}>Clear booking</Control>
        </div>
      </div>
      <div className="board-actions">
        <button className="button button-primary" type="button" disabled={state.running} onClick={() => act({ type: 'run' })}>Run timetable</button>
        <Control disabled={state.running || state.called} onClick={() => act({ type: 'call' })}>Call backup<small>Offer: minute {fixture.backup}</small></Control>
      </div>
    </div>
  );
}
