import { useState } from 'react';
import {
  ArrowDown, Check, CircleHelp, Coins, Flashlight, Glasses, Hand, KeyRound, Layers, Link2,
  Minus, NotebookPen, Plus, Shirt, ShoppingBasket, Umbrella, Utensils, Watch, Wine, X,
} from 'lucide-react';
import { Icon } from '../Shell.jsx';
import { Action, Option, equalOrder, numbered, shuffle } from './controls.jsx';

const memoryIcons = {
  scarf: Shirt, umbrella: Umbrella, key: KeyRound, book: NotebookPen, basket: ShoppingBasket,
  blanket: Layers, bottle: Wine, spoon: Utensils, glove: Hand, flashlight: Flashlight, watch: Watch, glasses: Glasses,
};

export function MemoryBoard({ round, onCheck }) {
  const [deck] = useState(() => shuffle(round.pairs.flatMap(([item, definition, icon], pair) => [
    { text: item, pair, kind: 'object', icon }, { text: definition, pair, kind: 'description' },
  ])));
  const [turned, setTurned] = useState([]);
  const [matched, setMatched] = useState([]);
  const [misses, setMisses] = useState(0);

  function turn(index) {
    if (!turned.length) {
      setTurned([index]);
      return;
    }
    const first = deck[turned[0]];
    const second = deck[index];
    if (first.pair === second.pair && first.kind !== second.kind) {
      const nextMatched = [...matched, first.pair];
      setMatched(nextMatched);
      setTurned([]);
      if (nextMatched.length === round.pairs.length) onCheck(true);
    } else {
      setTurned([...turned, index]);
      setMisses(misses + 1);
    }
  }

  return (
    <div className="puzzle-stack">
      <div className="puzzle-counter" role="status">
        <span>{matched.length} / {round.pairs.length} pairs found</span>
        <span>{misses} {misses === 1 ? 'mismatch' : 'mismatches'}</span>
      </div>
      <div className="memory-grid" role="group" aria-label="Lost and found tiles">
        {deck.map((card, index) => {
          const solved = matched.includes(card.pair);
          const open = turned.includes(index) || solved;
          return (
            <button className="option memory-tile" key={index} type="button" data-open={open} data-matched={solved}
              aria-label={open ? card.text + (solved ? ', matched' : '') : 'Face-down tile ' + (index + 1)}
              disabled={open || turned.length === 2} onClick={() => turn(index)}>
              {!open && <Icon as={CircleHelp} size={28} />}
              {open && card.icon && <Icon as={memoryIcons[card.icon]} size={23} />}
              {open && <span>{card.text}</span>}
              {solved && <Icon as={Check} size={16} />}
            </button>
          );
        })}
      </div>
      {turned.length === 2 && <div className="board-actions">
        <p role="status">That pair doesn’t match.</p>
        <button className="button button-quiet" type="button" onClick={() => setTurned([])}>Turn them back</button>
      </div>}
    </div>
  );
}

function CoinsLeft({ budget, spent }) {
  return (
    <p className={'puzzle-counter' + (spent > budget ? ' inline-error' : '')} role="status">
      <Icon as={Coins} size={18} /> {spent} of {budget} coins spent
    </p>
  );
}

export function MarketBoard({ round, onCheck }) {
  const [basket, setBasket] = useState({});
  const spent = round.items.reduce((sum, [, price], index) => sum + (basket[index] || 0) * price, 0);

  function add(index, change) {
    setBasket((current) => ({ ...current, [index]: Math.max(0, (current[index] || 0) + change) }));
  }

  return (
    <div className="puzzle-stack">
      <CoinsLeft budget={round.budget} spent={spent} />
      <ul className="shop-list">
        {round.items.map(([item, price], index) => (
          <li key={item}>
            <div><strong>{item}</strong><small>{price} {price === 1 ? 'coin' : 'coins'} each</small></div>
            <div className="stepper">
              <button type="button" className="button button-quiet" disabled={!basket[index]} aria-label={'Remove ' + item}
                onClick={() => add(index, -1)}><Icon as={Minus} size={16} /></button>
              <output aria-label={'Quantity of ' + item}>{basket[index] || 0}</output>
              <button type="button" className="button button-quiet" disabled={(basket[index] ?? 0) >= 12}
                aria-label={'Add ' + item} onClick={() => add(index, 1)}><Icon as={Plus} size={16} /></button>
            </div>
          </li>
        ))}
      </ul>
      <div className="board-actions">
        <Action disabled={!spent} onClick={() => {
          const correct = spent <= round.budget && round.items.every(([, , quantity], index) => quantity === (basket[index] || 0));
          onCheck(correct, spent > round.budget ? 'The basket is over budget.' : 'Something in the basket is missing, extra or in the wrong quantity.');
        }}>Check out</Action>
      </div>
    </div>
  );
}

