
# Station Sprint · Night Dispatch

**One approval slice.** The public route is `#game/station-sprint`. The player walks a live station, stages passengers to board independently, and revises the next escort when departure windows and crossing access change. The intended tension is deciding what to do with the next crossing while a train is leaving. Human engagement and teaching transfer are open hypotheses.

## Quality bar

- A useful action must move a person or change a live opportunity. Pausing, moving, staging, switching gates and boarding have visible, distinct effects.
- An informed plan can recover from a real platform change. At least two different operational plans can clear the final shift. Simple input repetition cannot board required passengers.
- English gives the destination, service eligibility and access requirements. Reading is available during pause. A1–A2 language uses short requests and signs. Rail timing and resource contention carry the difficulty.
- The whole three-shift loop includes failure, replay, optional riders and a final report. Approval is based on playing the slice. The other seven A1–A2 games are review-only during this gate.

## Mechanic exploration

The first association was a bigger route diagram. Theme nouns were stripped from the alternatives. The search covered movement, allocation, pursuit, scheduling, investigation and system control.

| ID | Recurring decision and state changed | Adversarial finding and disposition |
| --- | --- | --- |
| S01 | Select route legs and spend time from a visible graph | A closure removes one route and the other is often obvious. Superseded. |
| S02 | Dodge moving obstacles and reach the far edge while carrying one party | Timing gives a strong action loop, but target words add little once destination is remembered. Merge moving pressure into S10. |
| S03 | Assign trains to arrivals in a switchyard | Strong opposing claims on track slots. Viable alternative. Needs more teaching and schedule authoring. |
| S04 | Inspect luggage origins and track a missing cart | Information changes which leads are valuable. Viable alternative. A discover-once riddle needs several genuinely changing cases. |
| S05 | Trade limited platform permission with independent agents | Recurring opposition only with convincingly different agent policies. Defer. |
| S06 | Guide passengers with radial orders while standing still | Static orders made proximity and readable spatial English largely irrelevant. Defer. |
| S07 | Move pre-board staging zones while trains pick up batches | Viable alternative. A persistent best-effort batch might trivialize future staging unless time and moving arrivals matter. |
| S08 | Manage station electricity to permit competing operations | Has deeper contention but substantially overlaps Quay Power. |
| S09 | Intercept wandering passengers before they take wrong trains | Chase behavior could undermine the responsibility fantasy and reward grabbing nearest. Keep only automatic boarding under passenger intent. |
| S10 | Walk, link an escort, stage at a live destination, then spend the freed time on another rider | Chosen for one playable investment. Step-free access, crowd movement and recurring trains vary the useful action. Time-limited play still needs human validation. |
| S11 | Rewind a failed station state and pay an opportunity cost | Useful recovery pressure, but visible multiple departures provide an alternative plan without a second timeline. |
| S12 | Read and execute a noisy radio call to negotiate a transfer | Core observation overlaps Harbour Bearings. Text-to-commit action alone does not solve the physical-world goal. |

The first S10 version boarded only an accompanied passenger. Stress-test trace: stand at the correct platform, wait 5–10 seconds, and lose all chance to fetch the next client during the quiet interval. Mutate the escort itself: release a person in a platform zone and let them board when their eligible train arrives. This creates a real positional commitment and lets the player combine overlapping services. A platform diversion can invalidate earlier staging and create a recoverable mistake.

A second attack kept gate choices cosmetic by giving the direct path equal access and cost. A reciprocal lever now opens either **Stairs** or **Service gate**, and step-free passengers cannot use the stairs. The **Ramp** is a longer route that remains open. An occupied gate cannot close, including on a staged passenger. Sign, route barriers, circuit state text and a local pulse explain the change. A crowd's visible radius halves walking speed. It never teleports through a gate, jams a route or scores for the player.

## Rules and controls

| World element | Model rule and useful action |
| --- | --- |
| Walking | Move with arrows, WASD or held direction buttons. Orthogonal collision allows sliding along walls. Diagonal speed is normalized. |
| Passenger | Press E or tap the action near a person to escort them. Use it again to let them wait. A follower takes the leader's recent physical path and obeys collision. A player guides one passenger at a time. |
| Lever | Use E or the action at either lever. One short crossing opens and the other closes when clear. Step-free passengers can cross via the service gate or ramp. |
| Departure | Live trains board during separate authored windows. A rider boards when the matching train is present at the actual platform and the rider is in its zone. A person who needs the first train cannot board the later one. A wrong platform leaves the rider waiting and gives the guide a chance to pick them up again before departure. |
| Success and replay | Required riders must board. A shift closes when success has no remaining extra rider opportunity, when the player chooses to close a successful shift, or when any required rider has no future service. Extra riders improve the final count. The same authored shift can be replayed. |
| Time and sound | Start begins the fixed-step clock. P, Escape, the pause button, tab hiding or window blur pauses it. Short opt-out sound cues accompany actual events. Built-in reduced motion settles the same world state without moving trims. |

The movement and gate simulation lives in a plain deterministic module. Canvas renders the actual crossing geometry, passengers and train state. React owns the existing route, accessible controls, labels, overlays and the departure list. The design adapts **H013** direct movement, **H020** escort and delivery, and **H034** blocked access from the mechanism references. The links are position → boarding eligibility → released escort time, posted platform → updated destination → re-route, and lever state → passability → reachability. These are rule adaptations specific to Wordport.

### Shift content

1. **Evening service.** Escort Mira to the first Eastport service and find step-free transport for Sol. Introduces staging and the stairs / ramp distinction.
2. **Platform change.** Eastport moves from platform 1 to 3. Jo needs step-free access. Help Lina board Harbour and optionally route Teo to Eastport. Crowds make a direct crossing slower at specific times.
3. **Close of service.** Harbour diverts to platform 3. Niko needs that service. Ada can ride either Eastport train. The early Eastport window is the only chance to help Ren. One trace stages Ada early via the service gate. A second prioritizes Niko and takes Ada to the later service via the ramp.

### Changing timetables and spoken announcements

The examples above describe the original timetable. Each shift now has three authored variants. Opening a new game or choosing **Play again** draws a different variant for each shift. **New timetable** changes the current shift alone. **Replay shift** and **Restart shift** keep the current timetable for practice.

Each variant changes platform assignments and meaningful passenger requirements, including destinations, step-free access and eligibility for a later train. The opening shift includes a second Eastport service, so “the first train” and “any train” can change whom the player helps first. A train's actual platform, visible sign and spoken announcement come from the same rule.

English announcements cover the opening service, platform changes, boarding and departures. The game ships local synthetic voice recordings and displays the latest announcement with a replay button. The station sound toggle controls both the recordings and effects.

## Reality check and approval

**Observed in the old build:** all original tests passed while the user found the route interaction too obvious. Correctness alone was insufficient evidence of game quality.

**Derived and tested in this slice:** identical input repetition produces no boardings on all three shifts. A precise state-aware policy wins. The final shift has both an early and a late viable required-rider plan. Waiting at the stale platform fails until the passenger is moved. Eight riders can board across a full browser run, including both extras.

**Unknown:** whether first-time players read the moving world quickly enough to keep retrying, and whether they reuse “step-free,” “first train,” and platform numbers outside these scenes. Clock values came from scripted routes and an exploratory browser run. They are not human-calibrated.

**Approval play:** watch the second-shift diversion and the final choice between saving Ren or starting Niko's connection. Evidence that would be persuasive is a voluntary second attempt with a changed route, pickup order or staging plan that the player can explain in their own words. If players instead wait for a stated path to copy or fail without knowing what changed, revise this slice before allocating work to the other seven entries.
