# Wordport implementation plan

**Plan date:** 11 December 2026  
**Current decision state:** Station Sprint Night Dispatch is the approved benchmark and A1–A2 is complete. B1–B2 has two redesigned games and six legacy entries. The latest brief authorized advanced work. B2–C1 batch 1 is ready for review. Begin the next advanced pair only after approval. The milestones below record the original sequence. [Slice specification](STATION_SPRINT_DESIGN.md) · [Advanced batch log](DEVELOPMENT_LOG.md#b2c1-batch-1)  
**Design authority:** [GAME_DESIGN_BIBLE.md](GAME_DESIGN_BIBLE.md), [DESIGN_LOCK.md](DESIGN_LOCK.md) and [GAME_AUDIT.md](GAME_AUDIT.md).

## Build order and release boundaries

Start with **WP01**, the elementary investigation. The biggest unknown is whether choosing a lead in simple English produces worthwhile decisions for an adult learner. Test that with two deliberately contrasting cases before investing in the full catalogue. The current site provides the entry points and visual shell during development.

| Order | Milestone | Depends on | Deliverable and exit test |
| --- | --- | --- | --- |
| M0 | Baseline and record format | Approved design lock and catalog audit | Catalogue manifest with 24 unique IDs and eight routes per band, scenario schema draft, trace format and visual fixtures. Re-run existing known-key journeys and capture the 48-frame baseline subset used for regression. Record the old Argument Relay and Tense Tunnel behaviors so legacy smoke success cannot be mistaken for correctness. |
| M1 | WP01 investigation slice | M0 | Two authored cases, local rules, a minimal DOM board and transparent intervention receipts. A fixed-priority or no-reason guess fails a paired-case rule test. Run the first-contact and transfer playtest below. If the main choice stays obvious in both cases, revise the information economy once before expanding. |
| M2 | First three renderer patterns | M1 decision | Build the featured entries in this order: Station Sprint for spatial state, Signal Tower for private hot-seat information and Fine Print for rule-driven text. Each has an independently verifiable win/loss trace and keyboard/touch paths. Add lazy route modules, terminal receipts and progress versioning once a second vertical slice proves a shared seam. Release only complete missions behind their existing routes. |
| M3 | Elementary coverage | M2 shell, primary input and audio boundaries | Build the six remaining elementary games in WP order, pulling any blocking shared input/audio work ahead. Ship locomotion, timing and signal challenges only after a fresh case makes a different blind policy fail. Every short brief has a plain-English usability pass with A1–A2 adults. |
| M4 | Intermediate coverage | M2 pass-and-play boundary, M3 regression harness | Build the remaining seven intermediate games. Implement deterministic time and simulation controls before denser stages. Treat each multi-verb loop as its own reducer, and cut content breadth if only a single scripted scenario plays well. |
| M5 | Advanced coverage | M2 structured language effects, M4 provenance and rule tests where applicable | Build the remaining seven advanced games. Make semantic constraints and acceptable alternatives executable before adding variety. Playtest advanced register, discourse and uncertainty with several defensible strategies and an independent human rubric. |
| M6 | Catalogue cutover | M3–M5 per-game gates | Verify 24 final routed entries, 8/8/8 bands, first-shelf order and original feature link. Compare old/current route and artwork mappings, exercise old saves, audit both themes and offline behavior, and test reduced motion, keyboard, touch and shared-device transitions. Promote a game only with recorded outcome and fixture evidence. |

**Effort assumption.** For one experienced frontend developer with part-time editorial and QA support, use 16–29 working weeks as a coarse planning range. It assumes roughly 18 compact boards at 2–4 developer-days, six more demanding boards at 5–8 developer-days, and 12–22 days of integration and validation. Re-estimate after M1 and M2. Script authoring, learner recruitment, language review and visual polish can extend calendar time. Treat the larger boards and authored scenario variety as scope risks.

## Architecture and dependencies

| Boundary | Plan |
| --- | --- |
| Runtime | Keep the workspace’s locked React/Vite stack and static deployment. Keep the existing Lucide and bundled fonts. Use native DOM controls for language, logs, meters, accessible boards and results. Choose DOM/SVG first for state-driven boards. Consider an isolated Phaser 2D adapter only for a proven need for continuous movement, many sprites or collisions. Start with one renderer per game. |
| Shell | Preserve `App.jsx` routing and catalogue/search semantics, existing hero, level filters, theme state, CSS tokens and `GamePage` chrome. Introduce a session adapter beside the legacy board path. Route modules mount inside the existing mission layout. Do not bind rules to React state updates, animation completion, focus position or CSS color. |
| Rules module | A game owns its `init(seed, fixture, mode)`, legal actions, `transition(state, action)`, local observation projection and terminal predicate. The transition returns state and typed domain events. Set an explicit order for legality, action effects, world advance, terminal check and presentation. Use a serializable state tree and seeded pseudorandom state. Same seed and ordered actions must yield the same terminal history. |
| Input | Separate pointer, tap and keyboard mapping from logical commands. Prefer select-and-place keyboard equivalents for drag actions. Normalize repeat keys. Every held-input board cancels physical holds on blur, loss of pointer capture, pause or handoff, and supports an equivalent discrete mode where timing is not the learning objective. Movement, brief reading and asynchronous audio should have explicit pause semantics. |
| Language and content | Fixture schema stores version, level, source text/audio, normalized semantic facts, visible evidence, state-specific entailments and accepted variants. Couple meaning to role, time, reference, action, consequence or permission. A local constrained parser may normalize case, punctuation, contractions and explicitly authored lexical variants while preserving negation, quantity, scope, agency and ambiguity. Preview parse and ask for clarification before a high-cost commit. Open wording can be practiced and discussed locally. Human speech, pragmatics and writing quality need human interpretation. |
| Progress and feedback | Add a mission outcome record distinct from any language observation. Distinguish successful completion, supported completion, walkthrough and unfinished. A revealed solution can inform practice without creating mastery. Preserve old results as legacy achievements through a versioned migration. New scores are local and tied to real mission outcomes. A paper trail explains the specific phrase and world change alongside what remains uncertain. No shared leaderboard is required. |
| Storage | Retain `wordport-theme` and keep `wordport-results-v1` readable. New progress under a separately versioned key uses schema validation and a local in-memory fallback if writes fail. Keep a bounded log for debugging or user-initiated export. Exclude free text and private player slips from routine logs. Session resume is optional for longer boards and requires explicit validated checkpoints before shipping. |
| Media | Reuse existing route cover art and preserve the featured beacon crop in both themes. New in-board assets use stable manifest keys with tier assets loaded on entry. Audio starts after user interaction, has local alternatives, and stops upon navigation, pause or role handoff as appropriate. Caption and quiet modes preserve access. Audio interpretation evidence is labeled separately from caption-supported comprehension. |
| Local multiplayer | One browser owns authority. Shared-screen co-op uses explicit simultaneous or alternating actions as each spec defines. Private turns use a neutral pass screen, explicit acknowledgement, role-specific projections and no premature auto-read in the accessibility tree. Hide partner plans until the reveal phase. Provide visible restart and pause. Privacy is by physical convention on the shared device. |
| Dependency control | Use Node’s built-in runner for pure-rule tests and the installed Playwright for real interactive flows. Identify and justify a new dependency with a measured need and isolate it to game modules before changing the lockfile. Site hosting serves static files. All simulation, saves and local multiplayer operate in the browser. |

Suggested route-era artifact boundaries are `src/games/<id>/rules.js`, `content.js` and `Board.jsx`, with genuinely shared seed, input and evidence-display helpers added only after a second consumer. Use old game IDs as public URLs with new design IDs as stable portfolio identifiers. During staged cutover, one route points to one implementation. Legacy fallback can be a local build choice. Ship no duplicate tiles. 

### Route cutover

Keep each existing hash, band and cover mapping. The first shelf retains the Station Sprint, Signal Tower and Fine Print public titles and order. Signal Tower keeps its feature link. The other public titles below ship with their replacement mission. The old route is a stable address for its catalogue slot, so its historical slug can differ from the displayed title. Associate migrated results with the address and historical title they came from, and record new mission completions under their design ID. The milestones in the table identify when the build starts. Promotion onto a public route depends on the release criteria below.

| Milestone | Design and display title | Existing hash |
| --- | --- | --- |
| M1 | WP01 Last Van Out | `#game/wildlife-watch` |
| M2 | WP02 Station Sprint | `#game/station-sprint` |
| M3 | WP03 Pallet Call | `#game/pocket-market` |
| M3 | WP04 Harbour Bearings | `#game/sound-dock` |
| M3 | WP05 Last Slot | `#game/tense-tunnel` |
| M3 | WP06 Slip Lock | `#game/house-of-clues` |
| M3 | WP07 One Sheet | `#game/robot-routine` |
| M3 | WP08 Quay Power | `#game/lost-and-found` |
| M2 | WP09 Signal Tower | `#game/signal-tower` |
| M4 | WP10 Forecast Bureau | `#game/forecast-bureau` |
| M4 | WP11 Reed Shift | `#game/border-signals` |
| M4 | WP12 Second Take | `#game/habit-lab` |
| M4 | WP13 Counterweight | `#game/verb-circuit` |
| M4 | WP14 Talkways | `#game/talkways` |
| M4 | WP15 Print Shift | `#game/museum-press` |
| M4 | WP16 Alibi Line | `#game/alibi-line` |
| M2 | WP17 Fine Print | `#game/fine-print` |
| M5 | WP18 First Question | `#game/spotlight` |
| M5 | WP19 Hostile Footnote | `#game/argument-relay` |
| M5 | WP20 Phrase Exchange | `#game/phrase-auction` |
| M5 | WP21 Under Oath | `#game/echo-court` |
| M5 | WP22 Night Typesetter | `#game/crossword-crypt` |
| M5 | WP23 Open Record | `#game/inference-observatory` |
| M5 | WP24 Chair's Trick | `#game/deadline-orbit` |

## Testing and acceptance

| Gate | Method | Required evidence |
| --- | --- | --- |
| Rule correctness | Independent rule tests using hand-authored expected consequences, plus seeded legal-action replay. | For each game, cover its worked scenario, meaningful alternate branch, terminal failure, restart and at least one invalid input. Assert visible before/after state rather than interpreting a truthy result. On generated cases, assert a solution certificate before offering the seed and include two cases that reverse a preferred decision. |
| Game-first behavior | Drive idle, repeated-action, fixed priority, always-safest and immediate-payoff policies where applicable. Compare with an informed pair of traces. | State-independent play cannot dominate the tested cases. Strip score/badges in one prototype pass and verify meaningful world progress and failure remain visible. Replace key English wording while retaining layout and legality. A meaningful wording change must change the action’s outcome or an informed player’s preferred action. |
| Language validity | Fixture linter plus independent educator review. Differential tests include negation, scope, time anchoring, synonyms, ambiguous references, equivalent discourse ordering and varied input methods. | Accept supported alternate meanings and wordings when context permits. An unresolvable utterance gives clarification before commitment. Incorrect claims show the mismatch and its in-world consequence. Document what is measured and what stays qualitative. |
| Interaction | Playwright tests using real click, tap or key events through game URL, active mission, commit, feedback, result and replay. | Cover phase transitions, wrong input, reload, storage migration, audio unavailable, pass/resume, simultaneous-action tie policy and focus return where relevant. Add seed and trace to failures. Existing 89-round known-key suite remains a legacy regression during migration. |
| Visual preservation | Compare protected areas with the approved screenshot reference. Use Playwright and the Hallmark audit in the implementation phase. | Check 1280 × 800 hero, wide gutters, 1440 desktop board, and 390 and 320 px phone widths in both modes. Keep landing composition, typography, token roles, covers and navigation. Document an intentional game-board change and capture start, pressure, mistake and terminal frames. |
| Move and audio feel | Execute deterministic manual-speed runs with actual input, then capture on ordinary desktop and touch hardware where available. | Confirm event cue arrives while choice is still useful. Reduced motion, text cues and discrete input paths maintain the same rule outcomes. Amount of rehearsal, hearing and physical dexterity should be explicit test factors. |
| Release | Fresh-session and offline/disconnected static checks after assets load, build output review, learner signoff on instructions. | No missing asset, uncaught error, orphaned route, unbounded pending turn, layout overflow or backend dependency. Confirm that adding a title does not silently change tier counts. Record current evidence, open issues and release-blocking regressions. |

### First prototype playtest

- **Hypothesis.** University students who understand the available A1–A2 clues will ask different first or second questions when the information changes, and use evidence to justify a different intervention in an unseen case.
- **Setup.** Recruit 6–8 students aged 18–22 who can attempt A1–A2 text. Use two contrast cases in counterbalanced order, a short comparable current case and no reward indicators in the initial branch. Keep the prompt and allowed aids consistent. Record observed actions first, then ask what affected the next move. This is formative evidence, with self-selection, prior puzzle experience and English familiarity logged as confounds.
- **Proposed decision gate, not a result.** Advance when at least four of the first six valid participants can name the goal and distinguish a plausible lead from proof without coaching, and at least four change or justify their investigation path on the second case using an English clue. Track route choice, known evidence before committing, unsupported guesses and voluntary replay separately. Revise when the goal is clear but a single repeated route succeeds. Stop broadening this mechanic if a revised contrast case still produces blind guessing or participants cannot recognize the intervention consequence.
- **Transfer.** Give a fresh short instruction with changed reference, timing or negation after the game. Ask for the consequence and why. Score comprehension separately from mission victory. Group discussion and free oral or written responses receive a human rubric where used.

## Content pipeline and scope decisions

1. Author one solvable opening, one pressure variant and one contrasting seed before adding a longer campaign. Validate scenario IDs and route IDs, costs, timers, ambiguity, audio/transcript parity and terminal recovery.
2. Test the smallest version in the existing shell. Add readable motion, theme-matched illustrations and audio only after the player decisions are visible in a plain board. Document overlays, destructive commitments and inaccessible input assumptions before they multiply.
3. Reuse UI and tooling when two boards already share the same interface. Preserve individual state machines and failure modes. Keep leaderboard, account, matchmaking, AI judging and infrastructure work outside this build.
4. After M1 decide whether to advance, revise or stop, using observed player choices and transfer responses. The remaining milestone order is a planning decision subject to those results.
