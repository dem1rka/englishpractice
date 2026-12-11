import { useState } from 'react';
import { ArrowRight, CircleDot, Crosshair, MessagesSquare, Trash2 } from 'lucide-react';
import { Icon } from '../Shell.jsx';
import { Action, Evidence, Option, numbered, shuffle } from './controls.jsx';

function Meter({ label, value, goal }) {
  return (
    <div className="conversation-meter">
      <label><span>{label}</span><meter value={Math.max(0, value)} min="0" max="6" low={goal - 1} high={goal} optimum="6" /></label>
      <strong>{Math.max(0, value)} / {goal} needed</strong>
    </div>
  );
}

export function ConversationBoard({ round, onCheck }) {
  const [turn, setTurn] = useState(0);
  const [reply, setReply] = useState(null);
  const [trust, setTrust] = useState(1);
  const [agreement, setAgreement] = useState(0);
  const [turns] = useState(() => round.turns.map(([question, answers]) => [question, shuffle(answers)]));
  const [question, answers] = turns[turn];
  const lastTurn = turn === turns.length - 1;

  function answer(choice) {
    setReply(choice);
    setTrust((current) => Math.max(0, current + choice[2]));
    setAgreement((current) => Math.max(0, current + choice[3]));
  }

  return (
    <div className="puzzle-stack">
      <div className="conversation-meters">
        <Meter label="Cooperation" value={trust} goal={3} />
        <Meter label="Agreement" value={agreement} goal={3} />
      </div>
      <div className="dialogue">
        <div className="dialogue-label"><Icon as={MessagesSquare} size={20} /> {round.speaker}
          <span>Turn {turn + 1} of {turns.length}</span></div>
        <p>{question}</p>
        {reply && <div className="dialogue-reaction" role="status"><p>{reply[0]}</p><p>{reply[1]}</p></div>}
      </div>
      {!reply && <div className="choice-list" role="group" aria-label="Your possible replies">
        {answers.map((choice) => <Option key={choice[0]} onClick={() => answer(choice)}>{choice[0]}<Icon as={ArrowRight} size={16} /></Option>)}
      </div>}
      {reply && <div className="board-actions">
        <Action onClick={() => {
          if (lastTurn) {
            onCheck(trust >= 3 && agreement >= 3, 'You need three points in both meters. Aim for a specific, workable offer that keeps the other person engaged.');
          } else {
            setReply(null);
            setTurn(turn + 1);
          }
        }}>{lastTurn ? 'End conversation' : 'Continue conversation'}</Action>
      </div>}
    </div>
  );
}

export function HabitBoard({ round, onCheck }) {
  const [settings, setSettings] = useState({});
  const enabled = round.switches.every((_, index) => settings[index] !== undefined);
  return (
    <div className="puzzle-stack">
      {round.switches.map(([label, options], index) => (
        <div className="habit-switch" key={label}>
          <p className="board-label">{label}</p>
          <div className="choice-list choice-tiles" role="group" aria-label={label}>
            {options.map(([option], selection) => (
              <Option key={option} selected={settings[index] === selection}
                onClick={() => setSettings({ ...settings, [index]: selection })}>{option}</Option>
            ))}
          </div>
          {settings[index] !== undefined && <p className="switch-effect"><Icon as={CircleDot} size={17} /> {options[settings[index]][1]}</p>}
        </div>
      ))}
      <div className="board-actions">
        <Action disabled={!enabled} onClick={() => onCheck(round.switches.every(([, , answer], index) => answer === settings[index]),
          'The resulting events don’t match the brief. Inspect the effect of each lever.')}>Run simulation</Action>
      </div>
    </div>
  );
}

const verdicts = ['must have', 'might have', 'can’t have'];

export function VerdictBoard({ round, onCheck }) {
  const [marks, setMarks] = useState({});
  const enabled = round.claims.every((_, index) => marks[index] !== undefined);
  return (
    <div className="puzzle-stack">
      <Evidence items={round.evidence} />
      <div className="verdict-sheet">
        {round.claims.map(([claim], index) => {
          const [start, end] = claim.split('…');
          return (
            <label key={claim} className="verdict-line">
              <span>{start.trim()}</span>
              <select value={marks[index] ?? ''} onChange={(event) => {
                const value = event.target.value;
                setMarks((current) => ({ ...current, [index]: value === '' ? undefined : Number(value) }));
              }} aria-label={claim}>
                <option value="">Choose a verdict</option>
                {verdicts.map((verdict, value) => <option value={value} key={verdict}>{verdict}</option>)}
              </select>
              <span>{end.trim()}</span>
            </label>
          );
        })}
      </div>
      <div className="board-actions">
        <Action disabled={!enabled} onClick={() => {
          const correct = round.claims.filter(([, answer], index) => marks[index] === answer).length;
          onCheck(correct === round.claims.length, correct + ' of ' + round.claims.length + ' verdicts fit the evidence.');
        }}>Deliver verdict</Action>
      </div>
    </div>
  );
}

export function OrbitBoard({ round, onCheck }) {
  const [pool] = useState(() => shuffle(numbered(round.cards)));
  const [selected, setSelected] = useState(null);
  const [assigned, setAssigned] = useState({});

  function dock(bucket) {
    if (selected === null) return;
    setAssigned({ ...assigned, [selected]: bucket });
    setSelected(null);
  }

  function retrieve(index) {
    const next = { ...assigned };
    delete next[index];
    setAssigned(next);
    setSelected(index);
  }

  return (
    <div className="puzzle-stack">
      <div className="choice-list" role="group" aria-label="Undocked reports">
        {pool.filter(({ index }) => assigned[index] === undefined).map(({ value: [statement], index }) => (
          <Option key={statement} selected={selected === index} onClick={() => setSelected(index)}>{statement}</Option>
        ))}
        {Object.keys(assigned).length === round.cards.length && <p className="board-label">All reports are docked.</p>}
      </div>
      <div className="orbit-grid">
        {round.buckets.map((bucket, slot) => (
          <div className="orbit-column" key={bucket}>
            <button className="button button-quiet" type="button" disabled={selected === null} onClick={() => dock(slot)}>
              <Icon as={Crosshair} size={17} /> {bucket}
            </button>
            {pool.filter(({ index }) => assigned[index] === slot).map(({ value: [statement], index }) => (
              <Option key={statement} label={'Undock ' + statement} onClick={() => retrieve(index)}>
                {statement}<Icon as={Trash2} size={15} />
              </Option>
            ))}
          </div>
        ))}
      </div>
      <div className="board-actions">
        <Action disabled={Object.keys(assigned).length !== round.cards.length} onClick={() => onCheck(
          round.cards.every(([, slot], index) => assigned[index] === slot),
          'At least one report is in the wrong orbit. Recheck what was still happening at the reference time.',
        )}>Verify timeline</Action>
      </div>
    </div>
  );
}
