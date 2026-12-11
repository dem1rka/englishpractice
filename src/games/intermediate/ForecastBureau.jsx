import { BatteryCharging, CloudRain, Waves } from 'lucide-react';
import { Icon } from '../../Shell.jsx';
import { Control, Mission, Readout } from '../port/Mission.jsx';
import { basinCapacity, orders, runStorm, startStorm, storms } from './floodworks.js';
import './forecast-bureau.css';

function Floodworks({ state, fixture }) {
  const event = state.history.at(-1);
  const gaugeHeight = 26;
  const apronLevel = Math.min(4, state.yard);
  const basinLevel = state.basin;
  const apronLimitY = 175 - fixture.yardLimit * gaugeHeight;
  const highWater = state.yard > fixture.yardLimit;
  return (
    <div className="floodworks">
      <div className="floodworks-readings">
        <span><strong>Apron {state.yard}</strong> / {fixture.yardLimit} safe</span>
        <span><strong>Basin {state.basin}</strong> / {basinCapacity} full</span>
        <span><Icon as={BatteryCharging} size={17} /> Pump {state.charge ? 'charged' : 'spent'}</span>
      </div>
      <div className="floodworks-plant" data-operation={event?.fired} data-flooded={highWater}>
        <svg viewBox="0 0 640 200" preserveAspectRatio="none" role="img" aria-label="Water-level diagram of the apron, reserve basin, and estuary">
          <path className="floodworks-earth" d="M0 83h56v92h182V85h61v90h169V79h50v68h122v53H0Z" />
          <path className="floodworks-walls" d="M56 83v92h182V85h61v90h169V79h50v68h122" />
          <rect className="floodworks-water apron-water" x="58" y={175 - apronLevel * gaugeHeight} width="177" height={apronLevel * gaugeHeight} />
          <rect className="floodworks-water basin-water" x="301" y={175 - basinLevel * gaugeHeight} width="164" height={basinLevel * gaugeHeight} />
          <rect className="floodworks-water sea-water" x="520" y="107" width="120" height="40" />
          <path className="floodworks-limit" d={'M57 ' + apronLimitY + 'H238'} />
          <path className="floodworks-pipe divert-pipe" d="M141 150v-89h241v89" />
          <path className="floodworks-pipe pump-pipe" d="M101 158V35h471v76" />
          <path className="floodworks-pipe release-pipe" d="M418 158v-74h128v31" />
          <circle className="floodworks-valve" cx="267" cy="61" r="8"/>
          <circle className="floodworks-valve" cx="493" cy="84" r="8"/>
        </svg>
        <div className="floodworks-labels"><span>Loading apron</span><span>Reserve basin</span><span>Estuary</span></div>
      </div>
      <ol className="floodworks-forecast" aria-label="Rainfall and outlet forecast">
        {fixture.forecast.map(({ rain, outlet }, index) => (
          <li key={index} aria-current={!state.outcome && index === state.tick ? 'step' : undefined} data-past={index < state.tick}>
            <strong>Beat {index + 1}</strong>
            <span><Icon as={CloudRain} size={15} /> {rain ? '+' + rain : 'Dry'}</span>
            <span><Icon as={Waves} size={15} /> {outlet ? 'Open' : 'Shut'}</span>
          </li>
        ))}
      </ol>
      <p className="floodworks-key">Each beat shows incoming rain and outlet access. The apron must finish at {fixture.finishYard} or less with at least {fixture.reserve} in reserve.</p>
    </div>
  );
}

function PolicyBoard({ state, fixture, act }) {
  const event = state.history.at(-1);
  return (
    <section className="floodworks-board" aria-label="Forecast Bureau controls">
      <Floodworks state={state} fixture={fixture} />
      <Readout>{state.message}</Readout>
      <div className="floodworks-toolbar">
        <button className="button button-primary" type="button" onClick={() => act({ type: 'tick' })}>Advance forecast</button>
        <Control disabled={state.editing || !state.edits} onClick={() => act({ type: 'revise' })}>
          Revise orders<small>{state.edits} live revision left</small>
        </Control>
      </div>
      <div className="floodworks-rules">
        <h3>Standing orders</h3>
        <p>Rain arrives first. The crew uses the first feasible order, once per beat.</p>
        <ol>
          {state.priority.map((id, index) => {
            const order = orders[id];
            const selected = order.clauses.find(([value]) => value === state.rules[id]);
            return (
              <li key={id} data-fired={event?.fired === id}>
                <label>
                  <span>{index + 1}. {order.name}</span>
                  <select aria-label={order.name + ' order'} aria-describedby={selected ? 'forecast-order-' + id : undefined}
                    disabled={!state.editing} value={state.rules[id]}
                    onChange={event => act({ type: 'set', id, value: event.target.value })}>
                    <option value="off">Off duty</option>
                    {order.clauses.map(([value, , label]) => <option key={value} value={value}>{label}</option>)}
                  </select>
                </label>
                <Control aria-label={'Move ' + order.name + ' earlier'} disabled={!index || !state.editing}
                  onClick={() => act({ type: 'earlier', id })}>Earlier</Control>
                {selected && <p id={'forecast-order-' + id}>{selected[1]}</p>}
              </li>
            );
          })}
        </ol>
      </div>
      {event && (
        <details className="round-help floodworks-log">
          <summary>Checkpoint log</summary>
          <ol>
            {state.history.map(entry => (
              <li key={entry.tick}>
                <strong>Beat {entry.tick} left {entry.yard} on the apron and {entry.basin} in reserve.</strong>
                <ul>{entry.readings.length ? entry.readings.map(reading => <li key={reading}>{reading}</li>) : <li>All orders were off.</li>}</ul>
              </li>
            ))}
          </ol>
        </details>
      )}
    </section>
  );
}

export default function ForecastBureau() {
  return <Mission cases={storms} reset={startStorm} transition={runStorm} Board={PolicyBoard} />;
}
