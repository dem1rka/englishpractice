
import { useEffect, useReducer, useRef, useState } from 'react';
import { CheckCircle2, CircleAlert, Lightbulb, RotateCcw, Volume2, VolumeX } from 'lucide-react';
import { Icon } from '../../Shell.jsx';
import './mission.css';

let audio;
export function soundCue(kind = 'move') {
  try {
    audio ??= new AudioContext();
    if (audio.state === 'suspended') void audio.resume().catch(() => {});
    const oscillator = audio.createOscillator();
    const gain = audio.createGain();
    const now = audio.currentTime;
    oscillator.type = 'sine';
    oscillator.frequency.setValueAtTime(kind === 'success' ? 420 : kind === 'fail' ? 215 : 340, now);
    oscillator.frequency.exponentialRampToValueAtTime(kind === 'success' ? 680 : kind === 'fail' ? 126 : 280, now + .17);
    gain.gain.setValueAtTime(.055, now);
    gain.gain.exponentialRampToValueAtTime(.001, now + .18);
    oscillator.connect(gain).connect(audio.destination);
    oscillator.start(now);
    oscillator.stop(now + .19);
  } catch { /* The same events are described on screen. */ }
}

export function Mission({ cases, reset, restore, transition, Board }) {
  const [index, setIndex] = useState(0);
  const [attempt, setAttempt] = useState(0);
  const [muted, setMuted] = useState(false);
  const [results, setResults] = useState([]);
  const [complete, setComplete] = useState(false);
  const [savedSetup, setSavedSetup] = useState(null);

  const fixture = cases[index];
  const best = results.filter(outcome => outcome.success).length;
  if (complete) {
    return (
      <section className="port-mission game-summary">
        <h2 tabIndex={-1} ref={focusHeading}>Shift complete</h2>
        <p>{best} of {cases.length} assignments completed.</p>
        <ol className="port-list">{cases.map((item, i) => <li key={item.title}>{item.title} · {results[i]?.title ?? 'Unfinished'}</li>)}</ol>
        <button className="button button-primary" type="button" onClick={() => { setIndex(0); setAttempt(attempt + 1); setResults([]); setComplete(false); }}>Replay the shift</button>
      </section>
    );
  }

  return (
    <div className="port-mission">
      <div className="port-toolbar">
        <span className="port-watch">Assignment {index + 1} of {cases.length}</span>
        <div className="board-actions">
          <button className="button button-quiet" type="button" aria-label="Restart" title="Restart assignment" onClick={() => { setSavedSetup(null); setAttempt(attempt + 1); }}><Icon as={RotateCcw} size={16} /><span className="utility-label">Restart</span></button>
          <button className="button button-quiet" type="button" aria-label="Sound effects" aria-pressed={!muted} onClick={() => setMuted(!muted)}><Icon as={muted ? VolumeX : Volume2} size={17} /><span className="utility-label">{muted ? 'Sound off' : 'Sound on'}</span></button>
        </div>
      </div>
      <Assignment key={index + ':' + attempt} {...{ reset, savedSetup, transition, Board, fixture, muted }} next={outcome => {
        setSavedSetup(null);
        setResults([...results.slice(0, index), outcome]);
        if (index === cases.length - 1) setComplete(true);
        else setIndex(index + 1);
      }} last={index === cases.length - 1} retry={state => { setSavedSetup(restore?.(state) ?? null); setAttempt(attempt + 1); }} />
    </div>
  );
}

function focusHeading(node) {
  node?.focus({ preventScroll: true });
}

function Assignment({ reset, savedSetup, transition, Board, fixture, muted, next, last, retry }) {
  const [state, dispatch] = useReducer((current, action) => transition(fixture, current, action), fixture, value => savedSetup ?? reset(value));
  const terminal = useRef(null);
  const { outcome } = state;
  useEffect(() => {
    if (outcome) terminal.current?.focus();
  }, [outcome]);

  function act(action) {
    const upcoming = transition(fixture, state, action);
    if (upcoming === state) return;
    if (!muted && (upcoming.outcome || upcoming.cue !== state.cue || upcoming.message !== state.message)) {
      soundCue(upcoming.outcome ? upcoming.outcome.success ? 'success' : 'fail' : 'move');
    }
    dispatch(action);
  }

  return (
    <>
      <div className="round-heading port-heading">
        <h2 tabIndex={-1} ref={focusHeading}>{fixture.title}</h2>
        <p>{fixture.brief}</p>
      </div>
      <fieldset className="play-board" disabled={Boolean(outcome)}>
        <legend className="visually-hidden">{fixture.title} controls</legend>
        <Board {...{ state, act, fixture, muted }} />
      </fieldset>
      {outcome ? (
        <section className={'round-feedback port-outcome' + (outcome.success ? '' : ' review-error')} data-outcome={outcome.success ? 'success' : 'failure'} tabIndex={-1} ref={terminal}>
          <div className="feedback-copy">
            <Icon as={outcome.success ? CheckCircle2 : CircleAlert} size={23} />
            <div><h3>{outcome.title}</h3><p>{outcome.text}</p>{outcome.lesson && <p>{outcome.lesson}</p>}</div>
          </div>
          <div className="board-actions">
            <button type="button" className="button button-primary" onClick={() => next(outcome)}>{last ? 'Close the shift' : 'Next assignment'}</button>
            <button type="button" className="button button-quiet" onClick={() => retry(state)}>Replay assignment</button>
          </div>
        </section>
      ) : (
        <details className="round-help">
          <summary><Icon as={Lightbulb} size={16} /> Need help?</summary>
          <p>{fixture.hint}</p>
        </details>
      )}
    </>
  );
}

export function Control({ children, onClick, pressed, disabled, className = '', ...props }) {
  return <button type="button" className={'port-control ' + className} aria-pressed={pressed} disabled={disabled} onClick={onClick} {...props}>{children}</button>;
}

export function Readout({ children }) {
  return <p className="port-readout" role="status">{children}</p>;
}
