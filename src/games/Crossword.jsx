import { useRef, useState } from 'react';
import { Action } from './controls.jsx';

function buildGrid(entries) {
  const cells = new Map();
  const starts = new Map();
  const keyFor = (row, col) => row + ':' + col;
  let rows = 0;
  let cols = 0;

  entries.forEach(([word, , row, col, direction], entry) => {
    for (let offset = 0; offset < word.length; offset++) {
      const y = row + (direction === 'down' ? offset : 0);
      const x = col + (direction === 'across' ? offset : 0);
      const key = keyFor(y, x);
      const cell = cells.get(key) ?? { row: y, col: x, answer: word[offset], entries: [] };
      cell.entries.push({ entry, offset });
      cells.set(key, cell);
      rows = Math.max(rows, y + 1);
      cols = Math.max(cols, x + 1);
    }
    starts.set(keyFor(row, col), 0);
  });

  let number = 0;
  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const key = keyFor(row, col);
      if (starts.has(key)) starts.set(key, ++number);
    }
  }
  return { rows, cols, cells, starts, keyFor };
}

export function CrosswordBoard({ round, onCheck, onAssist }) {
  const [grid] = useState(() => buildGrid(round.entries));
  const [letters, setLetters] = useState({});
  const [active, setActive] = useState(0);
  const activeRef = useRef(0);
  const inputs = useRef(new Map());
  const complete = [...grid.cells.keys()].every((key) => letters[key]);

  function selectEntry(index) {
    activeRef.current = index;
    setActive(index);
  }

  function focusClue(index) {
    selectEntry(index);
    const [, , row, col] = round.entries[index];
    inputs.current.get(grid.keyFor(row, col))?.focus();
  }

  function moveAlong(cell, distance) {
    const position = cell.entries.find(({ entry }) => entry === activeRef.current) ?? cell.entries[0];
    const [word, , row, col, direction] = round.entries[position.entry];
    const next = position.offset + distance;
    if (next >= 0 && next < word.length) {
      const key = grid.keyFor(row + (direction === 'down' ? next : 0), col + (direction === 'across' ? next : 0));
      inputs.current.get(key)?.focus();
    }
  }

  function edit(cell, key, value) {
    const letter = value.toUpperCase().replace(/[^A-Z]/g, '').slice(-1);
    setLetters((current) => ({ ...current, [key]: letter }));
    if (letter) moveAlong(cell, 1);
  }

  function handleKey(event, cell, key) {
    if (/^[a-z]$/i.test(event.key) && !event.altKey && !event.ctrlKey && !event.metaKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      edit(cell, key, event.key);
      return;
    }
    if (event.key === 'Backspace' && !letters[key]) {
      event.preventDefault();
      moveAlong(cell, -1);
    }
    const offset = {
      ArrowUp: [-1, 0], ArrowDown: [1, 0], ArrowLeft: [0, -1], ArrowRight: [0, 1],
    }[event.key];
    if (offset) {
      event.preventDefault();
      inputs.current.get(grid.keyFor(cell.row + offset[0], cell.col + offset[1]))?.focus();
    }
  }

  function revealLetter() {
    const next = [...grid.cells].find(([key, cell]) => letters[key] !== cell.answer && cell.entries.some(({ entry }) => entry === active));
    if (!next) return;
    const [key, cell] = next;
    onAssist();
    setLetters({ ...letters, [key]: cell.answer });
    inputs.current.get(key)?.focus();
  }

  const activeUnsolved = [...grid.cells].some(([key, cell]) => letters[key] !== cell.answer && cell.entries.some(({ entry }) => entry === active));
  const [activeWord, activeClue, activeRow, activeCol, activeDirection] = round.entries[active];
  const activeNumber = grid.starts.get(grid.keyFor(activeRow, activeCol));

  return (
    <div className="puzzle-stack">
      <p className="crossword-active-clue" aria-live="polite">
        <strong>{activeNumber} {activeDirection} ({activeWord.length})</strong> {activeClue}
      </p>
      <div className="crossword-layout">
        <div className="crossword" style={{ '--crossword-cols': grid.cols }} role="group" aria-label="Crossword letter grid">
          {Array.from({ length: grid.rows * grid.cols }, (_, index) => {
            const key = grid.keyFor(Math.floor(index / grid.cols), index % grid.cols);
            const cell = grid.cells.get(key);
            if (!cell) return <span key={key} className="crossword-block" aria-hidden="true" />;
            const current = cell.entries.some(({ entry }) => entry === active);
            return (
              <label className="crossword-cell" data-current={current} key={key}>
                {grid.starts.has(key) && <span aria-hidden="true">{grid.starts.get(key)}</span>}
                <input aria-label={'Row ' + (cell.row + 1) + ', column ' + (cell.col + 1)}
                  ref={(element) => {
                    if (element) inputs.current.set(key, element);
                    else inputs.current.delete(key);
                  }}
                  type="text" value={letters[key] ?? ''} maxLength={1} autoComplete="off" autoCapitalize="characters" spellCheck={false}
                  onFocus={(event) => {
                    if (!cell.entries.some(({ entry }) => entry === activeRef.current)) selectEntry(cell.entries[0].entry);
                    event.target.select();
                  }}
                  onChange={(event) => edit(cell, key, event.target.value)}
                  onKeyDown={(event) => handleKey(event, cell, key)} />
              </label>
            );
          })}
        </div>
        <div className="choice-list crossword-clues" role="group" aria-label="Crossword clues">
          {round.entries.map(([word, clue, row, col, direction], index) => (
            <button type="button" key={word} className="option" aria-pressed={active === index}
              onClick={() => focusClue(index)}>
              <span><strong>{grid.starts.get(grid.keyFor(row, col))} {direction} ({word.length})</strong>{clue}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="board-actions">
        <button type="button" className="button button-quiet" disabled={!activeUnsolved} onClick={revealLetter}>Reveal a letter</button>
        <Action disabled={!complete} onClick={() => onCheck([...grid.cells].every(([key, cell]) => letters[key] === cell.answer),
          'Some letters don’t fit. Use the shared letters to narrow down the word forms.')}>Check crossword</Action>
      </div>
    </div>
  );
}
