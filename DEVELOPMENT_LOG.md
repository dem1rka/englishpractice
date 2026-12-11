
# Wordport development log

Read [the design bible](GAME_DESIGN_BIBLE.md), [design lock](DESIGN_LOCK.md), [audit](GAME_AUDIT.md) and [implementation plan](IMPLEMENTATION_PLAN.md) before development. This pass builds the eight A1–A2 entries in WP order and keeps the other difficulty bands on their existing boards. Each game uses a deterministic scenario set and a state transition independent of the React view. Win, retry and progress attach to events in the game world. Buttons bind through standard pointer, touch, Enter and Space controls.

## Sequential play and revisions

| Game | Core proof and revisions | Playwright evidence | Remaining limits |
| --- | --- | --- | --- |
| WP01 Last Van Out | Three dispatch slots separate evidence gathering from acting. Repeated records and pins are free. Only a matching direct record verifies a successful crew. | Three verified shipments, free repeated inquiry, the unverified branch, wrong crew, expiry and restart. | Supported questions exercise time reference and provenance. This is a formative activity. |
| WP02 Station Sprint | Live route graph with access restrictions and travel time. Preview is reversible. A blocked leg costs a minute and leaves the party in place. | Indoor, ramp and stairs routes, free preview undo, arrival at minute five and train departure. | Turn-based movement gives time to read. |
| WP03 Pallet Call | Packaging trades space for weight. Changing one placement clause makes the original staging fail. A case makes a wet bay viable. | Three deliveries, rejected grouping, rejected 6 kg load with staging retained, waterlogged radio and 5 kg recovery. | Select-and-place controls support keyboard and touch. |
| WP04 Harbour Bearings | Bearing identifies the call, and spoken location identifies the slip. Tuning, aiming and launching share three beats. | Chromium played the local clip. Shared captions masked direction. Both inverse cases cleared. Wrong aim sent the pilot to the wrong slip. Late launch closed the approach. | Radio voices are locally generated recordings. Captions offer an equivalent information path and do not measure listening. |
| WP05 Last Slot | A contiguous unload interval competes with an appointment. A single confirmed backup can salvage a timetable. | Three completed cases, overlap rejection, timed execution, appointment and dependency failures, preserved retry bookings and a one-use backup. | Appointments are deterministic and the four-minute timeline is simulated. |
| WP06 Slip Lock | Water and drift resolve before clearance. A clearance inversion changes the useful strategy. | Low and high boundaries, early send/send, denied transit, mixed queue, restart and separate lock shutoff. | Integer water levels and a discrete tide keep the reading pace under player control. |
| WP07 One Sheet | A committed cut changes feasible panels. A reversible preview reveals the seam without changing ownership. | Both grouping rules and a moved-mark fixture, two infeasible cuts, alternate ordered cuts and exact delivery. | Small authored sheets. Color names also appear in text and use different shapes. |
| WP08 Quay Power | Capacity is evaluated per feeder. One overloaded feed cannot remove the other feeder's service. A missed check stays missed. | Three cases, opposite radio feeds, exact capacity, isolated overload, a recorded partial shift and full replay. | The fixture models service availability. It is independent of real electrical practice. |

## Integrated verification checkpoint

The rule and UI changes are reversible. No fresh learner study or external publication is consumed by the batch. The costly pass is the full browser trace and visual inspection. The script's `--preflight` path ran all eight routes and emitted one `evidencePassEntered: false` record per item. Each route produced an interactive board with the expected name and fit before the full trace. The method is now to assert operational outcomes with normal user input, then sample initial board screens and inspect protected chrome. A change to the shared mission shell reopens the eight checks. An isolated rules change reopens its game. A theme token or shared board CSS change reopens the viewport captures.

## Results

