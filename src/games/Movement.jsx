import { useState } from 'react';
import {
  ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Armchair, BedDouble, CircleParking,
  Clock, DoorClosed, Flag, Footprints, Lamp, MapPin, Package, PanelTop, Refrigerator,
  RotateCcw, Search, Sprout, TrainFront, TreePine, Waves,
} from 'lucide-react';
import { Icon } from '../Shell.jsx';
import { Action, Option, equalOrder, numbered, shuffle } from './controls.jsx';

const directions = [
  ['Up', ArrowUp, -5], ['Left', ArrowLeft, -1], ['Down', ArrowDown, 5], ['Right', ArrowRight, 1],
];

function step(position, direction) {
  if (direction === -1 && position % 5 === 0) return -1;
  if (direction === 1 && position % 5 === 4) return -1;
  return position + direction;
}

export function StationBoard({ round, onCheck }) {
  const [route, setRoute] = useState([]);
  const current = route.at(-1) ?? round.start;
  const destination = round.path.at(-1);
  const available = directions.map(([, , offset]) => step(current, offset))
    .filter((cell) => cell >= 0 && cell < 25 && !round.blocks.includes(cell));
  const full = route.length >= round.path.length;
  const move = (cell) => {
    if (available.includes(cell) && !full) setRoute((previous) => [...previous, cell]);
  };

  return (
    <div className="station-board">
      <div className="track-grid" role="group" aria-label="Railway map, five rows and five columns">
        {Array.from({ length: 25 }, (_, cell) => {
          const blocked = round.blocks.includes(cell);
          const visited = route.includes(cell) || cell === round.start;
          let detail = '';
          if (cell === current) detail = ', train';
          else if (cell === destination) detail = ', platform';
          else if (blocked) detail = ', blocked';
          return (
            <button className="track-cell" type="button" key={cell} data-visited={visited}
              data-current={cell === current} data-blocked={blocked}
              aria-label={'Row ' + (Math.floor(cell / 5) + 1) + ', column ' + (cell % 5 + 1) + detail}
              disabled={!available.includes(cell) || full} onClick={() => move(cell)}>
              {cell === current && <Icon as={TrainFront} size={24} />}
              {cell !== current && cell === destination && <Icon as={Flag} size={21} />}
              {blocked && <Icon as={TreePine} size={19} />}
            </button>
          );
        })}
      </div>
      <div className="station-controls">
        <p className="board-label" role="status">{route.length} / {round.path.length} moves</p>
        <div className="direction-pad" role="group" aria-label="Drive the train">
          {directions.map(([label, symbol, offset]) => (
            <button className={'button button-quiet direction direction-' + label.toLowerCase()} type="button"
              key={label} aria-label={'Move ' + label.toLowerCase()}
              disabled={full || !available.includes(step(current, offset))} onClick={() => move(step(current, offset))}>
              <Icon as={symbol} />
            </button>
          ))}
        </div>
        <div className="board-actions">
          <button type="button" className="button button-quiet" disabled={!route.length}
            onClick={() => setRoute((previous) => previous.slice(0, -1))}><Icon as={RotateCcw} size={16} /> Undo</button>
          <Action disabled={!full} onClick={() => onCheck(equalOrder(route, round.path), 'The train took a different route. Check the directions in order.')}>Check route</Action>
        </div>
      </div>
    </div>
  );
}

const roomIcons = {
  Lamp, Plant: Sprout, Desk: PanelTop, Chair: Armchair, Rug: BedDouble, Door: DoorClosed,
  Clock, Shelf: PanelTop, Window: PanelTop, Cupboard: DoorClosed, Table: PanelTop,
  Fridge: Refrigerator, Shed: DoorClosed, Wall: CircleParking, Birdbath: Waves,
  Tree: TreePine, Gate: DoorClosed, Path: Footprints, Bench: Armchair, Box: Package, Sofa: Armchair,
};

export function HouseBoard({ round, onCheck }) {
  const [selected, setSelected] = useState(null);
  return (
    <div className="puzzle-stack">
      <div className="floor-plan" role="group" aria-label="Floor plan, three rows and three columns">
        {round.cells.map((item, index) => (
          <Option key={index} className="floor-cell" label={'Row ' + (Math.floor(index / 3) + 1) + ', column ' + (index % 3 + 1) + ': ' + (item || 'empty space')}
            selected={selected === index} onClick={() => setSelected(index)}>
            <Icon as={item ? roomIcons[item] : MapPin} size={24} /> {item || 'Empty space'}
          </Option>
        ))}
      </div>
      <div className="board-actions">
        <Action disabled={selected === null} onClick={() => onCheck(selected === round.target, 'That square doesn’t match both parts of the clue.')}>Look here</Action>
      </div>
    </div>
  );
}

export function TunnelBoard({ round, onCheck }) {
  const [lane, setLane] = useState(1);
  const [choices] = useState(() => shuffle(numbered(round.choices)));
  return (
    <div className="puzzle-stack">
      <div className="tunnel-lanes" role="group" aria-label="Trolley lanes"
        onKeyDown={(event) => {
          if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
          event.preventDefault();
          const next = Math.min(2, Math.max(0, lane + (event.key === 'ArrowLeft' ? -1 : 1)));
          setLane(next);
          event.currentTarget.querySelectorAll('button')[next]?.focus();
        }}>
        {choices.map(({ value }, index) => (
          <Option key={value} className="tunnel-lane" selected={lane === index} onClick={() => setLane(index)}>
            <span>{value}</span>
            <span className="lane-track" aria-hidden="true">{lane === index && <Icon as={TrainFront} size={28} />}</span>
          </Option>
        ))}
      </div>
      <div className="board-actions">
        <Action onClick={() => onCheck(choices[lane].index === round.answer, 'The trolley stopped at this gate. Read the time marker and the verb around the gap.')}>Ride</Action>
      </div>
    </div>
  );
}

export function WildlifeBoard({ round, onCheck }) {
  const [asked, setAsked] = useState([]);
  const [selected, setSelected] = useState(null);
  const [animals] = useState(() => shuffle(numbered(round.animals)));
  const questions = round.extraQuestion ? [...round.questions, round.extraQuestion[0]] : round.questions;
  const [, answers] = round.animals[round.target];
  const limit = 3;

  function ask(index) {
    setAsked((previous) => [...previous, index]);
  }

  return (
    <div className="puzzle-stack">
      <div className="wildlife-questions">
        <p className="board-label" role="status">{limit - asked.length} questions left</p>
        <div className="choice-list" role="group" aria-label="Questions for the ranger">
          {questions.map((question, index) => {
            const used = asked.includes(index);
            const answer = answers[index] ?? round.extraQuestion?.[1][round.target];
            return (
              <button className="option" type="button" key={question} disabled={used || asked.length >= limit} onClick={() => ask(index)}>
                {question} {used && <strong className="ranger-answer">{answer ? 'Yes' : 'No'}</strong>}
              </button>
            );
          })}
        </div>
      </div>
      <div>
        <p className="board-label">Animals on the watchlist</p>
        <div className="choice-list choice-tiles" role="group" aria-label="Possible animals">
          {animals.map(({ value: [animal], index }) => (
            <Option key={animal} selected={selected === index} onClick={() => setSelected(index)}>{animal}</Option>
          ))}
        </div>
      </div>
      <div className="board-actions">
        <Action disabled={selected === null || !asked.length} onClick={() => onCheck(selected === round.target,
          'That animal doesn’t fit the ranger’s report. Try asking a different question.')}>Identify animal</Action>
      </div>
    </div>
  );
}
