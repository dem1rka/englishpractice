# Wordport design lock

**Approved visual baseline, 10 December 2026.** Apply this lock before changing a game. Gameplay rules, scenarios, board geometry and the order of play are open to revision. The approved homepage, visual language and shared presentation are the fixed reference.

## Identity and hierarchy

- Keep the **Wordport** name, square orange compass mark, Bungee wordmark and port-at-dusk setting. Preserve the existing beacon key art, its crop and dark edge treatment, and the Signal Tower entry in the lower-right of the hero. The art remains a dark scene in both themes. Existing cover art is the reference for any later in-game asset work.
- Keep the homepage composition in order: slab header, split banner, game library, level guide and compact footer. Keep “English is / a game.”, its sentence, the filled **Explore games** action and the quiet **Surprise me** action in their present hierarchy. The library retains the heading, search, level filters, live count and illustrated links with title, topic and tier. The first shelf is Station Sprint, Signal Tower and Fine Print.
- In game routes, retain the global header and footer, return to the library, mission identity and instructions, and a distinct play surface. On the play surface, place the immediate goal and actionable state before supporting explanation. Retain the visual vocabulary for help, correct/revealed/incorrect feedback and terminal results. A replacement mechanic may change what those states mean and where its own controls sit.

## Token contract

The effective definitions in [tokens.css](src/styles/tokens.css), [base.css](src/styles/base.css), [site.css](src/styles/site.css) and [game.css](src/styles/game.css) are authoritative. The first token block contains scaffold defaults. Use the later effective theme and media overrides when comparing captures.

| Role | Light | Dark |
| --- | --- | --- |
| Page / raised panel / recessed fill | `#f7f1e8` / `#fff9f0` / `#ebe0d4` | `#17121f` / `#211a2b` / `#2b2236` |
| Primary / secondary / muted text | `#251b2a` / `#443649` / `#625466` | `#faf0f2` / `#e7d8e5` / `#bcb0c4` |
| Main accent / on-accent | `#b6401a` / `#fff9f0` | `#ff925c` / `#271624` |
| Secondary accent / focus | `#4f6116` / `#91300d` | `#d1e87c` / `#e0f282` |
| Border / control border | `#ccbfc4` / `#8a7b8d` | `#42374c` / `#85758d` |

- Use bundled **Bungee 400** for the wordmark and hero display, including the restrained one-pixel CRT fringe on the hero title. **Chivo Variable** carries content, menu labels, controls, game headings and counters. The body baseline is 16 px at 1.55 line height, with 14 px controls and 13 px secondary metadata. Preserve the fluid headline and heading hierarchy. Counters use tabular figures where the existing components specify them.
- Reuse the 2, 4, 8, 12, 16, 24, 40, 64, 96 and 144 px spacing steps. Keep the **1328 px** centered container cap, responsive gutters, **24 px** effective wide grid gap and **16 px** narrow gap. Use **14 px** on outer panels and **8 px** on controls. Standard actions are 48 px high, searchable/filter controls at least 44 px and selectable option rows at least 46 px. Retain the filled primary, quieter outlined action, selected and disabled treatments and immediate keyboard focus rings.
- Keep the existing token pairs for success, error, tier badges and selection. Use labels, symbols or shape with color to carry game state. Keep Lucide line icons at the current weight and use the existing native control vocabulary where it fits.

## Themes, interaction and breakpoints

- Dark is first visit, light or dark persists under `wordport-theme`, and boot applies the saved mode before React renders. Keep the textual theme control and its icon accessible at all widths. The visible button label names the destination mode.
- The hash route contract is `#home`, `#library`, `#how-to-play` and `#game/<id>`. Preserve deep links, in-app back-to-library behavior, scrolling/focus on section navigation, the skip link and search with tier filters. Preserve the desktop header’s left brand, centered links and right-side theme action. The small header retains brand and theme while hiding the centered links.
- Catalogue is three columns wide, two at and below **62rem** and one at and below **34rem**. At **43rem** the hero stacks, the illustrations move below its copy, and header and library controls reflow. Container gutters are 24 px at **60rem** and 16 px at **40rem**.
- Game chrome has a **284 px** sidebar at wide widths, reduces to **220 px** at **65rem**, and collapses above the stage at **48rem** with compact cover and identity. At **35rem** dense evidence, orbit, circuit and verdict layouts can stack. Keep normal vertical page flow and avoid horizontal scrolling. Within this shell, later boards may introduce an intentionally different layout where their decisions need it.
- Motion is restrained: 120 ms eased transform for the primary button family and a one-pixel press. There is no entrance animation, idle dashboard motion or page transition. Preserve the reduced-motion override and instant focus styles. New gameplay feedback can use motion with a reduced-motion equivalent and enough time to read state.

## Visual evidence and acceptance

Playwright Chromium captured 48 source-state frames at 1 CSS pixel per screenshot pixel. See the [frame manifest](audit-baseline/manifest.json) for viewport, route, theme, scroll and setup, and the [overview contact sheet](audit-baseline/review-0-0.jpg) for comparison. The detailed before set is the preservation reference.

| Check | Baseline |
| --- | --- |
| Desktop composition and paired themes | [Dark, 1440 × 900](audit-baseline/home-desktop-dark.jpg), [light, 1440 × 900](audit-baseline/home-desktop-light.jpg) |
| Hero priority and width cap | [1280 × 800](audit-baseline/home-1280-dark.jpg), [1920 × 1080](audit-baseline/home-wide-dark.jpg) |
| Catalogue | [Desktop](audit-baseline/library-desktop-dark.jpg), [mobile](audit-baseline/library-mobile-light.jpg), [empty search](audit-baseline/library-empty.jpg) |
| Mobile theme pair | [Dark](audit-baseline/home-mobile-dark.jpg), [light](audit-baseline/home-mobile-light.jpg) at 390 × 844 |
| Game shell and feedback | [Desktop grid](audit-baseline/station-sprint-desktop.jpg), [mobile grid](audit-baseline/station-sprint-mobile-light.jpg), [success](audit-baseline/station-success.jpg), [error](audit-baseline/market-incorrect.jpg), [result](audit-baseline/zero-score-summary.jpg) |
| Dense narrow view | [Crossword, 320 × 760](audit-baseline/crossword-minimum-light.jpg), [Evidence and verdicts, 390 × 844](audit-baseline/echo-court-mobile-light.jpg) |

Before a gameplay release, compare the homepage and catalogue with these captures in both modes. Preserve above-fold headline, sentence and primary action at 1280 × 800, capped gutters at 1920, and theme, search, filters and navigation at narrow widths. Check game boards at 320 and 390 px for controls that can be reached and understood, including keyboard use. The existing long boards need vertical scrolling. For future boards, keep the goal, currently actionable controls and decision-critical state within easy reach.

The measured primary action ended at y=492 px in the 1280 × 800 fold. Playwright confirmed the skip-link focus target, guide heading focus, Surprise me and return-to-library routing, the two-column catalogue at 800 px and single column at 390 px. The primary action's computed transition went from 120 ms to effectively instant with reduced motion. [Shell probes](audit-baseline/probes.json)

Hallmark render sweep on this snapshot reported **0 FAIL, 0 REFLEX, 0 WARN**. The Playwright capture set had no horizontal overflow or page errors. The manual screen-read audit in [GAME_AUDIT.md](GAME_AUDIT.md) records gameplay readability issues separately from the approved identity.