- Playwright completed the 24 authored assignments plus wrong-action and recovery branches. Station Sprint exercised Enter and Space. Slip Lock completed a full assignment with real emulated taps. The suite also reopened the existing Signal Tower route.
- Browser snapshots cover 1440 px desktop, 390 px light and 320 px dark with reduced motion. Review found overlapping Station Sprint nodes despite a clean overflow measurement. Explicit grid tracks separated all six nodes. A phone-specific map then removed split landmark labels. The 1280 × 800 homepage still shows the headline, description and primary action above the fold. Hallmark's application render reported zero findings on the protected shell.
- Eight independent rule tests passed. Browser probes also confirmed the exact-minute train arrival, the two distinct pieces from a single cut, and an overload that left the other feeder online. The first low-water test expected zero crossings from always sending. The final falling tide actually allows one crossing, so the test now asserts one, which still fails the two-boat objective.
- The runtime smoke gate passed separately. The production build packaged lazy mission modules, the approved local fonts and the new local media. There are no new runtime dependencies.

## Reproduce

Start the dev server with `npm run dev -- --host 127.0.0.1 --port 5188`. Run `node --test tests/elementary-rules.test.mjs` and `node tests/elementary.playwright.mjs`. The browser runner accepts `WORDPORT_TEST_URL` for a different local server and saves screenshots in `.hallmark/elementary-qa`. The board visual roles are recorded in [VISUAL_DESIGN.md](VISUAL_DESIGN.md).

## Interpretation

The play traces establish solvability, reachable failure and sensitivity to clue wording. They also expose weak fixed policies such as sending at every tide beat, choosing the same rail path after a closure, and keeping the radio on a fixed feeder as demand changes. The games use completed services as outcomes, so a score ratio would obscure those distinctions. Session length, perceived difficulty, entertainment and learning transfer have yet to be measured with students. Results reset when leaving a new mission. Existing historical score records are retained, with their badges hidden from the replacement A1–A2 boards.

The bundled English audio uses locally rendered synthetic voices for Harbour Bearings, where listening is a core action. Other briefs and feedback can be read in the board. The freight-quay image is original to the new dispatch board. Established covers and type are reused.

## Station Sprint vertical slice · Night Dispatch

The user reported that static route selection still felt like an exercise. The baseline run completed all 24 older assignments. That confirmed operability and left the gameplay criticism open. The latest section of the [portfolio audit](GAME_AUDIT.md) records all eight dispositions. The [new specification](STATION_SPRINT_DESIGN.md) records the search, the chosen loop and the approval boundary. The previous Station Sprint source provides a reference for the original rule tests.

### Iteration record

| Stage | Observation | Decision and evidence |
| --- | --- | --- |
| Structure | Accompanied-only boarding would force idle waiting at an open pad before the next task. Two equally accessible short crossings would offer little decision value. | Added physical staging and independent boarding. Linked the gate and stairs to one lever and kept a longer ramp. A staged passenger boarded while the player was elsewhere. The old platform remained invalid after the diversion. |
| Progression | A live browser run reached the last crossing with two riders already aboard when the Harbour train left at 24 seconds. Reliable required-only routes still worked. | Kept the decision about Ren and extended Harbour to 29 seconds. Delayed the later Eastport arrival to keep the platform clear. The same browser route then boarded all three final riders. Separate precise traces completed the early- and late-Eastport plans. |
| Presentation | A platform move could be missed while watching an escort. At phone width labels became too small and the movement binding was not visible at launch. | Added a local pulse, a text announcement, priority mobile labels, a persistent rider request, a visible blocked-stairs cue and first-screen keyboard or touch instructions. The canvas colors keep the existing dusk identity and sound cues follow actual changes. |
| Cleanup | A player with every required rider aboard could still be forced to wait after missing the optional rider's only service. | Close the shift as soon as no optional opportunity remains, or allow a successful early close. Pause clears held controls, freezes clock and traffic, and survives tab focus changes. |

### Validation

