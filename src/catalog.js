export const levels = [
  { id: 'elementary', label: 'A1–A2', name: 'Elementary', description: 'Everyday words, directions and simple tenses.' },
  { id: 'intermediate', label: 'B1–B2', name: 'Intermediate', description: 'Longer messages, tricky grammar and natural conversation.' },
  { id: 'advanced', label: 'B2–C1', name: 'Advanced', description: 'Nuance, argument, style and meaning between the lines.' },
];

// Title, topic, catalogue description, gameplay instructions, and cover for each mission.
const elementary = [
  ['station-sprint', 'Station Sprint', 'Directions', 'Guide passengers through a live interchange as crowds move and trains switch platforms.', 'Move with arrows, WASD, or the direction buttons. Use E near a passenger or lever. Follow the departure board, and leave passengers at their platform to board.', 'station'],
  ['pocket-market', 'Pallet Call', 'Quantities & placement', 'Fit and balance a fragile film kit inside a truck.', 'Pick and rotate boxes, place them on the floor, then take the load through a road test.', 'market'],
  ['lost-and-found', 'Quay Power', 'Service & conditions', 'Switch a live circuit through changing loads and power cuts.', 'Follow each service request, switch live feeds safely and charge the battery before an outage.', 'detective'],
  ['house-of-clues', 'Slip Lock', 'Comparisons & limits', 'Work two connected chambers through changing tides and boat clearances.', 'Read the boat clearances, transfer water between chambers and open each gate when the levels allow.', 'house'],
  ['robot-routine', 'One Sheet', 'Position & grouping', 'Cut and turn printed parts to fit the gallery’s sign frames.', 'Cut shared seams, rotate the separated part, and fit both frames to the order.', 'workshop'],
  ['sound-dock', 'Harbour Bearings', 'Listening & location', 'Pilot a rescue boat through fog, reefs and tidal currents.', 'Listen to the radio, sweep for a contact, take the crew aboard and return to base.', 'dock'],
  ['tense-tunnel', 'Last Slot', 'Time & sequence', 'Run a service yard where trucks compete for the same lanes.', 'Read each work order, dispatch vans to parallel lanes, and move the clock while they work.', 'workshop'],
  ['wildlife-watch', 'Last Van Out', 'Questions & time', 'Get two cold shipments across a failing quay before they warm up.', 'Compare old and live reports. Spend parts on repairs or reroute a van. Live checks and repairs move the clock.', 'weather'],
];

const intermediate = [
  ['signal-tower', 'Signal Tower', 'Reported speech & listening', 'Relay radio calls and bring two boats through a shared passage before their deadlines.', 'Select a boat and listen to its call or read the transcript. Choose a landing and channel, then signal the boat. Ring the bell to advance both crews.', 'signal-tower'],
  ['alibi-line', 'Alibi Line', 'Past narrative tenses', 'Catch a witness whose statement conflicts with the station log.', 'Compare the witness statements with the timestamps. Flag the one statement the log rules out.', 'detective'],
  ['forecast-bureau', 'Forecast Bureau', 'Conditionals & exceptions', 'Write standing orders for a floodworks and watch them operate through the storm.', 'Read the forecast, choose and rank standing orders, then advance one checkpoint at a time. You can revise your orders once during a storm.', 'weather'],
  ['verb-circuit', 'Verb Circuit', 'Phrasal verbs in action', 'Make room for urgent work on two busy benches without scrapping a job you still need.', 'Select a work order, then take it on, put it off, pick it up or call it off. Each command gives both benches a beat to work.', 'workshop'],
  ['museum-press', 'Museum Press', 'Passive voice', 'Proofread an exhibit before its labels go to press.', 'Inspect each printed label. Mark every label that reverses the roles or breaks the passive construction, then send the sheet to press.', 'press'],
  ['border-signals', 'Border Signals', 'Comparatives & superlatives', 'Load a van and reach two delivery teams through roads with different weight limits.', 'Read both requests, load the van at the depot and choose roads that fit your fuel and cargo. Offer a crate at its destination.', 'dock'],
  ['talkways', 'Talkways', 'Requests & negotiation', 'Keep a conversation going while working toward a practical agreement.', 'Choose replies for each turn. Your words change cooperation and move the agreement forward. Watch both meters.', 'house'],
  ['habit-lab', 'Habit Lab', 'Gerunds & infinitives', 'Flip language switches that change what actually happens.', 'Set each lever to the form that produces the required outcome. Read the effect of your switches before running the simulation.', 'workshop'],
];

const advanced = [
  ['echo-court', 'Echo Court', 'Modals of deduction', 'Open two records before deciding whether to make a finding, hold a file or clear an allegation.', 'Read the reconstructions and choose two records. Use must have, might have or cannot have according to what the surviving reconstructions allow.', 'detective'],
  ['fine-print', 'Fine Print', 'Scope, exceptions & precedence', 'Draft binding policy and decide who can open a show with two venues on the line.', 'Read the case brief, draft a scoped rider or keep the current policy, and assign flexible applicants to rooms. Sealing a window makes its rulings permanent.', 'press'],
  ['argument-relay', 'Argument Relay', 'Discourse & evidence', 'Keep a measured claim on air while cutting the reasoning that props up an overstatement.', 'Read what each link claims. Challenge a link or withdraw a source, then send the bulletin once the measured claim has enough independent support.', 'signal-tower'],
  ['crossword-crypt', 'Crossword Crypt', 'Word formation', 'Crack crosswords where each clue transforms a familiar word.', 'Select a clue to focus its answer, then type into the grid. Answers share letters where they cross.', 'observatory'],
  ['spotlight', 'First Question', 'Focus & public implication', 'Direct a live inquiry before a witness leaves and a recording is erased.', 'Address the host or technician. Choose which aspect of the incident your sentence foregrounds, then send it privately or put it on the record.', 'house'],
  ['deadline-orbit', 'Deadline Orbit', 'Perfect & continuous aspects', 'Dock reports on a timeline by reading when events begin and end.', 'Select a report and place it in the orbit matching its time relationship. More than one report may occupy the same orbit.', 'observatory'],
  ['phrase-auction', 'Phrase Auction', 'Collocations', 'Bid on natural English phrases without spending all your coins.', 'Buy the phrases that fit the editor’s commission. Meet the required count and stay within the stated budget.', 'market'],
  ['inference-observatory', 'Inference Observatory', 'Subtext & implication', 'Look past the literal wording and cite the clue behind your reading.', 'Choose the most likely implication and a line of evidence that supports it. The interpretation and evidence must both fit.', 'observatory'],
];

export const catalogue = [elementary, intermediate, advanced].flatMap((band, index) =>
  band.map(([id, title, topic, description, instructions, art]) => ({
    id, title, topic, description, instructions, art, level: levels[index],
  })),
);

const frontShelf = ['station-sprint', 'signal-tower', 'fine-print'];
export const displayCatalogue = [
  ...frontShelf.map((id) => catalogue.find((game) => game.id === id)),
  ...catalogue.filter((game) => !frontShelf.includes(game.id)),
];
