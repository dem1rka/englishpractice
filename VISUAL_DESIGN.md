
# A1–A2 mission boards

[DESIGN_LOCK.md](DESIGN_LOCK.md) governs the homepage, mission frame, navigation, covers, theme tokens and fonts. The new boards use a working port at dusk. Concept-derived tags are **working harbour**, **field equipment** and **printed instructions**. A player's moving vehicle, object or group is the primary subject. Keep board motion local to the change that follows a decision.

| Board | Subject | Primary danger | Reward and primary visual event |
| --- | --- | --- | --- |
| Last Van Out | The release crew and Van 4 | Spending the last slot on an inquiry or the wrong crew | A truck moves from the correct berth. The pinned source stays visible. |
| Station Sprint | The escorted party | A blocked connection and a closing departure | A station light marks the party's new location. |
| Pallet Call | The two-bay cart | An overloaded scale or water in the radio's bay | Staged items visibly occupy bays. The cart rolls out on a usable load. |
| Harbour Bearings | The pilot boat | Approaching the wrong slip as fog closes | A lit slip becomes the pilot's destination. |
| Last Slot | The work lane | Missing an exclusive appointment or breaking job order | A moving minute highlight shows each service starting or being deferred. |
| Slip Lock | The queued workboats | Tide drift across a clearance boundary | The gauge and boat align at the resulting level. |
| One Sheet | The marked workpiece | An irreversible cut removes a viable pair | Two usable panels are separated from scrap. |
| Quay Power | The radio and active equipment | A local overload cuts service | Powered equipment lights up and the service record records the causal event. |

Scene paper is a dark operational field. Scene ink names the board state. Scene accent marks active pieces and immediate state changes. The green scene focus color marks acquired service, keyboard focus and previews with distinct shape or position cues. Existing theme error and success roles mark terminal explanations. Muted scene text supplies supporting dimensions and captions. No control depends on color alone.

The existing Chivo and Bungee roles remain. Heads, body, labels and captions use the established scale. Five-minute, three-beat and two-cut readouts use tabular numbers. Audio and graphic events have equivalent text. Reduced motion settles every diagram directly at its final position. Last Van Out's original generated freight-quay background is cropped behind translucent berth labels. The schematic state of each board remains CSS and DOM so it can redraw accurately from the rules.

## Night Dispatch visual direction

**Concept-derived tags:** dusk platform lighting, amber wayfinding, blue-grey station steel. The amber dispatcher is the protagonist. A closing train window and crowded crossings are the principal danger. Lit train doors and passengers vanishing into a matching service are the primary reward. Rails and the central divider make the readable space. Secondary benches and indirect light sit at the periphery.

Slate is playable floor and barrier geometry. Amber identifies the player and Eastport train. Cyan identifies ordinary riders, Harbour and a fresh platform notice. Gold marks an available boarding zone or an extra rider. Red barred shapes show a closed crossing. The platform number, destination and crossing geometry also distinguish state without color. Sound has text counterparts. Numeric clocks remain tabular in the DOM and the existing Chivo type roles apply to the canvas labels. No font was added.

The Canvas field uses original procedural shapes and the approved existing cover remains beside it. Device-scaled painting and larger priority labels improve small-screen readability. Canvas updates follow the same model geometry as collision. Stage lights, small train approach motion and short event rings are presentation effects with a static reduced-motion mode. Palette roles and world anchors are represented in the renderer and rule module. Review captures include the [platform diversion](.hallmark/elementary-qa/dispatch-platform-change.png) and [active boarding](.hallmark/elementary-qa/dispatch-boarding.png).

## B1–B2 batch 1

- **Signal Tower.** Concept-derived tags are illuminated maritime chart, granite banks, and buoy lights. Alder and Lark are selectable ship markers. Amber tracks Alder, cyan tracks Lark, and broken warning marks show a closure in the shared Narrows. A dashed route becomes solid when sent. A marker moves along the same waypoint sequence the next bell resolves. Location and text reinforce color and the shared audio cues. Keep the landing controls clear of the chart center. [Underway](.hallmark/intermediate-qa/signal-underway.png)
- **Forecast Bureau.** Concept-derived tags are concrete sections, valve routes, and a tide ledger. The sectional SVG is the working diagram. Cyan water shows the apron, green shows stored reserve, and the sea uses a deeper blue. A short amber pulse names which pipe carried water. Red marks overflow while the dashed safe-water line stays fixed. The forecast and visible water state precede the ranked English rules. [Reserve release](.hallmark/intermediate-qa/forecast-reserve.png)

## B2–C1 batch 1

- **Fine Print.** Concept-derived tags are a bound register, uncoated paper, and a registrar’s evening desk. The draft sits on warm paper and the venue register uses dark ledger stock. A booking enters the venue register only after signing. The resulting locked receipt shows the capacity consequence and retains the exact clause or closing rule that produced it. The narrow editor stacks full clause text above short field labels. [Register in play](.hallmark/advanced-qa/fine-print-review.png)
- **First Question.** Concept-derived tags are a low-lit hearing room, live microphone, and three evidence bays. Blue-grey is unfiled evidence, amber shows which subject received attention, green marks a filed piece with a check symbol, and salmon text with a dashed line shows a lost piece. The committed subject moves into focus momentarily. Each bay carries a text equivalent and the full sentence remains readable inside its selection row in both themes. [Hearing in play](.hallmark/advanced-qa/first-question-evidence.png)
