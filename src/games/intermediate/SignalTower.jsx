import { useEffect, useRef, useState } from 'react';
import { AudioLines, RadioTower, ShipWheel } from 'lucide-react';
import { Icon, asset } from '../../Shell.jsx';
import { Control, Mission, Readout } from '../port/Mission.jsx';
import { advanceWatch, landings, routes, startWatch, watches } from './relay.js';
import './signal-tower.css';

const launch = [[63, 99], [63, 211]];
const terminal = { north: [505, 83], south: [505, 226] };

function track(index, channel, dock) {
  if (channel === 'cut') return [launch[index], [280, 155], terminal[dock]];
  const y = index === 0 ? 31 : 280;
  return [launch[index], [150, y], [315, y], [416, terminal[dock][1]], terminal[dock]];
}

const line = points => points.map(point => point.join(',')).join(' ');

function HarbourChart({ state, fixture, index, chooseDock, selectBoat }) {
  const editable = ['waiting', 'staged'].includes(state.boats[index].phase);
  return (
    <div className="relay-chart" aria-label="Harbour signal chart">
      <svg viewBox="0 0 560 310" preserveAspectRatio="none" aria-hidden="true">
        <path className="relay-shoal" d="M182 16 445 16 425 83 390 101 325 109 250 93 193 62Z M169 294 452 294 390 242 332 205 253 212 219 243Z" />
        {['north','south'].flatMap(dock => [0,1].map(origin =>
          <polyline key={dock + origin} className="relay-waterway" points={line(track(origin, 'cut', dock))} />
        ))}
        <path className="relay-channel" d="M239 155h82" data-closed={fixture.closed.includes(state.bell + 1)} />
        {state.boats.map((boat, id) => {
          if (!boat.dock || !boat.route) return null;
          return <polyline key={boat.boat} className="relay-bearing" data-boat={id} data-staged={boat.phase !== 'waiting'} points={line(track(id, boat.route, boat.dock))} />;
        })}
      </svg>
      <span className="relay-chart-name"><Icon as={RadioTower} size={17} /> West Harbour</span>
      <span className="relay-narrows">Narrows</span>
      <span className="relay-outer">Outer channel</span>
      {Object.entries(landings).map(([id, label]) => (
        <Control key={id} className={'relay-landing relay-' + id} disabled={!editable}
          pressed={state.boats[index].dock === id} onClick={() => chooseDock(id)}>{label}</Control>
      ))}
      {state.boats.map((boat, id) => {
        const [x,y] = boat.progress ? track(id, boat.route, boat.dock)[boat.progress] : launch[id];
        return (
          <button type="button" key={boat.boat} className="relay-boat" data-boat={id} data-arrived={boat.phase === 'arrived'}
            style={{ '--boat-x': x / 5.6 + '%', '--boat-y': y / 3.1 + '%' }}
            aria-label={'Select ' + boat.boat} aria-pressed={id === index} onClick={() => selectBoat(id)}>
            <span key={boat.progress} className="relay-boat-mark"><Icon as={ShipWheel} size={19} />{boat.boat}</span>
          </button>
        );
      })}
    </div>
  );
}

function DispatchBoard({ state, fixture, act }) {
  const [index, setIndex] = useState(0);
  const [transcript, setTranscript] = useState(false);
  const audio = useRef(null);
  const call = fixture.calls[index];
  const boat = state.boats[index];
  const editable = ['waiting','staged'].includes(boat.phase);
  const file = 'mission/relay/' + fixture.id + '-' + call.boat.toLowerCase() + '.wav';

  useEffect(() => {
    const player = audio.current;
    return () => player.pause();
  }, []);
  useEffect(() => {
    if (state.outcome) audio.current.pause();
  }, [state.outcome]);

  function selectBoat(id) {
    if (id !== index) audio.current.pause();
    setIndex(id);
  }

  return (
    <section className="relay-board" aria-label="Signal Tower dispatch">
      <div className="relay-status">
        <strong>Bell {state.bell} of {fixture.limit}</strong>
        <span>{fixture.closed.length ? 'Narrows closed on bells ' + fixture.closed.join(' and ') : 'Narrows open all watch'}</span>
      </div>
      <HarbourChart state={state} fixture={fixture} index={index} selectBoat={selectBoat}
        chooseDock={value => act({ type: 'dock', index, value })} />
      <div className="relay-console">
        <div className="relay-call">
          <strong>{call.caller} called from {landings[call.station ?? call.dock]}</strong>
          <div className="port-actions">
            <Control onClick={() => { audio.current.currentTime = 0; void audio.current.play().catch(() => setTranscript(true)); }}>
              <Icon as={AudioLines} size={17} /> Play call
            </Control>
            <Control pressed={transcript} onClick={() => setTranscript(value => !value)}>Transcript</Control>
          </div>
          <audio ref={audio} preload="none" src={asset(file)} onError={() => setTranscript(true)} />
          {transcript && <blockquote>{call.text}</blockquote>}
        </div>
        <div className="relay-log">
          <strong>{boat.boat} {boat.phase === 'waiting' ? 'at mooring' : boat.phase === 'staged' ? 'ready to leave' : boat.phase === 'sailing' ? 'under way' : 'at the landing'}</strong>
          <div className="port-actions">
            {Object.entries(routes).map(([value, route]) => (
              <Control key={value} pressed={boat.route === value} disabled={!editable} onClick={() => act({ type: 'route', index, value })}>
                {route.title}<small>{route.duration} bells</small>
              </Control>
            ))}
          </div>
          <p>{boat.dock && boat.route
            ? (boat.phase === 'waiting' ? 'Tell ' : 'We told ') + boat.boat + ' to head to ' + landings[boat.dock] + ' through the ' + routes[boat.route].title.toLowerCase() + '.'
            : 'Choose a landing on the chart and a channel for ' + boat.boat + '.'}</p>
          <Control disabled={!editable || !boat.dock || !boat.route} onClick={() => act({ type: 'signal', index })}>
            {boat.phase === 'staged' ? 'Hold ' + boat.boat : 'Signal ' + boat.boat}
          </Control>
        </div>
      </div>
      <Readout>{state.message}</Readout>
      <button type="button" className="button button-primary" onClick={() => act({ type: 'bell' })}>Ring next bell</button>
    </section>
  );
}

export default function SignalTower() {
  return <Mission cases={watches} reset={startWatch} transition={advanceWatch} Board={DispatchBoard} />;
}
