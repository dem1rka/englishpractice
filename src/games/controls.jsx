import { useRef, useState } from 'react';
import { AudioLines, Check, ChevronRight, CircleAlert, Volume2 } from 'lucide-react';
import { Icon, asset } from '../Shell.jsx';

export function shuffle(values) {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const swap = Math.floor(Math.random() * (index + 1));
    [result[index], result[swap]] = [result[swap], result[index]];
  }
  return result;
}

export function numbered(values) {
  return values.map((value, index) => ({ value, index }));
}

export function equalOrder(left, right) {
  return left.length === right.length && left.every((value, index) => value === right[index]);
}

export function Action({ children, onClick, disabled }) {
  return (
    <button className="button button-primary" type="button" disabled={disabled} onClick={onClick}>
      {children}<Icon as={ChevronRight} size={16} />
    </button>
  );
}

export function Option({ children, selected, onClick, className = '', disabled, label }) {
  return (
    <button className={'option ' + className} type="button" aria-label={label} aria-pressed={selected}
      onClick={onClick} disabled={disabled}>
      {children}
    </button>
  );
}

export function Evidence({ items }) {
  if (!items?.length) return null;

  return (
    <dl className="evidence-list">
      {items.map(([label, value]) => (
        <div key={label}><dt>{label}</dt><dd>{value}</dd></div>
      ))}
    </dl>
  );
}

export function AudioCall({ round, onAssist }) {
  const recording = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [error, setError] = useState(false);

  async function play() {
    const audio = recording.current;
    try {
      audio.currentTime = 0;
      await audio.play();
      setError(false);
    } catch {
      setError(true);
    }
  }

  return (
    <div className="audio-call">
      <div className="audio-main">
        <Icon as={AudioLines} size={30} />
        <button type="button" className="button button-quiet" onClick={play}>
          <Icon as={Volume2} size={17} /> {playing ? 'Replay recording' : 'Play recording'}
        </button>
        <audio ref={recording} src={asset('audio/' + round.audio + '.wav')} preload="none"
          onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onEnded={() => setPlaying(false)}
          onError={() => setError(true)} />
      </div>
      {error && <p className="inline-error" role="status"><Icon as={CircleAlert} size={16} /> The audio did not load. You can use the transcript below.</p>}
      <details onToggle={(event) => { if (event.currentTarget.open) onAssist(); }}>
        <summary>Read transcript</summary>
        <p>{round.transcript}</p>
      </details>
    </div>
  );
}

export function ChoiceBoard({ round, onCheck, onAssist, variant }) {
  const [selected, setSelected] = useState(null);
  const [options] = useState(() => shuffle(numbered(round.choices)));
  const audio = variant === 'audio';
  const stage = variant === 'stage';
  let action = 'Submit finding';
  if (audio) action = 'Dispatch crate';
  if (stage) action = 'Play the line';

  return (
    <div className="puzzle-stack">
      {audio && <AudioCall round={round} onAssist={onAssist} />}
      {stage && <div className="stage-cue"><span>{round.cue}</span><strong>{selected === null ? 'Waiting for your cue' : round.choices[selected]}</strong></div>}
      <Evidence items={round.evidence} />
      <div role="group" aria-label="Available choices" className={audio ? 'choice-list choice-tiles' : 'choice-list'}>
        {options.map(({ value, index }) => (
          <Option key={value} selected={selected === index} onClick={() => setSelected(index)}>
            {value}
            {selected === index && <Icon as={Check} size={17} />}
          </Option>
        ))}
      </div>
      <div className="board-actions">
        <Action disabled={selected === null} onClick={() => onCheck(selected === round.answer,
          stage ? 'Read the focus cue and check the position of the emphasis.' : 'Review the clues and try a different choice.')}>{action}</Action>
      </div>
    </div>
  );
}

export function FieldBoard({ round, onCheck, onAssist, variant }) {
  const [values, setValues] = useState({});
  const [choices] = useState(() => round.fields.map(([, options]) => shuffle(numbered(options))));
  const labels = { relay: 'Send report', forecast: 'Run the plan', inference: 'Submit interpretation' };
  const ready = round.fields.every((_, index) => values[index] !== undefined);

  return (
    <div className="puzzle-stack">
      {variant === 'relay' && <AudioCall round={round} onAssist={onAssist} />}
      <Evidence items={round.evidence} />
      <div className="dial-grid">
        {round.fields.map(([label], index) => (
          <label className="dial" key={label}>
            <span>{label}</span>
            <select value={values[index] ?? ''} onChange={(event) => {
              const value = event.target.value;
              setValues((current) => ({ ...current, [index]: value === '' ? undefined : Number(value) }));
            }}>
              <option value="">Choose an option</option>
              {choices[index].map(({ value, index: optionIndex }) => (
                <option key={value} value={optionIndex}>{value}</option>
              ))}
            </select>
          </label>
        ))}
      </div>
      <div className="board-actions">
        <Action disabled={!ready} onClick={() => {
          const correct = round.fields.filter(([, , answer], index) => values[index] === answer).length;
          onCheck(correct === round.fields.length, correct + ' of ' + round.fields.length + ' settings are correct.');
        }}>{labels[variant]}</Action>
      </div>
    </div>
  );
}
