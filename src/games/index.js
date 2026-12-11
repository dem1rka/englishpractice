import { advancedRounds } from './advanced.js';
import { elementaryRounds } from './elementary.js';
import { intermediateRounds } from './intermediate.js';
import { CrosswordBoard } from './Crossword.jsx';
import { ChoiceBoard, FieldBoard } from './controls.jsx';
import { HouseBoard, StationBoard, TunnelBoard, WildlifeBoard } from './Movement.jsx';
import { ConversationBoard, HabitBoard, OrbitBoard, VerdictBoard } from './Scenarios.jsx';
import { AuctionBoard, CargoBoard, CircuitBoard, EditBoard, MarketBoard, MemoryBoard, SequenceBoard } from './Workshops.jsx';

export const scenarios = { ...elementaryRounds, ...intermediateRounds, ...advancedRounds };

export const boards = {
  'station-sprint': [StationBoard, null, 'Train at the platform'],
  'pocket-market': [MarketBoard, null, 'Order filled'],
  'lost-and-found': [MemoryBoard, null, 'Belongings reunited'],
  'house-of-clues': [HouseBoard, null, 'Object found'],
  'robot-routine': [SequenceBoard, 'robot', 'Routine complete'],
  'sound-dock': [ChoiceBoard, 'audio', 'Crate dispatched'],
  'tense-tunnel': [TunnelBoard, null, 'Checkpoint cleared'],
  'wildlife-watch': [WildlifeBoard, null, 'Animal identified'],
  'signal-tower': [FieldBoard, 'relay', 'Signal relayed'],
  'alibi-line': [ChoiceBoard, 'evidence', 'Contradiction found'],
  'forecast-bureau': [FieldBoard, 'forecast', 'Plan approved'],
  'verb-circuit': [CircuitBoard, null, 'Power restored'],
  'museum-press': [EditBoard, 'museum', 'Labels ready for print'],
  'border-signals': [CargoBoard, null, 'Cargo assigned'],
  talkways: [ConversationBoard, null, 'Agreement reached'],
  'habit-lab': [HabitBoard, null, 'Simulation passed'],
  'echo-court': [VerdictBoard, null, 'Verdicts accepted'],
  'fine-print': [EditBoard, 'letter', 'Message ready'],
  'argument-relay': [SequenceBoard, 'argument', 'Argument transmitted'],
  'crossword-crypt': [CrosswordBoard, null, 'Grid decoded'],
  spotlight: [ChoiceBoard, 'stage', 'The cue lands'],
  'deadline-orbit': [OrbitBoard, null, 'Timeline verified'],
  'phrase-auction': [AuctionBoard, null, 'Commission filled'],
  'inference-observatory': [FieldBoard, 'inference', 'Interpretation confirmed'],
};