The new browser script played three shifts through actual keyboard events with Playwright's virtual clock, including platform diversion, gate switch, pause, an idle failure, replay and all eight boardings. The separate interactive session completed the first shift on the ordinary clock and exercised held touch movement in the light theme. No browser errors were observed. The new departure windows still need calibration with first-time players.

Nine new deterministic probes cover staging, train boundaries, gate access and occupancy, crowd speed, two final plans and simple-policy failures. Idle, right-only and repeated-use policies each boarded zero on all three shifts, so a score ratio would have a zero denominator. The seven retained games passed their 21-assignment browser regression. Hallmark's home application render reported zero findings. The station render flagged the bottom of the scrollable mission, where a direct Chromium check measured 25 px of bottom padding and visible overflow. Run the new checks with `node --test tests/station-sprint.test.mjs` and `node tests/station-sprint.playwright.mjs` against the Vite development server.

Evidence is in the [live diversion](.hallmark/elementary-qa/dispatch-platform-change.png), [boarding scene](.hallmark/elementary-qa/dispatch-boarding.png), [light-theme touch frame](.hallmark/elementary-qa/dispatch-mobile.png), and [campaign result](.hallmark/elementary-qa/dispatch-campaign.png). Student engagement and language transfer remain unmeasured. The portfolio is at the requested one-slice approval gate.

### Resume checkpoint

- Recovered the completed three-shift slice, design notes and eight screenshots. Read the final pre-interruption build output. The workspace has no Git metadata, so recovery used the source inventory, named test scripts and saved browser evidence.
- Updated `src/games/station/model.js`, `tests/station-sprint.test.mjs` and `tests/station-sprint.playwright.mjs`. Staging now checks both the guide and passenger positions. A wrong-platform handoff explains the missing service and leaves the passenger available for pickup. The station design and the other seven games require no new implementation.

### Ready for personal playtest