export function AuctionBoard({ round, onCheck }) {
  const [lots] = useState(() => shuffle(numbered(round.lots)));
  const [won, setWon] = useState([]);
  const spent = won.reduce((sum, item) => sum + round.lots[item][1], 0);

  return (
    <div className="puzzle-stack">
      <CoinsLeft budget={round.budget} spent={spent} />
      <div className="auction-grid" role="group" aria-label="Auction lots">
        {lots.map(({ value: [phrase, price], index }) => {
          const selected = won.includes(index);
          return (
            <Option className="auction-lot" key={phrase} selected={selected}
              onClick={() => setWon(selected ? won.filter((item) => item !== index) : [...won, index])}
              disabled={!selected && won.length >= round.count}>
              <strong>{phrase}</strong>
              <span><Icon as={Coins} size={15} /> {price} coins {selected && <Icon as={Check} size={17} />}</span>
            </Option>
          );
        })}
      </div>
      <div className="board-actions">
        <p className="board-label" role="status">{won.length} / {round.count} lots selected</p>
        <Action disabled={won.length !== round.count} onClick={() => onCheck(
          spent <= round.budget && won.every((item) => round.lots[item][2]),
          spent > round.budget ? 'The bids exceed your budget.' : 'At least one lot contains a word pairing the editor wouldn’t use.',
        )}>Confirm bids</Action>
      </div>
    </div>
  );
}

export function SequenceBoard({ round, onCheck, variant }) {
  const [queue, setQueue] = useState([]);
  const [actions] = useState(() => shuffle(numbered(round.actions)));
  const relay = variant === 'argument';
  const max = round.order.length;

  return (
    <div className="puzzle-stack">
      <div>
        <p className="board-label">{relay ? 'Available segments' : 'Available actions'}</p>
        <div className={relay ? 'choice-list' : 'choice-list choice-tiles'} role="group" aria-label="Add to the queue">
          {actions.map(({ value, index }) => (
            <Option key={value} disabled={queue.includes(index) || queue.length >= max}
              onClick={() => setQueue((current) => [...current, index])}>
              {value}<Icon as={Plus} size={16} />
            </Option>
          ))}
        </div>
      </div>
      <div className="sequence">
        <p className="board-label"><Icon as={ArrowDown} size={16} /> {relay ? 'Broadcast order' : 'Robot schedule'}</p>
        <ol className="sequence-list">
          {Array.from({ length: max }, (_, position) => (
            <li className="sequence-slot" key={position}>
              <span>{position + 1}</span>
              {queue[position] === undefined ? <span className="slot-placeholder">Empty slot</span> : (
                <button className="option" type="button" aria-label={'Remove ' + round.actions[queue[position]]}
                  onClick={() => setQueue(queue.filter((_, index) => index !== position))}>
                  {round.actions[queue[position]]}<Icon as={X} size={16} />
                </button>
              )}
            </li>
          ))}
        </ol>
      </div>
      <div className="board-actions">
        <Action disabled={queue.length !== max} onClick={() => onCheck(equalOrder(queue, round.order),
          relay ? 'The broadcast loses its thread. Check what each referring phrase points back to.' : 'The schedule conflicts with the notes. Check before, after and any action the robot skips.')}>
          {relay ? 'Transmit argument' : 'Run routine'}
        </Action>
      </div>
    </div>
  );
}

