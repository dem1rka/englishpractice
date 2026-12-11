
import { Circle, Minus, Scissors, Triangle } from 'lucide-react';
import { Icon } from '../../Shell.jsx';
import { Control, Mission, Readout } from './Mission.jsx';
import { cases, cells, markAt, pieceId, seams, sheetMove, startSheet } from './sheet.js';

const stamps = { red: Triangle, blue: Circle, plain: Minus };

export default function Sheet() {
  return <Mission cases={cases} reset={startSheet} transition={sheetMove} Board={SheetBoard} />;
}

function SheetBoard({ state, fixture, act }) {
  const { active, cuts, pieces, seam, panels } = state;
  return (
    <div className="port-stack">
      <div className="port-scene sheet-bench">
        {pieces.map((piece, index) => (
          <div className="sheet-piece" data-active={index === active} data-deliver={panels.includes(index)} key={pieceId(piece)}>
            <strong>Piece {pieceId(piece)}</strong>
            <div className="sheet-stock" style={{ '--sheet-columns': piece.w }}>
              {cells(piece).map((cell, offset) => {
                const mark = markAt(fixture,cell);
                const preview = index === active && seam && (seam.axis === 'vertical' ? offset % piece.w === seam.line-1 : Math.floor(offset/piece.w) === seam.line-1);
                return <div className="sheet-cell" data-mark={mark} data-seam={preview ? seam.axis : undefined} key={cell}><Icon as={stamps[mark]} size={20} /><span>{'ABCDEF'[cell]} <small>{mark}</small></span></div>;
              })}
            </div>
          </div>
        ))}
      </div>
      <div className="port-meter"><strong>{cuts} cuts left</strong><span>{panels.length} / 2 signs selected</span></div>
      <Readout>{state.message || 'Choose a piece and preview a full seam before cutting.'}</Readout>
      <div className="port-actions">{pieces.map((piece,index) => <Control key={pieceId(piece)} pressed={index === active} onClick={() => act({ type:'select',index })}>Work on {pieceId(piece)}</Control>)}</div>
      <div className="port-actions">
        {cuts > 0 && seams(pieces[active]).map(option => <Control key={option.axis+option.line} pressed={seam?.axis === option.axis && seam?.line === option.line} onClick={() => act({ type:'preview', ...option })}>Preview {option.axis} {option.line}</Control>)}
        {seam && <><Control onClick={() => act({ type:'cancel' })}>Cancel preview</Control><button type="button" className="button button-primary" onClick={() => act({ type:'cut' })}><Icon as={Scissors} size={17} /> Cut piece</button></>}
      </div>
      {pieces.length > 1 && <section className="port-stack compact"><h3>Select signs for delivery</h3>
        <div className="port-actions">{pieces.map((piece,index) => <Control key={pieceId(piece)} pressed={panels.includes(index)} onClick={() => act({ type:'mark',index })}>Ship {pieceId(piece)}</Control>)}</div>
        <div><button type="button" className="button button-primary" disabled={panels.length !== 2} onClick={() => act({ type:'ship' })}>Deliver signs</button></div>
      </section>}
    </div>
  );
}