- The final production build and all 18 rule tests passed. Playwright completed all three shifts with eight passengers aboard and verified wrong-platform feedback, pickup after the mistake, a missed train, pause, restart, shift replay and campaign replay. The interactive mobile run verified held touch navigation, a passenger pickup, light theme, sound toggle and viewport fit. No browser errors were observed.
- Reviewed the new [wrong-platform capture](.hallmark/elementary-qa/dispatch-wrong-platform.png) and updated [mobile capture](.hallmark/elementary-qa/dispatch-mobile.png). Updated `STATION_SPRINT_DESIGN.md` and this log to reflect the handoff.
- Next action is personal evaluation of [Station Sprint](http://127.0.0.1:5188/#game/station-sprint). Shift 2 tests routing after a platform change. Shift 3 tests whether the extra rider is worth the detour. First-time difficulty and engagement still need human evidence. The remaining portfolio is at the approval gate.

### Spoken announcements and timetable variation

- Added 24 local English announcement clips in `public/mission/station`. The last announcement stays visible and can be replayed. Live platform announcements share a source with train boarding and the departure board.
- Updated the station model, renderer and UI. Three timetable variants per shift alter platforms and passenger requests. New sessions avoid the previous variant for each shift. Retrying the same shift preserves its timetable. No other game was changed.
- The station rule suite verifies all nine schedules through routes that board every passenger. Playwright completed the original campaign, then boarded the first passenger using a different timetable. A separate Chromium check verified actual playback, repeat, muting and a changed timetable after reload. [Boarding screenshot](.hallmark/elementary-qa/dispatch-voiced-boarding.png)

## A1–A2 production pass

The approved benchmark is a live world with consequential English, finite failure, recovery, and visible progress. The preflight stopped before implementation and checked the seven existing routes and cover files. Production uses the established React mission wrapper and separate rule modules. Shared mechanism changes reopen the boards they reach.

- **Last Van Out complete.** A live two-van cold-chain simulation replaces the one-shot dispatch menu. Repair parts and the temperature clock constrain which current or old report is useful. Playwright exercised the two report types, repairs, van movement, warm cargo, replay and delivery. Next is Pallet Call.
- **Pallet Call complete.** A rotatable cargo floor, axle loads and placement rules determine the road test. Playwright exercised item placement, damage from adjacent cargo, replay and balanced delivery. Next is Harbour Bearings.
- **Harbour Bearings complete.** Reused the original radio clips. Audio direction, finite battery, sonar range, reefs and drift matter to the rescue and return. Playwright verified clip playback, caption, contact, grounding, replay and rescue. Next is Last Slot.
- **Last Slot complete.** Concurrent wash, inspection and load lanes advance their own work. Jobs have ordered tickets, arrivals, temporary closures and one express inspection. Playwright verified parallel jobs, blocked order, replay, delivery and deadline failure. Next is Slip Lock.
- **Slip Lock complete.** Two coupled water chambers replace the one-gauge prompt. Tide, transfer, intake, gate safety and boat order determine a passage. Playwright verified a blocked transfer, timeout, restart and delivery of both boats. Next is One Sheet.
- **One Sheet complete.** Parts split along individual seams and are rotated into fitting frames. Playwright verified rejected stock, irreversible cutting, replay, and both installed signs. Next is Quay Power.
- **Quay Power complete.** `grid.js` and `Grid.jsx` model switchable power paths and reserve capacity through changing service orders. Interactive Playwright verified a breaker trip, a rejected service request, replay, and a successful three-run assignment. Next is the full A1–A2 browser regression pass.

### A1–A2 integration verified

- **Files.** Seven routes in `src/GamePage.jsx`, their copy in `src/catalog.js`, 14 game views and rule files plus the scoped stylesheet in `src/games/redesign`, and the updated browser campaign in `tests/elementary.playwright.mjs`.
- **Fixes from integration.** Adjusted the starting levels and intake budget for a reachable Rising Tide assignment. Harbour Bearings checks the square entered and where the current carries the boat. Renamed the Last Van Out lane class to remove a collision with legacy CSS. Quay Power displays device demand and enforces the request to turn off the dock lights.
- **Browser results.** All 21 new assignments cleared through real browser controls. Every game exercised failure, replay and completion. Checked radio playback and captions, lock touch controls, a keyboard switch, both themes at 320–1440 px, reduced motion, the homepage and an existing higher-tier route. The separate Station Sprint browser run and all 22 existing Node tests passed. The production build and headless runtime smoke test passed.
- **Visual evidence.** Hallmark reported zero failures at Quay Power. Its shared-stage padding warning was checked in Chromium, which measured a 25 px gap from the mission content to the stage edge. [Last Van Out](.hallmark/elementary-qa/verified-last-van.png) · [Pallet Call](.hallmark/elementary-qa/verified-pallet.png) · [Harbour Bearings](.hallmark/elementary-qa/verified-harbour.png) · [Last Slot](.hallmark/elementary-qa/verified-last-slot.png) · [Slip Lock](.hallmark/elementary-qa/verified-slip-lock.png) · [One Sheet](.hallmark/elementary-qa/verified-one-sheet.png) · [Quay Power](.hallmark/elementary-qa/verified-quay-power.png)
- **Status and next action.** The full A1–A2 shelf is ready for player evaluation. The seven new campaigns use three fixed assignments each. Learner enjoyment and learning gains still need observation with the target audience. Stop at A1–A2 until a separate request authorizes work on the higher levels.

## B1–B2 batch 1

### Reassessment and investment checkpoint

The Station Sprint benchmark is consequential information, visible moving actors, changing opportunities, and recoverable planning mistakes. Keep those properties while changing the underlying decisions. Considered fixed answers, operator simulation, information routing, temporal editing, physical coupling, negotiation, material transformation and evidence control as distinct mechanisms.

| Design | Existing weak point | Next mechanism and smallest discriminator |
| --- | --- | --- |
| WP09 Signal Tower | Three dialect and time fields end at grading. | Dispatch two autonomous boats through a shared passage. Swap report anchors and arrival windows, then see whether a previously successful relay fails for a visible reason. |
| WP10 Forecast Bureau | Orders terminate in a static expected-value check. | Reusable clause predicates govern changing water and scarce pump charge. Run the same forecast with reversed order or exception polarity. |
| WP11 Reed Shift | Border Signals rewards selecting manifest rows. | Test delayed growth and bare-space competition against a plant-everywhere policy. |
| WP12 Second Take | Habit Lab grades independent text switches. | Scrub and edit continuous footage. A move should preserve timing at the cost of something a trim would preserve. Keep future time and aspect tied to playback. |
| WP13 Counterweight | Verb Circuit links matches with no mechanical effect. | Resolve coupled forces on one load. Joint and staggered orders must produce different clearances for the same commands. Keep practical phrasal verbs in operator orders. |
| WP14 Talkways | Replies mostly raise two meters. | Make signed language transfer actual access and accountability. Compare two valid reciprocal arrangements and an agreement that fails downstream. |
| WP15 Print Shift | Museum Press grades selected errors. | Test ink-layer order and masks as genuinely irreversible moves. Carry passive voice through production instructions and verifiable finished proofs. |
| WP16 Alibi Line | A fully exposed witness is the only answer. | Compare evidence acquired before and after disclosure. A dependent report must fail to add corroboration even if its tense and wording differ. |

**Preflight.** A read-only catalogue and cover probe returned `gate: pass`, `stop_reason: null`, `expensive_pass_entered: false` for `signal-tower`, `forecast-bureau`, `border-signals`, `habit-lab`, `verb-circuit`, `talkways`, `museum-press` and `alibi-line`. A nonexistent route stopped with `missing route`. No asset quota or external resource was accessed.

**Checkpoint.** Begin only WP09, then WP10. Per game, build the causal loop and attack a blind policy before polishing. Ship only after interactive success, failure, reset, English contrast and responsive visual checks. A route or cover change reopens its preflight. A rule or input change reopens the affected game's behavior tests. The remaining six concepts remain review hypotheses and B2–C1 remains out of scope. Next action is the Signal Tower prototype.

**WP09 Signal Tower.** The first playable and complete watches use `relay.js`, `SignalTower.jsx`, `signal-tower.css`, and six local clips in `public/mission/relay`. Clicking landings and staging autonomous boats replaced the report fields. Playwright cleared all three watches and verified sound, a failed anchor, a shared-channel conflict and full replay. The browser run exposed a transformed hit target. Positioning its hit area directly fixed normal locator clicks. Next is the Forecast Bureau prototype, followed by the joint viewport pass.

**WP10 Forecast Bureau.** `floodworks.js`, `ForecastBureau.jsx`, and `forecast-bureau.css` implement three storms with a live basin, tide-gated outlet, battery, ranked standing orders and one live revision. Playwright reproduced a flood from an inverted exception, a recovery with a revision, a release before the surge, all three successful handovers and a full replay. Reading the selected instruction below its control fixed a part of the mobile rule text being hidden.

### Batch 1 review checkpoint

- **Files.** Both game routes are lazy-loaded in `src/GamePage.jsx` and their descriptions and help are in `src/catalog.js`. The art, public routes, featured hero and site component files use the existing design. Added seven automated checks in `tests/intermediate-batch1.test.mjs`.
- **Rule and browser results.** All 29 Node tests and the production build passed. Playwright Interactive cleared the six new scenarios, checked failure and replay, played a local call with transcript access, used the chart from the keyboard, cleared an opening scenario from each game with touch at 320 px in light mode with reduced motion, and checked the library search, tier filter and theme switch. The full A1–A2 browser campaign and separate Station Sprint regression also passed.
- **Visual evidence.** Hallmark reported zero failures, open reflexes or warnings. Both URLs share one approved-padding waiver. Chromium measured 25 px below the mission content. [Signal Tower underway](.hallmark/intermediate-qa/signal-underway.png), [Signal Tower at 320 px](.hallmark/intermediate-qa/signal-mobile-moving.png), [Forecast Bureau diverting into reserve](.hallmark/intermediate-qa/forecast-reserve.png), and [Forecast Bureau rules at 320 px](.hallmark/intermediate-qa/forecast-mobile-order.png).
- **Limitations.** Signal Tower is solo, with six locally synthesized English calls. It practices understanding and relaying intent through operational choices. Forecast Bureau interprets the authored clauses only. Both games use fixed scenarios and accept different successful plans. Spoken production, learner enjoyment, difficulty calibration and learning transfer need a human playtest.
- **Exact next action.** Stop for user review of Signal Tower and Forecast Bureau. On approval, prototype WP11 Reed Shift on `#game/border-signals`, then WP12 Second Take on `#game/habit-lab`, each behind the same gates. B2–C1 remains out of scope until B1–B2 is complete.

## B2–C1 batch 1

The attached brief explicitly opens B2–C1 work. Repository inventory found eight A1–A2 and two B1–B2 redesigns. Six functioning B1–B2 routes still use their legacy games. Preserve all sixteen lower-tier entries and track the six replacements separately when accounting for the final portfolio.

### Reassessment and prototype gate

| Existing route and proposed title | Reassessed playable hypothesis | Smallest discriminator |
| --- | --- | --- |
| Fine Print | Binding policy and scarce room capacity. Qualifiers change who can sign, and issued permits occupy rooms permanently. | A narrow permit and a broad permit with a later override both work, but a third applicant can be admitted by mistake or shut out by a prior booking. |
| Spotlight / First Question | Spoken focus moves the work of an inquiry and audience changes its consequences. | Swap witness and recording deadlines, then compare sending the very same sentence privately and publicly. |
| Argument Relay / Hostile Footnote | A rebuttal cuts a shared support path before it propagates. | A concession preserves a useful fact while a broad challenge loses it. |
| Phrase Auction / Phrase Exchange | Opponent holdings and an unfinished client commission determine bid value. | The same acceptable phrase merits a bid in one inventory and a pass in another. |
| Echo Court / Under Oath | A witness’s answer commits them to a premise or prompts a correction. | Probe two still-plausible accounts with a question that treats only one premise as given. |
| Crossword Crypt / Night Typesetter | A shared plate changes several references, with limited local repairs. | A legitimate wording in one caption creates a conflict elsewhere. |
| Inference Observatory / Open Record | Disclosure changes an anonymity set while enabling or restricting useful authorized work. | Two disclosures that are safe on their own can be unsafe together. |
| Deadline Orbit / Chair’s Trick | Competing agendas consume time and a concession can reserve a later option. | A hypothetical promise binds a different schedule when its reference time changes. |

**Checkpoint.** A read-only probe checked routes and covers for all eight advanced entries before the prototype pass. Every real entry returned `gate: pass` and `expensive_pass_entered: false`. A missing-route control stopped. No external assets were consumed. The first pair alone enters production. A change to a route reopens its catalogue check. Changes to policy semantics, time, or evidence reopen the affected model and browser checks.

**Minimal-rule pass.** Tested eight tensions on paper: broad eligibility consumes room space, local exceptions leave other rooms exposed, earlier permits remove future options, public reach costs privacy, private access costs time, careful fact checks let deadlines pass, broad evidence challenges lose useful support, and disclosure improves utility while consuming anonymity. The smallest three machines were sealed room permits, audience-sensitive field questions, and a support-edge hearing. The last remains gated. A rule pass attacked overlapping predicates, the inclusion boundary at 18:00 and expired evidence. A strategy pass attacked repeating a broad amendment, publishing before checking capacity, sending on the record every time and using one focus repeatedly. Next action is an executable Fine Print prototype.

**WP17 Fine Print.** The running register combines newer-clause precedence, a fixed 18:00 boundary, two publication windows, and venue reservations that survive policy edits. A desk trace found that a sweeping permit could appear safe when the contractor was turned away by capacity. A legal denial is now required when a case explicitly bars a party. Two independent amendment sequences clear Opening Night. All three dockets passed a browser run including rejected closure, changing a venue, switching the time boundary, and replay. The first playable files are `permits.js`, `FinePrint.jsx`, and `fine-print.css`. Next is First Question’s inquiry model.

**WP18 First Question.** `inquiry.js`, `FirstQuestion.jsx`, and `first-question.css` implement three hearings. Sentence focus sets what the receiver attends to. The private channel preserves a confidential witness or buys one reset delay. The public channel can secure a venue and can also drive a witness away. A first browser pass cleared the three hearings and reproduced public exposure. The final pass used a keyboard-accessible sentence radio group so full advanced sentences could wrap at 320 px. Next is the joint review checkpoint.

### Advanced batch 1 review

- **Files and preservation.** Added the six game files and `tests/advanced-batch1.test.mjs`. Updated the two catalogue entries and route mappings. Fine Print keeps its featured position. First Question uses the existing Spotlight route. The library still contains 24 entries across the three tiers. All sixteen earlier routes opened with playable controls.
- **Strategy probes.** Across the same three authored dockets, precise visible-state traces cleared three. Repeating broad or narrow permits and sealing without a rider each cleared zero. The ratio has a zero denominator. In First Question the informed traces cleared three hearings, a fixed tool-first order cleared two, always-public calls cleared one, and repeating the tool question cleared zero. The ratio against the strongest tested baseline was 1.5. Records tracked issued admissions, refusals and room use, plus call focus, audience, turn and missing evidence. There are no spawns or real-time inputs. These results probe state dependence. No human-limited policy or learner timing was measured.
- **Verification.** All 37 Node tests and the production build passed. Playwright Interactive cleared all six new scenarios and exercised failure, replay, both modes, keyboard sentence selection, catalogue filters and the two opening scenarios at 320 px with touch and reduced motion. The A1–A2 browser campaigns, Station Sprint and both redesigned B1–B2 openings also passed. Hallmark reported zero failures, open reflexes and warnings. The shared-stage padding waiver was checked in Chromium.
- **Evidence.** [Fine Print review](.hallmark/advanced-qa/fine-print-review.png), [Fine Print at 320 px](.hallmark/advanced-qa/fine-print-mobile.png), [First Question hearing](.hallmark/advanced-qa/first-question-evidence.png), and [First Question at 320 px](.hallmark/advanced-qa/first-question-mobile.png).
- **Limits and exact next action.** Both campaigns are solo and use authored scenarios, with local rule evaluation for supported constructions. First Question uses written briefings and the shared game cues. General production, pragmatic transfer, first-time pacing and subjective appeal need human evidence. Stop for approval. On approval develop WP19 Hostile Footnote on `#game/argument-relay`, then WP20 Phrase Exchange on `#game/phrase-auction`. The six legacy intermediate entries remain separate unfinished redesign work.

## Portfolio quality pass

Captured the current starting boards for all 24 routes. [GAME_QUALITY_REPORT.md](GAME_QUALITY_REPORT.md) records initial priority by game. This brief authorizes focused improvements during the quality pass. The first batch develops operational verbs and manifest-driven routing in Verb Circuit and Border Signals. The second develops argument challenges and investigative judgments in Argument Relay and Echo Court. Public hashes, covers, tier membership and the featured shelf retain their established roles.

**Workshop and delivery milestone.** Verb Circuit now turns taking on, putting off, picking up and calling off into changes on two working benches. Border Signals now requires carrying compatible crates through routes with fuel, weight and closure limits. Playwright cleared all six assignments, reproduced timeout, fuel loss and a refused delivery, and verified that pausing differs from cancellation and offloading changes road access. Next action is the evidence pair, followed by joint checks across all four routes.