export function CircuitBoard({ round, onCheck }) {
  const [sockets, setSockets] = useState({});
  const [selected, setSelected] = useState(null);
  const [plugs] = useState(() => shuffle(numbered(round.pairs)));

  function connect(index) {
    if (selected === null) return;
    setSockets((current) => {
      const next = { ...current };
      const usedSocket = Object.keys(current).find((key) => current[key] === index);
      if (usedSocket !== undefined) delete next[usedSocket];
      next[selected] = index;
      return next;
    });
    setSelected(null);
  }

  return (
    <div className="puzzle-stack">
      <div className="circuit-grid">
        <div>
          <p className="board-label">Sockets</p>
          <div className="choice-list" role="group" aria-label="Circuit sockets">
            {round.pairs.map(([clue], index) => (
              <Option key={clue} selected={selected === index} onClick={() => setSelected(index)}>
                <span>{clue}{sockets[index] !== undefined && <small><Icon as={Link2} size={14} /> {round.pairs[sockets[index]][1]}</small>}</span>
              </Option>
            ))}
          </div>
        </div>
        <div>
          <p className="board-label">Terminals</p>
          <div className="choice-list" role="group" aria-label="Phrasal verb terminals">
            {plugs.map(({ value: [, phrase], index }) => (
              <Option key={phrase} disabled={selected === null} onClick={() => connect(index)}>
                {phrase}{Object.values(sockets).includes(index) && <Icon as={Link2} size={15} />}
              </Option>
            ))}
          </div>
        </div>
      </div>
      <div className="board-actions">
        <Action disabled={Object.keys(sockets).length !== round.pairs.length} onClick={() => {
          const correct = round.pairs.filter((_, index) => sockets[index] === index).length;
          onCheck(correct === round.pairs.length, correct + ' of ' + round.pairs.length + ' circuits connected.');
        }}>Test circuit</Action>
      </div>
    </div>
  );
}

export function EditBoard({ round, onCheck, variant }) {
  const [marked, setMarked] = useState([]);
  const labels = variant === 'museum';

  return (
    <div className="puzzle-stack">
      <div className="editing-sheet" role="group" aria-label={labels ? 'Exhibit labels' : 'Draft message'}>
        {round.edits.map(([line], index) => {
          const selected = marked.includes(index);
          return (
            <Option key={line} selected={selected} onClick={() => setMarked(selected
              ? marked.filter((item) => item !== index) : [...marked, index])}>
              <span>{line}</span>{selected && <Icon as={X} size={16} />}
            </Option>
          );
        })}
      </div>
      <div className="board-actions">
        <p className="board-label" role="status">{marked.length} marked for revision</p>
        <Action disabled={!marked.length} onClick={() => onCheck(round.edits.every(([, revision], index) =>
          Boolean(revision) === marked.includes(index)), 'At least one line is marked incorrectly or still needs revision.')}>
          {labels ? 'Send to press' : 'Review marked lines'}
        </Action>
      </div>
    </div>
  );
}

export function CargoBoard({ round, onCheck }) {
  const [selected, setSelected] = useState({});
  const ready = round.jobs.every((_, index) => selected[index] !== undefined);

  return (
    <div className="puzzle-stack">
      <table className="cargo-table">
        <caption className="visually-hidden">Cargo manifest</caption>
        <thead><tr>{round.columns.map((label) => <th scope="col" key={label}>{label}</th>)}</tr></thead>
        <tbody>{round.cargo.map(([name, ...stats]) => (
          <tr key={name}><th scope="row">{name}</th>{stats.map((value, index) => <td key={index}>{value}</td>)}</tr>
        ))}</tbody>
      </table>
      <div className="dial-grid">
        {round.jobs.map(([label], index) => (
          <label className="dial" key={label}><span>{label}</span>
            <select value={selected[index] ?? ''} onChange={(event) => {
              const value = event.target.value;
              setSelected((current) => ({ ...current, [index]: value === '' ? undefined : Number(value) }));
            }}>
              <option value="">Choose an item</option>
              {round.cargo.map(([name], item) => <option key={name} value={item}>{name}</option>)}
            </select>
          </label>
        ))}
      </div>
      <div className="board-actions">
        <Action disabled={!ready} onClick={() => onCheck(round.jobs.every(([, item], index) => selected[index] === item),
          'Compare the manifest again. Each item must fit every condition of its assigned job.')}>Assign cargo</Action>
      </div>
    </div>
  );
}
