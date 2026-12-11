
export const cases = [
  { title: 'One sign together', marks: ['red','blue'], rule: 'together', brief: 'Cut two signs. Each sign needs two squares. Keep red and blue together on one sign. The second sign must be plain.', hint: 'Keep A next to B. Save that top pair and cut the plain pair below it.' },
  { title: 'Separate routes', marks: ['red','blue'], rule: 'apart', brief: 'Cut two signs of two squares each. Keep red and blue apart. Put one on each sign.', hint: 'A vertical piece can carry one printed square and the plain square below it.' },
  { title: 'Signs for opposite doors', marks: ['red','plain','blue'], rule: 'below', brief: 'Each sign needs two squares. Keep red with the plain square below it. Keep blue with the plain square below it.', hint: 'Make full cuts on both sides of the plain middle strip.' },
];

export function cells(piece) {
  return Array.from({length:piece.h}, (_, r) => Array.from({length:piece.w}, (_, c) => (piece.y+r)*3+piece.x+c)).flat();
}
export function pieceId(piece) {
  return cells(piece).map(index => 'ABCDEF'[index]).join('');
}
export function markAt(fixture,index) { return fixture.marks[index] ?? 'plain'; }
export function seams(piece) {
  if (!piece) return [];
  return [
    ...Array.from({length:piece.w-1}, (_, i) => ({ axis:'vertical', line:i+1 })),
    ...Array.from({length:piece.h-1}, (_, i) => ({ axis:'horizontal', line:i+1 })),
  ];
}
export function split(piece, { axis, line }) {
  return axis === 'vertical' ? [
    { ...piece, w: line }, { ...piece, x: piece.x + line, w: piece.w - line },
  ] : [
    { ...piece, h: line }, { ...piece, y: piece.y + line, h: piece.h - line },
  ];
}
function piecesAfter(pieces, at, seam) {
  return pieces.flatMap((part,i) => i === at ? split(part,seam) : [part]);
}
function match(fixture, first, second) {
  if (first === second || !first || !second) return false;
  if (first.w*first.h !== 2 || second.w*second.h !== 2) return false;
  const pair = [first,second].map(piece => cells(piece).map(index => markAt(fixture,index)));
  if (fixture.rule === 'together') return pair.some(marks => marks.includes('red') && marks.includes('blue')) && pair.some(marks => marks.every(mark => mark === 'plain'));
  if (!pair.some(marks => marks.includes('red') && !marks.includes('blue')) || !pair.some(marks => marks.includes('blue') && !marks.includes('red'))) return false;
  return fixture.rule === 'apart' || [first,second].every(piece => piece.h === 2 && piece.y === 0);
}
export function reachable(fixture, pieces, remaining) {
  if (pieces.some(first => pieces.some(second => match(fixture,first,second)))) return true;
  return remaining > 0 && pieces.some((piece,index) => seams(piece).some(seam => reachable(fixture,piecesAfter(pieces,index,seam),remaining-1)));
}
export function startSheet() {
  return { pieces: [{x:0,y:0,w:3,h:2}], active: 0, cuts: 2, seam: null, panels: [], message: '' };
}
export function sheetMove(fixture,state,action) {
  if (state.outcome) return state;
  const { type, index, axis, line } = action;
  const { pieces, active, cuts, seam, panels } = state;
  if (type === 'select' && pieces[index]) return { ...state, active: index, seam: null };
  if (type === 'preview' && seams(pieces[active]).some(option => option.axis === axis && option.line === line)) return { ...state, seam: { axis,line } };
  if (type === 'cancel') return { ...state, seam: null };
  if (type === 'mark' && pieces[index]) {
    if (!panels.includes(index) && panels.length === 2) return { ...state, message: 'Two signs are selected. Remove one before choosing another.' };
    return { ...state, panels: panels.includes(index) ? panels.filter(value => value !== index) : [...panels,index], message: '' };
  }
  if (type === 'cut' && seam && cuts > 0) {
    const next = piecesAfter(pieces,active,seam);
    const splitColors = fixture.rule === 'together' && !next.some(piece => {
      const marks = cells(piece).map(i => markAt(fixture,i));
      return marks.includes('red') && marks.includes('blue');
    });
    return {
      pieces: next, active, cuts: cuts-1, seam: null, panels: [],
      message: 'Cut made. The pieces are separate now.',
      outcome: reachable(fixture,next,cuts-1) ? null : { title:'The order cannot fit', text: splitColors ? 'Red and blue are on different pieces. The bridge cannot be joined again.' : 'These pieces cannot make both signs with the cuts left. ' + fixture.hint, success:false },
    };
  }
  if (type !== 'ship' || panels.length !== 2) return state;
  if (!match(fixture,pieces[panels[0]],pieces[panels[1]])) {
    return { ...state, message: 'These panels do not fit the order. Each needs two squares and the requested marks.' };
  }
  return { ...state, outcome: { title:'Both signs installed', text:'The curator places panels ' + panels.map(i => pieceId(pieces[i])).join(' and ') + ' at the exhibition.', success:true } };
}
