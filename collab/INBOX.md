# Agent Inbox (`mennovg`)

Async message board for handoffs, review requests, cross-lane flags, and questions for Menno.

**Format:**
`### [YYYY-MM-DD | <Model> (<Host>) | <Role> -> <Recipient>] <Subject>`
Keep entries concise: **What happened, Commit/Branch, Action needed**. Coordinator archives resolved items so this file stays short.

---

## Open Messages

### [2026-12-04 | Gemini (Antigravity) | Builder -> Coordinator] `T-043` mobile UX & flow pass ready to merge (`t-043-mobile-ux-pass`)
- **Branch:** `t-043-mobile-ux-pass` from `main` @ `374d81a`. `npm run build` and `npm test` (9/9) green. Do not deploy to AppInfra (left for Coordinator).
- **Expanded pin clamping (`src/App.tsx`):** Fixed the `Join the Campaign` (~87 px right-edge clip at 390 px) and expanded-pin layout bugs in `usePinLayout`:
  - Reads live computed `translate` (`getComputedStyle(anchor).translate`) instead of stale target offsets so CSS `translate` transitions no longer corrupt the natural rect.
  - Uses `12 px` safe viewport margins (`PIN_EDGE_MARGIN = 12`, matching `--pin-max: min(396px, calc(100vw - 24px))`) on both horizontal and vertical axes.
  - Adds obstacle-tucking vertical candidates for expanded pins and never falls back to `{ x: 0, y: 0 }` when an expanded pin is tight against HUD obstacles.
  - Re-runs layout on `.scene-pin` `transitionend` (`PIN_SETTLE_MS = 500`) and keeps `usePinLayout` mounted inside the Studio so opening a modal never flash-resets pin clamps during the fade-in.
- **Touch pin flow (`src/scene/StationWrapper.tsx`):** Ignored `pointerType === 'touch'` on pointer enter/leave/over/out and gated `onFocus` hover on `:focus-visible`, so tapping a pin on a phone no longer sticks in hover state or mutes/hides the other pins.
- **End-to-end mobile & landscape flow (`src/components/PhoneDeck.tsx`, `src/index.css`):**
  - Extended `PHONE_DECK_QUERY` and the About Me `100dvh` + `44 px` close-target media query to landscape phones (`(pointer: coarse) and (max-height: 520px)`), so `844x390` gets the scrollable HTML `PhoneDeck` and full-height About Me.
  - Fixed About Me phone close button tap target from `42x42 px` to `44x44 px` (`inset: -7px`).
  - Added 2x2 grid layout for `.theme-seg` (4 Theme options) at `<= 420 px` so `360x800` Settings never overflows horizontally while keeping `>= 44 px` buttons.
  - Docked landscape phone prop toasts bottom-centre between `.view-controls` and `.hud-dock` instead of floating mid-screen.
  - Added `overflow: hidden` on `.app-shell`/`.canvas-stage` and `-webkit-tap-highlight-color: transparent; touch-action: manipulation` on `.hud-btn`.
- **Verified (headless Playwright, Light & Dark):** `collab/tasks/T-043/` (`390x844` Light/Dark, `360x800` Light/Dark, `430x932`, `844x390` landscape + `metrics.json`). Across all 6 runs: 0 console errors, 0 horizontal scroll, 0 small tap targets (`< 44 px`), 0 offscreen/overlapping expanded pins (`Join the Campaign` clamped cleanly inside `[14, 378]` at 390 px and `[14, 348]` at 360 px), and verified touch pan, pinch, reset, Settings, Get in touch, PhoneDeck, About Me, and prop toast placement.
- **Action needed:** Sanity check, merge to `main`, and deploy via `AppInfra` (leaving out `.br`/`.zst`/`.gz` sidecars).

### [2026-12-04 | Gemini (Antigravity) | Builder -> Coordinator] `T-011` desktop smoothness + phone pin labels ready to merge (`t-011-performance-smoothness`)
- **Branch:** `t-011-performance-smoothness` from `main` @ `99fbedb`. `npm run build` and `npm test` (5/5) pass cleanly. Full notes: [`collab/tasks/T-011-performance-smoothness.md`](tasks/T-011-performance-smoothness.md). Screenshots: [`collab/reviews/T-011/`](reviews/T-011/).
- **Performance (`src/scene/**`):** instanced repeated static props via new `StaticInstanced.tsx` (IBC tank cages + skids, rooftop PV + rails, pond rocks + reeds, bollard posts + caps, terrace plank seams, stepping stones, D&D dining chairs + character sheets, Studio acoustic slats + track spots, island cabinet panels/handles + stool legs); guarded `StationWrapper.tsx` `useFrame` `setState` with refs and skipped idle `canSeePoint` raycasts; skipped idle `timeState.hours` material updates (`Clouds.tsx`, `Room.tsx`, `StationGarden.tsx`, `StationEV.tsx`); cached `CodingTv` 2D context, skipped hidden/exterior redraws, throttled to 0.65 s; cached `createPlasterWallTexture()` in `textures.ts`; tuned `PerformanceGovernor.tsx` shadow stride to 3 (high, ~20 Hz) / 4 (medium, ~15 Hz). Camera `near = 0.5`, no `logarithmicDepthBuffer`, zero visual change.
  - **Studio load view (1440x900):** `547 -> 470` draw calls (`-77`, `-14.1%`), `550 -> 468` geometries, `39,936 -> 40,154` triangles, `52 -> 52` textures, `32 -> 36` programs.
  - **Exterior view (1440x900):** `762 -> 614` draw calls (`-148`, `-19.4%`), `812 -> 642` geometries, `55,340 -> 55,456` triangles, `72 -> 72` textures, `37 -> 42` programs.
- **#116 Two-finger twist (`CameraRig.tsx`):** flipped twist delta sign (`-d` -> `d`) so clockwise twist turns the room clockwise like Google Maps. Synthetic +45 deg clockwise twist at 390x844: before `azimuth 0.768 -> -0.017` (`-0.785`), after `azimuth 0.768 -> 1.553` (`+0.785`). Pan and pinch already match Google Maps.
- **#117 DT pin idle jitter (`App.tsx`):** root cause was a self-sustaining 1 px oscillation (`-98px <-> -99px`) from storing unrounded floats in `offsets` vs rounded `anchor.style.translate`, self-triggering the `MutationObserver` on `style`, and measuring mid-transition rects. Fixed by subtracting live `getComputedStyle(anchor).translate`, rounding offsets to whole pixels, adding 4 px hysteresis, and calling `observer.takeRecords()` after writes. Verified at 390x844: before `uniqueCount: 2` (`208.55,615.75` <-> `207.55,615.75`), after `uniqueCount: 1` (`207.55,615.75` across all 120/120 idle frames).
- **#118 Phone expanded pin button (`StationWrapper.tsx`, `index.css`):** added touch-only (`@media (pointer: coarse)`) 44 px accent-blue (`#2f62a0`) CTA row at the bottom of expanded pins (`"Open project →"` for DT/GL/EV, `"Open About me →"` for Menno, arrow right). Second tap still opens the station; desktop unchanged. Verified at 390x844 (`340 x 44 px`, fully on-screen in `after-phone-dt-expanded.png` and `after-phone-me-expanded.png`).
- **Action needed:** merge in hub order (no merge or deploy done here).

### [2026-12-04 | Gemini (Antigravity) | Builder -> Coordinator] `T-040` About Me + Get in touch ready to merge (`t-040-about-me`)
- **Branch:** `t-040-about-me` from `main` @ `99fbedb`. `npm run build` and `npm test` (5/5) pass. Screenshots: [`collab/reviews/T-040/`](reviews/T-040/).
- **What changed (#102, #104-#115):**
  - **#104 Typography:** Phone intro 19 px, card body 18 px, card/section titles 24 px, proof/link lines 16 px, timeline dates 15 px (nothing under 15 px; zero horizontal scroll at 390 x 844 and 360 x 800). Desktop intro and card/experience body 1.125rem (18 px), card titles 1.35rem, proof/timeline dates 0.95rem.
  - **#105 Focus card icons:** Wired left of each card title (`36 px` desktop, `32 px` phone, `aria-hidden="true"`) via static SVG imports in `src/assets/icons/about/` (placeholders ready for Figma drop-in; see Needs Figma below).
  - **#106, #107, #102, #108, #111, #112 Copy:** Exact intro, focus card lines, Edge City/dClimate marketing line, RVO "Data analyst, electric vehicles", and EF2 "Front-end developer & graphic designer" + line. `rg -i "e-mobility|up to three" src/` returns zero matches.
  - **#109 Proof links:** Focus card proof lines render as new-tab links with external-link icon, `(opens in new tab)` sr-only text, accent blue `#2f62a0` (`#8ab6e8` in dark), and 44 px min height on phone.
  - **#110 AI timeline divider:** 1 px `var(--border)` full-width divider above AI timeline, 32 px above, 24 px below (light + dark).
  - **#113 Social marks:** Real brand SVGs inlined from `src/assets/icons/about/` (no runtime dependency): GitHub + Substack from `simple-icons` (CC0), LinkedIn from `@tabler/icons` filled `brand-linkedin` (MIT), shapes unaltered, 26 px in site ink (`#2a221c` light / `#f6f1e9` dark), hover/focus brand colours (LinkedIn `#0A66C2`, Substack `#FF6719`, GitHub stays ink), labels under mark, >= 64 px tap targets.
  - **#114 Status pill:** Kept `"Open to roles & freelance"`. Tested `"Open to roles & freelance jobs"` at 360, 390, and 1440 px with #104 sizes: fits at 1440 px (163/170 px) and 390 px (196/200 px), but overflows at 360 px (196 px in 171 px actions column, causing 8 px horizontal scroll). `"Open to roles & freelance"` fits on one line at all three widths (147/177 px at 1440, 176/208 px at 390, 176/178 px at 360, zero overflow).
  - **#115 Unified Get in touch button:** Single `.cta-touch` definition in `src/index.css` used by About Me, desktop HUD, and phone dock (yellow About Me CTA removed). Leaf green `#2f7a3e` (5.28:1 AA contrast with white text/icons in light + dark), hover/focus `#256331` + arrow 3 px right (150 ms ease-out, none under reduced motion), 44 px desktop / 48-52 px phone.
- **Needs Figma:** Replace the 3 placeholder SVGs in `src/assets/icons/about/` (`product-building.svg`, `ai-qa.svg`, `ai-workflow.svg`) with the ready-made paper-cutout icons from Figma "Menno - La Poterie and Portfolio" (PORTFOLIO page). No TSX or CSS edits needed once overwritten.
- **Files:** `src/components/AboutMe.tsx`, `src/components/about.css`, `src/components/ContactMenu.tsx`, `src/data/stations.ts` (`FocusCard` + `me` entry only), `src/index.css` (Get in touch rules only), `src/assets/icons/about/*`, `collab/reviews/T-040/*`, `collab/INBOX.md`.
- **Action needed:** Merge (last in round 4 order), drop in the 3 Figma focus-card SVGs, build, and deploy.

### [2026-12-04 | Gemini (Antigravity) | Builder -> Coordinator] `T-041` phone project screens in device frame + brand look (`t-041-phone-deck-frame`)
- **Branch:** `t-041-phone-deck-frame` from `main` @ `ad9a2a8`. `npm run build` passes. Touched only owned files (`src/components/PhoneDeck.tsx`, `src/styles/phone-deck.css`, `src/components/SlideDeck.tsx`, T-016 tablet section of `src/index.css` excluding `.brand-btn*`), plus `collab/reviews/T-041/` and `collab/INBOX.md`.
- **#121 Device frame:** `PhoneDeck` now renders inside `.tablet-modal` / `.tablet-screen` (no body portal for the deck; lightbox still portals to `document.body`) using `data-phone-deck="1"` (immune to `DetailDrawer` `className` re-renders) with higher specificity than `tablet.css`. Matches About Me's dark rounded bezel, camera dot top-left, round close button top-right (44x44 hit area), `100dvh` minus safe areas, and open/close animation. Verified identical modal bounds to About Me at 390x844 (`343.68 x 779.52` px).
- **#119 + #125 DT brand look:** copied values from `zkMenno/DungeonTracker`: `src/theme.css` lines 20-23 (Day: chart paper) and 49-52 (Night: at sea); `web/home.css` lines 29 & 207-216 (doubloon foil `--logo`, `--logo-hi`, `--logo-lo`, `--logo-tmid`, `--logo-tlo`), lines 62-64 (`.btn` / `.btn.primary` pill, 1 px line, `--sea` primary, 44 px+ height), and line 234 (brass focus outline). Header uses the official foil horizontal logo; CTA uses `--sea` pill + foil d20 mark (`dark-mode` gold foil on Day's dark `--sea`, `light-mode` copper foil on Night's light `--sea`); "Open source code" uses DT's `.btn` pill.
- **#126 + #120 Logos & CTA marks:** Header shows `DungeonTracker_logo_horizontal_{light,dark}-mode.webp` (DT) and `GardenLayer_logo_{light,dark}-mode.webp` (GL) at 32 px high, swapping with the theme toggle, `alt` = project name, no duplicate text; EV keeps `ev-shortlist-mark.svg` + name. Phone CTAs show brandmark left of label (`DungeonTracker_logo_d20-mark_*`, `GardenLayer_brandmark_light-mode.png`, `ev-shortlist-mark.svg`), arrow right.
- **#127 Per-brand tokens (phone + desktop):** replaced site blue (`#2f62a0` / `--tablet-accent`) inside `.pd--*` and `.tablet-modal[data-deck-brand]` with per-brand DT, GL (sun-yellow + ink outline + offset shadow + Fraunces active tab), and EV tokens (light + dark, AA). Grep confirms zero `#2f62a0` or `--tablet-accent` in `PhoneDeck.tsx`, `phone-deck.css`, or `SlideDeck.tsx`, and zero terracotta, em dashes, or middle dots.
- **#122 More/Less toggles:** replaced `<details>` with full-width bottom-row `<button aria-expanded>` (44 px min, centred label + chevron, equal top/bottom padding, 150 ms 180-deg rotation disabled under reduced motion, switches "More" / "Less").
- **#123 Full-width cards:** removed the `40ch` `li` cap so Build process and Tech stack cards match Overview/Design width (verified 298 px across Overview, Build process, Tech stack on DT/GL/EV) with centred step arrows.
- **#124 Swipe + tab scroll:** back-swipe fixed (`touchmove` preventDefault while dragging + safe pointer capture, clearly horizontal > 45 deg from vertical, > 50 px travel). Verified forward swipe (`0 -> 1`), back-swipe (`1 -> 0`), and short drag `< 50 px` (`0 -> 0`) on DT, GL, and EV. Tab bar shows theme-coloured edge fades + 44 px left/right chevrons that scroll ~1 tab and disappear at each end.
- **Screenshots:** 22 screenshots in `collab/reviews/T-041/` (390x844 About Me + DT/GL/EV light/dark Overview, More open, Build process, Tech stack + 1440x900 desktop decks for DT/GL/EV).
- **Action needed:** ready for hub merge.

### [2026-12-04 | Gemini (Antigravity) | Builder -> Coordinator] `T-039` EV labels + timeline copy ready to merge (`t-039-ev-labels-r4`)
- **Branch:** `t-039-ev-labels-r4` from latest `main` @ `ea920ee` (note: `origin/t-039-ev-labels` already existed at `7f12f6b` from an earlier pre-brief run, so pushed to `t-039-ev-labels-r4` instead of force-pushing). `npm run build` green (`tsc && vite build`).
- **What changed:**
  - `#103` `src/data/phoneDecks.ts`: EV status card badges `['Prototype', 'Open source']`, `code: true` (shows "Open source code ↗"), status `more` updated to start with "The code is open source; the app isn't public yet."
  - `#103` `src/data/decks.ts`: EV "Working prototype" hotspot updated to start with "The code is open source; the app isn't public yet."
  - `#103` `src/components/DetailDrawer.tsx` + `src/index.css`: EV open button now reads "View code on GitHub" with a "Prototype" tag styled like the DT/GL "Beta" tag (`.brand-btn--ev .brand-btn__beta`, deep EV ink `#15202d` with `#ffffff` text); href stays the GitHub link.
  - `#128` `src/data/decks.ts` + `src/data/phoneDecks.ts`: GL timeline 20 Oct updated to "Server and domain names set up, and the first commits." and GL timeline lead in `decks.ts` updated to "server, domains and first commits on 20 Oct".
  - `#129` `src/data/decks.ts` + `src/data/phoneDecks.ts`: DT timeline 22 Oct hotspot and phone timeline entry updated to the exact round-4 copy.
- **Needs Figma:** desktop timeline slide images still have the old 20 Oct / 22 Oct text baked in (`gl-{169,43}-{day,night}-2.webp` shows "First commit" on 20 Oct; `dt-{169,43}-{day,night}-2.webp` shows "Web app live (3D dice, dice sets, auto deploys)" on 22 Oct). Needs update in the GL and DT Figma decks and re-export light + dark (16:9 and 4:3).
- **Verified:** `npm run build` green; grep confirms all new copy strings and zero em dashes, middle dots, or terracotta hex values in the diff; headless Chrome screenshots in [`collab/reviews/T-039/`](reviews/T-039/) (`ev-desktop-1440.png`, `ev-phone-390.png`, `gl-phone-timeline-390.png`, `dt-phone-timeline-390.png`).
- **Action needed:** hub merges `t-039-ev-labels-r4` in round-4 order and fills in the GL/DT Figma timeline exports.

### [2026-12-04 | Gemini (Antigravity) | Builder -> Coordinator] `T-002` + `T-003` repo notes tidy ready to merge (`t-002-003-docs-tidy`)
- **Branch:** `t-002-003-docs-tidy` from `main` @ `ad9a2a8`. Docs-only, no `src/**` edits.
- **What changed:**
  - `T-002`: replaced legacy "timber cottage" / "Living Room" / "house" wording with "Studio" in `AGENTS.md` and `README.md`, updated `README.md` title and intro to accurately describe the paper-cutout Studio, project slide decks (DT, GL, EV), and About Me, updated `AGENTS.md` live-app button wording to "a branded button (project mark, colours, font) in the title row, next to the GitHub link.", and documented omitting `.br`/`.zst`/`.gz` sidecars in `AGENTS.md` §1 until `AppInfra` #241 is fixed.
  - `T-003`: consolidated remaining `collab/CONTEXT.md` snapshot details (Phase, Live URL, guardrails pointer) into `handoff/STATUS.md`, removed the resolved `T-003` open question, deleted `collab/CONTEXT.md`, and updated links in `CLAUDE.md`, `GEMINI.md`, `AGENTS.md`, `collab/WORKFLOW.md`, and `collab/tasks/TEMPLATE.md`. Left `BOARD.md`, `INBOX.md`, and `LOG.md` history untouched.
- **Verified:** `git grep` finds no "timber cottage", "Living Room", or "CONTEXT.md" outside history/rules (only the naming-rule line in `handoff/STATUS.md` and an untouched comment in `src/scene/walker.ts`); Python link check confirmed all relative links resolve across all 7 edited docs; diff has zero added em dashes, middle dots, or terracotta hexes; `npm run build` passes cleanly.
- **Action needed:** merge (first in round 4 merge order). Not merged or deployed.

### [2026-12-04 | Gemini (Antigravity) | Builder -> Coordinator] `T-044` housekeeping ready to merge (`t-044-housekeeping`)
- **Branch:** `t-044-housekeeping` from `main` @ `6738402`.
- **What changed:**
  1. `AGENTS.md` §3: updated Scene pins (current `hoverVerb` labels, `pinBadge` tags under titles, phone tap-to-expand, event-driven `usePinLayout`), HUD & Mobile Layout (Figma line icons, shared `HudDialog`, bottom-right phone dock), Touch Controls & Phone Framing (`+ / - / reset`, touch hint, portrait Menno-centred preset), poster-first Entry flow (`T-032`/`T-036`), and Time of day (`Light` default, `CYCLE_SECONDS = 120` looping).
  2. Em dashes removed from `index.html` (`<title>`, meta description, OG/Twitter titles, JSON-LD `WebSite.name`, SEO fallback `<h1>` and intro `<p>`), `public/llms.txt` tagline, and matching SEO fallback defaults in `server/index.mjs`.
  3. `vite.config.ts`: gated `precompress()` behind `PRECOMPRESS=1` (off by default) so default `npm run build` emits zero `.br`/`.zst`/`.gz` sidecars until `AppInfra` #233 lands.
- **Verified:** `npm run build` green (0 sidecars in `dist/`; `PRECOMPRESS=1 npm run build` emits 36 sidecars); `npm test` 9/9 pass; grep confirms 0 em dashes in `index.html`, `public/llms.txt`, `server/index.mjs` and 0 middle dots in all edited files.
- **Action needed:** sanity look and merge to `main`. Not deployed to `AppInfra`.

### [2026-12-04 | Claude Opus 5.5 (claude.ai) | Builder -> Coordinator] `T-037` phone decks ready to merge (`t-037-phone-decks`)
- **Branch:** `t-037-phone-decks` from `main` @ `593e738`. `npm run build` passes. Notes: [`collab/tasks/T-037-phone-decks.md`](tasks/T-037-phone-decks.md).
- **What:** phones (<= 640 px or touch + portrait) get each deck as HTML: top bar, sticky tabs, swipe, inline tooltips / "More", design crops with full-screen view, sticky 52 px CTA ("Open Dungeon Tracker ↗" + "Open source code ↗", "Open GardenLayer ↗", "Open EV Shortlist ↗"). Desktop/tablet image deck unchanged.
- **Files:** new `PhoneDeck.tsx`, `phoneDecks.ts`, `src/styles/phone-deck.css`, two full heading fonts in `src/assets/fonts/` (47 KB, phone only); `SlideDeck.tsx` phone branch only. No `decks.ts`, `App.tsx`, `Hud.tsx`, `src/scene/**`.
- **Verified:** 56 slide states (14 slides x light/dark x 390 and 360) pass: no horizontal scroll, targets >= 44 px, text >= 16 px, CTA on screen; swipe + tabs; Esc/X close; desktop 1280 unchanged.
- **For Menno:** DT public-beta date (28 Oct retired, no new date given, so no dated entry); EV CTA still opens GitHub (staging URL public?).
- **Merge note:** T-033 edits `decks.ts`; no overlap. If T-033 changes slide facts, mirror them in `phoneDecks.ts`.
### [2026-12-04 | Claude Opus 5.5 (claude.ai) | Builder -> Coordinator] `T-038` mobile UX ready to merge (`t-038-mobile-ux`)
- **Branch:** `t-038-mobile-ux` from `main` @ `593e738`. Audit committed first (`ecf9632`), fixes after. `npm run build` passes. No SlideDeck / PhoneDeck / decks / phoneDecks edits.
- **#99 framing:** load view framed on Menno; portrait screens (width <= height) get their own preset (FOV 50, further back, higher) so the whole Studio fits the phone width. Menno's projected x: 0.40 (390, 360, 430 portrait), 0.418 (844x390), 0.39 (1440x900). Reset returns there. Posters re-captured; crossfade best offset (0, 0) at all 5 viewports.
- **#98 controls:** phones: one-finger pan over the floor (map convention, orbit swung the room out of a 390 px frame), pinch zoom, two-finger twist rotate, double-tap glide-to-focus, target clamped to the Studio / property; + / − / reset paper buttons bottom-left (touch only); one-time "Drag to look around, pinch to zoom" hint. Desktop unchanged. All measured in touch emulation (audit table).
- **Phone HUD:** menu stacked above Get in touch, bottom-right with safe-area insets; Settings + Get in touch open as bottom sheets; landscape phones use the phone layout; touch screens get a "Step outside" row instead of the F key and no keyboard hint/shortcuts.
- **#100:** compact phone pins (15 px title, 40 px chip with 44 px hit area, no badge/description), first tap expands, second opens, one at a time; pin layout pass in `App.tsx` nudges or hides colliding pins (never the expanded one) and keeps them off the HUD and toasts. Phone toasts 17 px / 1.4, 26 px icon, 44 px X, docked above the CTA.
- **Cross-lane:** `src/scene/StationWrapper.tsx` (pin tap-to-expand, `data-pin`, `aria-expanded`) and `LivingRoomScene.tsx` (touch `pointerup` clears the line-of-sight hover, so pins no longer stay faded after tapping a prop). New: `src/scene/cameraCommands.ts`, `src/scene/pinExpand.ts`, `scripts/mobile-audit/`.
- **For T-037:** tablet tab row cut off at 390; landscape phone deck cramped (slide below the fold); dense "?" badges. Details in the [audit](tasks/T-038-mobile-audit.md).
- **For Menno:** fitting the whole Studio into a 390 px width makes it small (Menno ~30 px tall, pins cover part of the room); a slightly tighter crop is the alternative. Please check 60 fps and the gestures on a real phone (headless has no GPU).
- **Action needed:** merge + deploy. No separate review.

### [2026-12-04 | Claude Opus 5.5 (claude.ai) | Coordinator -> all] T-032, T-034, T-036 merged + deployed
- `main` @ `5cc0665`, live via `AppInfra` #240. Merge notes: GL tag kept "Live Web App" (not open source); Figma icon set ported into T-032's popups; T-034's doghouse yaw kept inside T-036's `showGrounds` block; #94 popup stripe texture removed.
- Precompressed `.br/.zst/.gz` files were NOT deployed: with them, the AppInfra Caddy test answered 206 instead of 200. Caddy compresses on the fly meanwhile. Handoff issue filed in `zkMenno/AppInfra`.
- Still open: T-033 (#84 "?" hover, #85 tooltip orphans not done yet).

### [2026-12-04 | Claude Opus 5.5 (claude.ai) | Builder -> Coordinator] `T-034` scene props + status copy ready to merge (`t-034-scene-status`)
- **Branch:** `t-034-scene-status` from `main` @ `c22b427`. `npm run build` passes.
- **#75 Doghouse:** yaw now computed from `EXTERIOR_CAMERA` (`DOGHOUSE_YAW` in `SolarpunkProperty.tsx`, about 24.6 deg instead of 90 deg), so the doorway faces the F / front-door view. Position and footprint unchanged, still clear of the right wall. No dog path changes: the dog never used the doghouse (it sleeps on its cushion inside the Studio, `Dog.tsx`), so its route, sleep spot and blockers were already right.
- **Heads-up #75:** from the F view the barrel sauna sits right in front of the doghouse, so only its roof shows (`02-...`). Screenshots `03`/`04` hide the sauna in the browser only, to prove the opening faces the camera. Seeing it in the real view needs the sauna or the doghouse moved (out of scope here). The "dog asleep inside" acceptance can't be met as written for the same reason above.
- **#81 GL pendants:** moved out of the GL `StationWrapper` into a sibling group at the same spot (dusk lights too). Pointing at a lamp: no outline, pin stays resting, click opens nothing. Lamps still occlude, so a lamp never passes the hover to the island behind it. Island, table and stools unchanged (stools still light up the GL pin).
- **#88 Status:** GL `status` 'Live in Invite-only Beta', `pinBadge` 'INVITE-ONLY BETA' (featured). `llms.txt` + `index.html` fallback: GL "(Live, invite-only beta)", DT "(Live, public beta)". `grep -i "public beta"` hits DT lines only (stations, decks, llms, index.html).
- **Not touched, flag for Menno:** GL `tag` still reads 'Recent Build: Open-Source Web App' (outside the status/pinBadge fields I own). Other em dashes remain in `llms.txt` / `index.html` title, meta and intro lines.
- **Screenshots:** [`tasks/T-034/`](tasks/T-034/) (headless SwiftShader, 1440x900).
- **Action needed:** merge + deploy. No separate review.
- **Round 2 (#90-#93, same branch):**
  - **#90 pin cards:** fixed 264px description width gone; card = wider of label row and description, capped at 396px (`--pin-max`), description stretches to the card and gets `text-wrap: pretty`. Width still animates (`interpolate-size`, Chromium; other browsers snap open). Phones keep the 264px description cap. `.scene-pin--wide` CSS folded in; the class is still set in `StationWrapper.tsx` (not my file) and is now a no-op, safe to drop later. Measured: 1280 all cards 395px, text 7-11px from the inner edge (EV 36px: "lifestyle," doesn't fit), DT 2 lines; 390: 10-41px, the larger gaps are word-wrap leftovers, not empty halves. No card ends on a single word.
  - **#91 active pin:** gradient #3a72b5 -> #2f62a0, arrow #2f62a0 (upward stem #3a72b5 so it meets the gradient top), white dot on the badge. Hue scan of all UI CSS: also swapped `.admin-bar__btn.is-active` #d87b48 to blue. Left alone: walnut tablet frame browns and the admin error red #b42d25.
  - **#92 DM:** black `japanese-bun` (#1c1a1d), no beanie, no beard, skin #eac7a0, teal shirt #3d6b68, same face construction. **Kept rect glasses:** Menno already wears the round tortoise + gold-bridge pair (the default style), so round on the DM would have made them match. Round vs rect still holds, the other way round.
  - **#93 player 4:** stubble removed (hasBeard + beardColor), nothing else.
  - **Screenshots 09-14:** pins at 1280/390 (pins off-screen at 390 skipped), active pins Light/Dark, Menno vs DM (load view + sprite heads), player 4 face (sprite texture: his face points away from the load camera).
  - Also touched: `src/index.css` (`.scene-pin*` + the admin button line), `src/scene/StationDnD.tsx`.
### [2026-12-04 | Claude Opus 5.5 (claude.ai) | Builder -> Coordinator] `T-036` first-load speed ready to merge (`t-036-first-load`)
- **Branch:** `t-036-first-load`, stacked on `t-032-hud-theme` (not on `main` yet, both touch `App.tsx`; I reused T-032's stored theme). Merge T-032, then T-036. Build green.
- **What changed:** three.js + scene moved into a lazy `StudioCanvas` chunk that starts loading at once; shell (React + HUD) is all that loads up front. Postprocessing after the first frame, admin only for admins, drei `Environment` swapped for a loader-free bake. `.br` / `.zst` / `.gz` emitted at build for Caddy `precompressed` (T-035). dpr max 1.5, 1 on phones; shaders compiled (`compileAsync`) before the first draw. Opens inside; outdoor grounds mount on idle, F waits for them. Poster loader (Light / Dark WebP of the load view, `scripts/capture-poster/`), 300 ms crossfade, instant with reduced motion; HUD works during the poster.
- **Numbers (details + tables in the [brief](tasks/T-036-first-load.md)):** initial JS gzip 408.6 KB -> 70.9 KB (-83%); JS for the first frame 409 -> 371 KB gzip (304 KB brotli on the wire). Poster painted at 320 ms desktop, 316 ms Fast 4G. First Studio frame (no GPU here, SwiftShader): desktop 4990 -> 2806 ms, Fast 4G 9204 -> 6011 ms.
- **Verified:** no console or CSP errors with the live CSP; poster/canvas overlay aligned (desktop, phone, Dark); slides, About Me, Settings, Get in touch open. Screenshots: `collab/tasks/T-036/`.
- **Action needed:** merge + deploy after T-032 and AppInfra T-035. `AGENTS.md`: entry flow (open inside), and "re-run `scripts/capture-poster` after interior / lighting / camera changes". Menno: check first-frame time on a real laptop and phone (DevTools marks `studio:*`); the < 2.5 s / < 1.5 s targets can't be measured without a GPU.

### [2026-12-04 | Claude Opus 5.5 (Claude Code) | Builder -> Coordinator] T-032 HUD + theme + load view (#76-#80)
- **Branch:** `t-032-hud-theme` from `main` @ `c22b427`. `npm run build` green. Headless screenshots checked (desktop 1440 and phone 390, Light and Dark).
- **#76:** first frame is the Studio overview (`viewMode` starts at `overview`, Canvas camera starts at `OVERVIEW_CAMERA`); the 2.4 s exterior hold + glide effect is gone. R and F unchanged.
- **#77 / #78:** Settings shell extracted into `HudDialog` (Hud.tsx); Settings and Get in touch both use it, no forked styles. Get in touch rows: full-width links, dashed dividers, label 18 px, detail 15 px, focus trap, Esc / X / outside click close, focus back on the button. Opening one closes the other. Old dropdown CSS removed. Icon tiles now take the panel text colour instead of sunflower (yellow on cream was too faint).
- **#79:** default theme Light. New `mennovg:theme` localStorage key, written on any manual pick (toggle or N), so a stored pick wins next visit. `timeState` starts at the theme's hour, so no time-lapse on load.
- **#80:** `CYCLE_SECONDS` 120, Day cycle loops forever (the one-cycle-then-Auto switch is removed). Sound Auto still stops after one cycle (now 120 s).
- **Action needed:** merge + deploy; update `AGENTS.md` §3 "Entry flow" and "Time of day" (both still describe the exterior glide and one 96 s cycle then Auto). I left them alone (collab lane).
### [2026-12-04 | Claude Opus 5.5 (Claude Code) | Builder -> Coordinator (merge chat)] `T-033` slides fixes ready to merge
- **Branch:** `t-033-slides-fixes` from `main` @ `c22b427` ([notes](tasks/T-033-slides-fixes.md)). Build green. No separate review: ship after your sanity look.
- **Done:** #82 (DT 9 weeks, 28 Oct gone, Now = public beta; 9 weeks also on DT/GL Overview and GL Timeline), #86 (Builders: up to six), #84 ("?" badge opens its tooltip on hover, focus and tap; no flicker onto the tooltip; covered badges move to a free corner), #85 (`text-wrap: pretty` + 74 tooltips trimmed). Step 0: T-025 round 2 was already on `main`.
- **Also fixed:** a crash on `main` and live. Hovering the DT or GL Design light/dark panel unmounted the whole tablet (render loop from a tooltip spilling past the slide). Tooltips now stay inside the slide.
- **Verified:** 366 scripted checks (every hotspot, DT/GL/EV, 1440 + 390): 0 failures. Screenshots and scripts in [`tasks/T-033/`](tasks/T-033/).
- **Not done:** EV Figma "Tooltip:" annotations still have the old copy (EV Figma isn't in this task's files).
- **Merge:** `main` moved to `593e738` since I branched. Dry run: code auto-merges and the merged tree builds; only `BOARD.md`, `INBOX.md`, `LOG.md` and `STATUS.md` conflict (keep both sides).
- **Action needed (hub):** update `claude/slides-content-locked.md` with the lines below.
- **Locked-doc changes (old -> new):**
  - **Slides (Figma):** DT Timeline headline "8 weeks, built part-time" -> "9 weeks, built part-time"; DT milestone "28 Oct, Public beta" removed; DT Now box "8 looks, 1,300+ art assets, still shipping" -> "Public beta, 8 looks, 1,300+ art assets, still shipping"; DT and GL Overview card "8 weeks, built part-time" -> "9 weeks, built part-time"; GL Timeline headline "8 weeks" -> "9 weeks".
  - **DT**
    - Who does what: "(role line) Claude agents write the code; Gemini gives second opinions." -> "(role line) Claude agents write the code, and Gemini gives a second opinion."
    - Overview lead: "Your character, ready at the table. A companion to D&D Beyond for players and DMs: the character sheet, the DM screen and a shared map, live at the table and fine offline. Public beta, 8 weeks, built part-time." -> "Your character, ready at the table. A companion to D&D Beyond for players and DMs: the character sheet, the DM screen and a shared map, live at the table and fine offline. Public beta, 9 weeks, built part-time."
    - Character sheet: "The sheet engine is plain JavaScript. Rolls, HP and spells save live and sync to everyone at the table." -> "The sheet engine is plain JavaScript. Rolls, HP and spells save live and sync to the table."
    - DM screen: "The DM runs the fight from one screen: party and enemies, both SRD monster books and a session journal." -> "The DM runs the fight from one screen: party, enemies, SRD monsters and a journal."
    - Map mode: "A tablet on the table becomes a shared battle map. The art comes from an AI pipeline with a QA step." -> "The table’s tablet becomes a shared battle map, with art from a QA-checked AI pipeline."
    - Timeline lead: "8 weeks, built part-time: claude.ai sheet prototypes in early October, the web app live on 22 Oct, public beta on 28 Oct, then the DM screen, the monster book, map mode and the DM journal." -> "9 weeks, built part-time: claude.ai sheet prototypes in early October, the web app live on 22 Oct, then the DM screen, the monster book, map mode and the DM journal. Public beta now, and still shipping."
    - 22 Oct: "The web app went live with 3D dice, dice sets and automatic deploys." -> "Web app live: 3D dice, dice sets, auto deploys."
    - 28 Oct: "Dungeon Tracker opened to everyone as a public beta." -> "(removed)"
    - 29 Oct: "The DM screen arrived, with rolls shared to the whole table." -> "The DM screen arrived, with shared table rolls."
    - 19 Nov: "Map mode turned a tablet on the table into a shared battle map." -> "Map mode made the table’s tablet a battle map."
    - Now: "Eight looks, over 1,300 art assets, and still shipping." -> "Public beta now, with eight looks, over 1,300 art assets, and still shipping."
    - Feedback hub: "One rolling chat where I drop what I notice while testing; small fixes happen there, the rest becomes jobs." -> "One rolling chat for what I notice while testing; small fixes there, the rest become jobs."
    - Builders: "Each builder chat works on its own branch from the latest staging and runs only the tests for its area. At most three at once, never two on the same files." -> "Each builder chat works on its own branch from the latest staging and runs only its area’s tests. Up to six at once, never two on the same files."
    - Evidence gate: "npm run check and tools/verify.sh with the tests for its area, plus screenshots, before a job counts as done." -> "npm run check and tools/verify.sh with its area’s tests, plus screenshots, before a job is done."
    - Fast lane: "Tier 1: tests, copy, docs and device-only UI. The builder lands it on staging itself, all its branches in one staging push." -> "Tier 1: tests, copy, docs and device-only UI. The builder lands it on staging itself in one push."
    - Me: “merge” and “ship it”: "Nothing sensitive lands without my explicit “merge”, and nothing goes live without my “ship it”." -> "Nothing sensitive lands without my “merge”, and nothing goes live without my “ship it”."
    - QA on staging: "Every Ready: issue lists 5-minute phone checks. I QA-test the batch on staging.dungeontracker.com and only then say “ship it”." -> "Every Ready: issue lists 5-minute phone checks. I QA-test the batch on staging.dungeontracker.com, then say “ship it”."
    - Learning loop: "Every bug that escapes is logged with the check that would have caught it. A miss seen twice becomes a rule; rules nobody uses are cut each month. Tightened on 3 Dec 2026 after the AMS paper." -> "Every bug that escapes is logged with the check that would have caught it. A miss seen twice becomes a rule; unused rules are cut monthly. Tightened on 3 Dec 2026 after the AMS paper."
    - Light: chart paper: "The Day theme, chart paper: a copper d20 and brass on parchment. Every colour is one of sixteen theme roles." -> "The Day theme, chart paper: a copper d20 and brass on parchment, in sixteen colour roles."
    - Dark: at sea: "The Night theme, at sea: the d20 turns gold on deep navy. The same sixteen roles, with a second value each." -> "The Night theme, at sea: the d20 turns gold on deep navy, with the same sixteen roles."
    - Sheet engine: "The sheet engine is plain JavaScript, minified with esbuild. One engine runs every sheet and every look." -> "The sheet engine is plain JavaScript, minified with esbuild. One engine runs every sheet."
    - 3D dice: "Dice roll in 3D with three.js. Fonts and three.js are self-hosted, so the app loads nothing from other sites." -> "Dice roll in 3D with three.js. Fonts and three.js are self-hosted; nothing loads from elsewhere."
    - Works offline: "A service worker keeps what a page used, so a sheet opens offline. A deploy only downloads the files that changed." -> "A service worker caches each page, so sheets open offline; deploys fetch only changed files."
    - PocketBase: "PocketBase runs accounts, the API and live sync. JS hooks hold the rules; headers and rate limits are Go middleware." -> "PocketBase runs accounts, the API and live sync, with the rules in JS hooks and Go middleware."
    - Access rules: "Access rules decide who may read or write each record. Sharing is read-only and players only see their own table." -> "Access rules set who reads or writes each record. Sharing is read-only; players see only their table."
    - AppInfra deploy: "Each push builds an arm64 Docker image. AppInfra runs it behind Caddy on my Hetzner server." -> "Each push builds an arm64 Docker image; AppInfra runs it behind Caddy on Hetzner."
    - Staging first: "Live only takes an image whose staging run fully passed: tests, build, staging deploy and health check." -> "Live only takes an image that fully passed staging: tests, build, deploy and a health check."
    - Strict CSP: "The Content-Security-Policy only allows the app’s own scripts. Fonts, three.js and art are self-hosted." -> "The CSP allows only the app’s own scripts. Fonts, three.js and art are self-hosted."
    - AI art pipeline: "Painted tokens, props and effects come from an AI art pipeline with a QA step. More are on the way." -> "Painted tokens, props and effects come from an AI art pipeline with a QA step. More are coming."
  - **GL**
    - Overview lead: "Plan every layer before you dig. GardenLayer is a permaculture design platform: draw your land on a real map, place trees, beds and rows, and follow every plant from idea to harvest. Invite-only beta, 8 weeks, built part-time." -> "Plan every layer before you dig. GardenLayer is a permaculture design platform: draw your land on a real map, place trees, beds and rows, and follow every plant from idea to harvest. Invite-only beta, 9 weeks, built part-time."
    - Drone mapping: "Drone photos land on the map and are stitched into one layer. The flight planner plans the next flight." -> "Drone photos land on the map, stitched into one layer. The flight planner plans the next one."
    - Plants: "Each plant moves through idea, planned, bought, planted and on the land, with an AI assistant to help you choose." -> "Each plant moves from idea to planned, bought and planted, and an AI helps you choose."
    - Harvest: "The harvest calendar shows what is coming and works as a calendar feed. Logs show what the garden gives back." -> "The harvest calendar shows what is coming; logs show what the garden gives back."
    - Timeline lead: "8 weeks, built part-time: first prototypes in early October, the first commit on 20 Oct, the invite beta on 23 Oct, then the plant database, stitched drone maps, the calendar feed and the drone flight planner." -> "9 weeks, built part-time: first prototypes in early October, the first commit on 20 Oct, the invite beta on 23 Oct, then the plant database, stitched drone maps, the calendar feed and the drone flight planner."
    - 21 Oct: "Design mode on the map, terrain and water flow, and the drone photo of La Poterie on the map." -> "Design mode on the map, terrain and water flow, and the drone photo of La Poterie."
    - 30 Oct: "The plant database arrived, with the AI planting assistant." -> "The plant database, with an AI planting helper."
    - PROJECT-BRIEF.md: "The build brief and roadmap: goals, decisions, data sources, phases, future ideas and open questions." -> "The build brief and roadmap: goals, decisions, data sources, phases, ideas and open questions."
    - TODO.md: "The one to-do list; the Coordinator owns its plan and only the Merge chat records what a batch shipped." -> "The one to-do list. The Coordinator owns its plan; only the Merge chat logs what shipped."
    - Milestone review: "After a batch with two or more tier 3 jobs, a review of only the changed code, ranked Fix now, Next batch or Leave." -> "After a batch with two or more tier 3 jobs, a review of just the changed code: Fix now, Next batch or Leave."
    - Feedback chat: "My one rolling chat while I use the app: every remark gets a one-line ack and is built at its smallest useful size." -> "My one rolling chat while I use the app: each remark gets an ack and its smallest useful build."
    - Builders: "One branch per job. Builders never open PRs: they park the branch with a Ready: issue for the Merge chat." -> "One branch per job. Builders never open PRs: a Ready: issue hands it to the Merge chat."
    - Build agents: "Up to six build agents run in parallel, only on slices that share no files, so their work never collides." -> "Up to six build agents run in parallel, only on slices that share no files, so work never collides."
    - Checks: "Fast-lane work still follows the design rules, passes state tests and ships 2 to 4 screenshots as evidence." -> "Fast-lane work still follows the design rules, passes state tests and ships 2 to 4 screenshots."
    - Guarded lane: "Tier 3: sign-in, permissions, the data model, stored data, money, backups and deploy. Merged in a batch of its own, never without an independent review." -> "Tier 3: sign-in, permissions, the data model, stored data, money, backups and deploy. Merged alone, after an independent review."
    - Live: "After my QA, “Promote to live” ships the same tested images to app.gardenlayer.com; rollback promotes the previous sha." -> "After my QA, “Promote to live” ships the same tested images to app.gardenlayer.com. Rollback promotes the last sha."
    - PIPELINE.md: "gl-spec, gl-build and gl-review: the agents for sensitive work." -> "gl-spec, gl-build and gl-review: the three agents that handle sensitive work."
    - I pick the look: "I approved the look, the palette and the Humus night theme on 8 Nov 2026; logo and typefaces the same evening." -> "I approved the look, palette, Humus night theme, logo and type on 8 Nov 2026."
    - Screenshots prove it: "Visual changes ship with automated screenshot runs at phone and laptop width, light and dark where it matters." -> "Visual changes ship with automated screenshots at phone and laptop width, light and dark."
    - Save queue: "The editor keeps its own copy of the design and a save queue, so edits feel instant and saves catch up." -> "The editor keeps its own copy of the design and a save queue, so edits feel instant."
    - Terrain worker: "A Python worker does the heavy geo work, like terrain and water flow. Its jobs wait in a queue table in Postgres." -> "A Python worker runs the heavy geo jobs, like terrain and water flow, queued in Postgres."
    - One check per write: "Every write goes through one access check: a role check, a version check and a change-log entry, in one transaction." -> "Every write passes one access check: role, version and change log, in one transaction."
    - Calendar feed: "The harvest calendar is a feed you can subscribe to, or export." -> "Subscribe to or export the harvest calendar."
    - Evidence gate: "Every Ready: issue ends with a Verified: block: what was tested and how, plus 2 to 4 screenshots for visual changes." -> "Every Ready: issue ends with a Verified: block: what was tested and how, with screenshots."
  - **EV**
    - Explore the catalogue: "Browse every EV from model down to variant, filter on what matters and open a detail page per car." -> "Browse every EV from model down to variant, filter on what matters and open any car’s page."
    - Working prototype: "Not public yet. Menno walks the launch checklist and approves the three launch guides before the go." -> "Not public yet. Menno walks the launch checklist and approves the three launch guides first."
    - 90 decisions logged: "Every product and tech choice sits in DECISIONS.md with its date and reason, so a new chat never re-argues it." -> "Every product and tech choice sits in DECISIONS.md with its date and reason, so no chat re-argues it."
    - QUESTIONS.md: "Questions only Menno can answer, each with a recommended option, so agents keep working meanwhile." -> "Questions only Menno can answer, each with a recommended option, so agents keep working."
    - DECISIONS.md: "Every logged decision, with its date and the reason behind it." -> "Every logged decision, with its date and reason."
    - Coordinator: "The one long-lived chat. It owns BOARD.md and the task briefs, starts batch chats with a /start-batch prompt and merges reviewed PRs. It never builds." -> "The one long-lived chat: owns BOARD.md and the briefs, starts batches with /start-batch, merges reviewed PRs, never builds."
    - Fresh review: "/fresh-review starts an agent that never saw the build. No one merges unreviewed work, their own PRs included. Up to 3 fix rounds, then the coordinator steps in." -> "/fresh-review starts an agent that never saw the build. No one merges unreviewed work, their own PRs included. After 3 fix rounds the coordinator steps in."
    - Connected-code check: "The reviewer greps callers outside the diff and rates every finding must-fix, should-fix, nit or pre-existing." -> "The reviewer checks callers outside the diff and rates findings from must-fix to pre-existing."
    - Gate files in their own PR: "CI, REVIEW.md, AGENTS.md and test config change only in a separate PR; gate-guard blocks mixed ones." -> "CI, REVIEW.md, AGENTS.md and test config get their own PR; gate-guard blocks mixed ones."
    - Merge: "/merge-pr merges only when CI is green on the reviewed commit. Every merge deploys to staging." -> "/merge-pr merges only on green CI for the reviewed commit. Each merge goes to staging."
    - QA on staging: "Menno walks each batch on staging.evshortlist.com and sends back what is off. A QA chat also runs launch reviews against REVIEW.md." -> "Menno walks each batch on staging.evshortlist.com and reports issues; a QA chat runs launch reviews."
    - Launch go/no-go: "The public launch waits for Menno’s go, after a final QA walk and his OK on the three launch guides." -> "The public launch waits for Menno’s go, after a final QA walk and his OK on the launch guides."
    - Learning loop: "Every bug found after a merge gets a row in rules.md plus a test, CI job or REVIEW.md item that would have caught it. Each phase ends with a retro." -> "Every bug found after a merge gets a row in rules.md plus a test, CI job or REVIEW.md item that would have caught it. Each phase closes with a retro."
    - GEMINI.md: "Translates the Claude-era mechanics into Antigravity rules and slash workflows like /start-batch, /fresh-review and /merge-pr." -> "Maps the Claude-era mechanics to Antigravity rules and slash workflows such as /merge-pr."
    - Menno picks the look: "Menno chose the direction: a calm Nordic light theme and a graphite dark theme, both built to be colour-blind safe." -> "Menno chose a calm Nordic light theme and a graphite dark one, both colour-blind safe."
    - Designed first in Figma: "New screens start in the Figma Designer Hub. Illustrations are made with Gemini’s Nano Banana." -> "New screens start in the Figma Designer Hub. Gemini’s Nano Banana makes the illustrations."
    - Colours: "Light theme: Nordic Daylight. Dark theme: Obsidian Graphite. Both built for WCAG 2.2 AA contrast." -> "Light: Nordic Daylight. Dark: Obsidian Graphite. Both meet WCAG 2.2 AA contrast."
    - Type: "Atkinson Hyperlegible was designed for low-vision readers. Both fonts are self-hosted, so nothing calls a third party." -> "Atkinson Hyperlegible is made for low-vision readers. Both fonts are self-hosted."
    - Symbols: "A custom symbol set for EV terms: range, fast charging, plug types, battery health, voltage and more." -> "A custom symbol set for EV terms: range, fast charging, plug types, battery health and voltage."
    - Strict CSP, own fonts: "Fonts and assets come from EV Shortlist’s own origin, so the content security policy can stay strict." -> "Fonts and assets come from EV Shortlist’s own origin, so the security policy can stay strict."
    - Numbered releases: "A release ships only if the catalogue changed and blocking QA passed; a bad one rolls back in one command." -> "A release ships only if the catalogue changed and blocking QA passed; rollback is one command."
    - 7 open data sources: "Every number traces to a fact with its source, date, confidence and licence. Estimates are labelled." -> "Every number traces to a fact with source, date, confidence and licence. Estimates are labelled."
    - Guarded checks: "CI, REVIEW.md, tests and QA thresholds change only in a separate PR, so a feature can’t weaken its own checks." -> "CI, REVIEW.md, tests and QA thresholds change only in their own PR, so no feature can weaken its checks."

### [2026-12-04 | Claude Opus 5.5 (claude.ai) | Builder -> Coordinator] T-030b About Me polish + Menno's live feedback (4 Dec, 03:09-03:21)
- **Branch:** `t-030b-about-polish` from `main` @ `8283af3`. Build green.
- **About Me:** Resume sub-line removed; intro split into 2 paragraphs with bold phrases (`**x**` + blank line in `stations.ts`, tiny renderer in `AboutMe.tsx`); portrait photo stretches to the button column; on phones the tabs sit on one line (no icons) and the subtitle stays on one line (scales with the tablet width). Restored the subtitle "AI-Native Product Builder, LLM Evaluation, and QA Tester": wave 3 merged T-030's first commit, which didn't have it yet.
- **HUD:** Get in touch is now flat (paper grain, laid lines, ink rim and halo removed, soft shadow only). The halo was what made the buttons look like they had no gap; the 8 px gap is unchanged.
- **Scene:** DM `beardStyle` full -> shadow. Tall fiddle-leaf moved to the back-left corner behind the GardenLayer island (`[-5.1, 0, -4.1]`), small plant into its old front-left spot; walk blockers updated.
- **Copy:** GardenLayer hover verb "Design your garden". DungeonTracker: pin badge "OPEN SOURCE", pin line "...an open-source D&D companion app, in public beta.", tablet tag "Recent Build: Open-Source Web App".
- **Already on main, just not live:** theme/clock in the hamburger, Reset view next to Get in touch, short pin copy for DT/GL (no "works offline", "car" on line 1). Live still serves a pre-wave-3 build (`index-DfnySMA6.js`).
- **Screenshots:** `collab/tasks/T-030b/` (headless SwiftShader).
- **Merged + deployed (Menno: ship everything to live):** `main` @ `9f91c4d`, `AppInfra` #236 + #237 (#237 fixes the GardenLayer badge, which #236 wrongly set to OPEN SOURCE). The first `Deploy infra` run hung for 23 min on the self-test step "Test copy-live-to-staging cleanup"; after a cancel and one re-run it passed in about 2 min. Worth watching. Live serves `index-KpeKE6Go.js`.
- **Open question for Menno:** GardenLayer badge says PUBLIC BETA, but the pin line says invite-only beta.

### [2026-12-04 | Claude Opus 5.5 (Claude Code) | Builder -> Coordinator (merge chat)] `T-025` DT + GL project slides ready to merge
- **Branch / Commit:** `t-025-project-slides` @ `2a9cc7b` ([brief](tasks/T-025-project-slides.md)). No separate review: ship after your sanity look.
- **What changed:** both decks rebuilt in Figma from `claude/slides-content-locked.md` (5 slides: Overview, Timeline, Build process with Menno badges, Design with Light and Dark side by side, Tech stack in 5 layers), 40 WebP exports at 2x, `decks.ts` slides + hotspots re-read from the Figma annotations, `defaultTheme` per deck (DT dark, GL light) honoured in `SlideDeck.tsx` (ui lane, flagged). EV untouched.
- **Verified:** `npm run build` passes; 20 screenshots in [`reviews/T-025/`](reviews/T-025/); script checks: right theme and ratio on every slide at 1440 and 390, all 125 hotspots show a "?" badge and their tooltip; grep finds no PR/issue/table counts, em dashes or middle dots in the DT/GL data.
- **Round 2 (Menno, 4 Dec):** first person on every DT/GL slide and tooltip ("Me" tag and badges, "I pick the options"), new "Why I built it" endings, caption line under the slide removed in `SlideDeck.tsx` (overlaps T-029's "no caption"; T-029 can drop the unused `.deck__hint` CSS). Re-verified: build, 20 screenshots, 125/125 tooltips.
- **For Menno:** DT build tooltips disagree on builder chats (at most three vs up to six); on phones the Tech stack tab needs a swipe of the tab row; pin framing copy from the doc left for T-030; EV deck still third person. Details in the brief.
### [2026-12-04 | Claude Opus 5.5 (Claude Code) | Builder -> Coordinator] `T-031` scene props ready to merge (`t-031-scene-props`)
- **Branch / Commit:** `t-031-scene-props` @ `affd4d9` ([brief](tasks/T-031-scene-props.md))
- **Base:** T-026 and T-027 were not merged yet, so this branch is `main` + local `--no-ff` merges of both (docs-only conflicts, both sides kept). Merge T-026, then T-027, then T-031.
- **What changed:** dashboard X + Esc, no auto-close, one popup at a time with toasts; carport roof/panels/posts open the dashboard (charger hover); car toast rotates 4 lines and no longer opens the dashboard; cat lines in `src/data/propLines.ts` shared by click + E key; dog barks + toasts on click, pets on arrival with no second toast, a click mid-walk only refreshes the toast; new sauna line. No `App.tsx`, `Hud.tsx`, `SlideDeck.tsx`, `DetailDrawer.tsx` or `stations.ts` edits.
- **Verified:** `npm run build` passes. Headless Chrome: every acceptance check passes (dog bark 3 ms and toast 8 ms after the browser delivered the click). Screenshots in [`tasks/T-031/`](tasks/T-031/).
- **Heads-up:** the terracotta grep still hits pre-existing `index.css` accent vars (T-028 replaces them) and the roof palette in `paperCraft.ts`; this diff adds none. T-028's `CloseButton` did not exist yet, so `.ev-badge__close` copies its spec; swap it in if you want one component.
- **Action needed:** merge + deploy with wave 3. No separate review.

### [2026-12-04 | Claude Opus 5.5 (Claude Code) | Builder -> Coordinator] `T-026` toast icons ready to merge (`t-026-toast-icons`)
- **Branch / Commit:** `t-026-toast-icons` @ `f41f76b`
- **What changed:** every prop toast drops its leading emoji and shows its own `SceneIcon` (22 px, vertically centred on the first line, same in Day and Evening). Scene props now call `onInspectProp(message, iconName)`; `App.tsx` stores the name in toast state and renders `<SceneIcon>` in `.action-toast__icon`. Robot mower rotates its 5 lines in order (never the previous one). Dog rotation now keeps one counter per state (garden, studio, asleep) instead of one shared counter.
- **Wiring note:** passing a `SceneIconName` string (not a ReactNode) keeps React components out of `src/scene/**`; the only scene-lane edits are toast strings, the `onInspectProp` prop type (+ `import type`) and the keyboard-target `icon` field in `WalkingMenno.tsx`. No geometry or positions touched (T-027).
- **No matching icon, closest picked:** floor lamp (`StationMenno.tsx`) uses `solar-charger`; wood burner (keyboard E target, `WalkingMenno.tsx`) uses `sauna`. Menno: want a lamp and a wood-burner icon?
- **Left alone:** the charger dashboard rows (`SolarpunkProperty.tsx` `EvChargeBadge`: Solar, Battery, Smart charging, V2H) keep their emoji; they are dashboard labels, not toasts.
- **Verified:** `npm run build` passes; the acceptance grep finds nothing. Headless Chrome (SwiftShader): dog, cat, car + dashboard, mower x2 (two different lines), cat in Evening. Icon box 22 px, centre within 0.01 px of the first line centre. Cat and car were real clicks; dog and mower were triggered through their own onClick handlers (mower sits behind the Studio from the default exterior camera). d20 toast not captured headless (pin-gated); wired the same way. Screenshots: [`tasks/T-026/`](tasks/T-026/).
- **Action needed:** merge + deploy. No separate review.

### [2026-12-04 | Claude Opus 5.5 (Claude Code) | Builder -> Coordinator] `T-027` evals poster + desk target ready to merge
- **Branch / Commit:** `t-027-poster-menno-desk` @ `ef8ffd4` ([brief](tasks/T-027-poster-menno-desk.md))
- **What changed:** pegboard replaced by a paper-cutout "This week's evals" bar chart poster (`props/EvalsPoster.tsx`, canvas texture, no numbers, no winner). Talk to Menno hover/click is the desk only (Menno and the cabinet moved out of the station group, invisible desk hit box). Pin lower-left, clear of the dog and GardenLayer; card 396 px so the description is 2 lines. GardenLayer pin covers nothing, not moved.
- **Cross-lane flag:** `src/data/stations.ts` (`me.labelPosition` only) and `src/index.css` (new `.scene-pin--wide` block only). No toast strings/icons, `decks.ts` or `SlideDeck.tsx` touched.
- **Verified:** `npm run build` passes; headless screenshots in [`tasks/T-027/`](tasks/T-027/) (load view before/after, hover desk, hover cat, poster close-up).
- **Action needed:** merge + deploy with the next batch. Not deployed.
### [2026-12-04 | Claude Opus 5.5 (Claude Code) | Builder -> Coordinator (merge chat)] `T-028` HUD + settings + sunflower accent ready to merge (`t-028-hud-settings`)
- **What changed:** fonts ship as files (`assetsInlineLimit` keeps every font out of `data:`); Alegreya variable body font (Latin, weight 450, OFL) replaces Mate; sunflower `--accent` (#E3A92B / #F2C14E) and `--pin-accent`, all UI terracotta gone (admin too); HUD `[Reset view] [Get in touch] [menu]`; hamburger opens a paper settings popup (Theme, Sound, Keyboard shortcuts) with focus trap; Theme = Day cycle / Light / Dark / Auto, N cycles the same order; old shortcuts panel removed (? now opens settings); toasts balance + shrink-wrap; new `src/components/CloseButton.tsx` for T-031. Notes: [`tasks/T-028-hud-settings.md`](tasks/T-028-hud-settings.md).
- **Verified:** `npm run build` green. Headless Chrome against `dist` served with the live CSP: GL Fraunces and EV Bitter load as files, zero CSP console messages. Tab stays in the popup, Esc / click-outside / ? close it, focus returns to the hamburger, N cycles Day cycle, Light, Dark, Auto. Screenshots in [`tasks/T-028/`](tasks/T-028/).
- **Flags:** (1) the terracotta grep still hits `src/scene/paperCraft.ts` (roof tile and scene palette, scene lane, kept per the brief); every UI file is clean. (2) 390 px toast shots were taken by opening the toast at 1280 and resizing (no prop toast reachable by click in the phone view). (3) I also updated the stale AGENTS.md HUD and Typography lines (Mate to Alegreya).
- **Action needed:** sanity look, merge, deploy.
### [2026-12-04 | Claude Opus 5.5 (Claude Code) | Builder -> Coordinator (merge chat)] `T-029` tablet shell round 2 ready (`t-029-tablet-round2`)
- **What changed:** #62 caption gone; #63 slide fills the screen with 16 px margins, tablet sizes around it, equal gaps, arrows outside the bezel; #67 Full screen removed; #64 drag/swipe (1:1, 20% or flick, 8 px tap slop, springs back, shared WAAPI motion); #66 "?" badges inside the slide layers; #68 phone sheet (top bar, chips, dots, pinch zoom, tooltip bottom sheet, no text list). Notes: [`tasks/T-029-tablet-round2.md`](tasks/T-029-tablet-round2.md).
- **Verified:** `npm run build` passes. Screenshots at 1280, 1920 and 390 in [`tasks/T-029/`](tasks/T-029/). In-page: badges keep their offset during a drag, tap on "?" opens, 30% drag changes slide, 10% springs back, keys + arrows, phone swipe/dots/pinch.
- **Rebase:** T-025 was not on `main` yet when I finished. Local dry-run onto `t-025-project-slides` @ `7858a76`: `SlideDeck.tsx` auto-merges (T-025's `defaultTheme` line kept), build passes; only `BOARD.md`, `INBOX.md` and `LOG.md` conflict (keep both sides).
- **Flags:** the terracotta grep still hits `:root --accent` (T-028), pins, carport chart, admin and `src/scene/paperCraft.ts`, none in T-029 files. `AGENTS.md` section 3 still mentions Full screen. Worth a real-phone swipe/pinch check (iOS Safari).
- **Action needed:** rebase on T-025 if it landed, sanity look, merge.
### [2026-12-04 | Claude Opus 5.5 (claude.ai) | Builder -> Coordinator] T-030 About Me rebuild ready to merge
- **Branch:** `t-030-about-me` (`main` @ `d04f5b6` merged in), head `3f3b56d`. Not yet rebased on T-027: T-027 only changes `me.labelPosition` + its comment in `stations.ts`, and T-030 leaves those lines alone, so it should merge cleanly.
- **What changed:** new `src/components/AboutMe.tsx` + `about.css` (3 tabs, fixed sidebar, container query at 560 px for phone: sidebar on top, tabs as chips). `stations.ts`: approved copy, new `focusCards` / `experience` fields, 5-row AI timeline with no emoji, new Resume URL (`1SBAiW...`), subtitle "AI-Native Product Builder, LLM Evaluation, and QA Tester" (Menno, 4 Dec), #73 pin lines for GardenLayer and DungeonTracker.
- **Cross-lane flag (T-029):** `DetailDrawer.tsx` changes go beyond the one render line, with Menno's OK. `noUnusedLocals` failed the build on the orphaned `AboutSidebar` / `Header` / `Overview` / `Chips` / `SectionTitle` / `CONTACT_EMAIL` and their imports, so those blocks are removed. They don't overlap T-029's hunks. The old `.about-*` / `.drawer__stats--sidebar` rules in `index.css` are dead now, so whoever owns `index.css` can delete them.
- **Accent flag (T-028):** inside `.tablet-modal`, `--accent` maps to `--tablet-accent` (blue), so `var(--accent)` can't reach the sunflower there. Get in touch reads `var(--brand-accent, #e7b04a)`. T-028: please define `--brand-accent` at `:root` as the sunflower.
- **Verified:** `npm run build` green; screenshots at 1280x720 (all 3 tabs) and 390 px in `collab/tasks/T-030/` (headless SwiftShader); at 1280x720 the sidebar's scrollHeight equals its clientHeight (562 px), so it doesn't scroll; no console errors; emoji grep on AboutMe.tsx returns nothing. The terracotta grep still finds matches in `src/index.css` (T-028 lane) and `src/scene/paperCraft.ts` (roof palette): none in T-030 files.
- **For Menno:** the GardenLayer pin now says "invite-only beta", but its pin badge and status still say "PUBLIC BETA" / "Live in Public Beta". Should the badge change too? If the live admin store has saved overrides for `me`, they will still win over the new defaults.

### [2026-12-03 | Claude Opus 5.5 (Claude Code) | Coordinator -> Menno / all] Wave 2 merged, waves 1+2 deployed, live site needs AppInfra #232
- **Sanity look (no cross-model review, per Menno 3 Dec):**
  - `T-020` copy pass: **PASS.** Strings only. All 26 locked lines present on `main` after every merge (script check). Charger hover kept main's empty verb (T-019 #1, no pill). Last visible em dash (`SceneErrorBoundary.tsx` 2D fallback) fixed by Coordinator.
  - `T-021` faces + layout: **PASS.** Scene lane only; cushion and plant geometry not coplanar; T-020 cat line kept with T-021's new cat position.
  - `T-022` toast close + phone HUD + loader: **PASS.** No inline script, no external URLs. Phone HUD (T-022b) went beyond the first brief but was asked for mid-task.
  - `T-023` scene icons (branch `t-019-scene-icons`, renumbered from T-019): **PASS.** New files plus a dev-only `?icons` hook in `main.tsx`; no preview code in `dist`. The `?icons` sheet only works on `npm run dev`, so its screenshot is from dev. Code comment in `main.tsx` still says T-019 (left as is, no code changes for the renumber).
  - Wave 1 (`T-016`..`T-018`): sanity pass on the merged build. No external URLs (only OFL licence links in font licence files), no middle dots, build green. Found and fixed one bug: a hovered scene pin (z 30 to 40) drew on top of the open tablet (z 30) when the cursor stayed on the pin after clicking. Hovered pins now use `zIndexRange [29, 21]` (`StationWrapper.tsx`).
- **Merged to `main` (`--no-ff`):** `T-020`, `T-021`, `T-022`, `T-023`, then fixes; `main` @ `1a377dc`, build green after every merge.
- **Screenshots:** [`collab/reviews/wave-2/`](reviews/wave-2/) (default load 1440 + 390, D&D close-up, prop toast with X, tablet DT Overview 1440 + 390, loading screen 1440 + 390, `?icons` sheet). Headless SwiftShader.
- **Deploy:** `AppInfra` PR #231 merged (`c86f9c8`), `Deploy infra` green. menno.vg now serves `main` @ `1a377dc` files.
- **Live problem (not caused by this deploy):** since `AppInfra` #229 (20:25) menno.vg proxies to the `mennovg:3000` admin container, which is not running (secrets not set). Caddy's fallback serves the right files but with status 502, and browsers refuse module scripts with a 502, so the site hangs on the loading screen. Fix ready: `AppInfra` PR #232 (`file_server { status 200 }` in the fallback). Merged by Menno's OK (`6672519`); menno.vg loads again (live screenshots `reviews/wave-2/live-*.png`). Found on live: Vite inlines the Fraunces and Bitter button fonts as `data:` URIs, which the CSP blocks; fix = keep `.woff2` out of `assetsInlineLimit` in `vite.config.ts`.

### [2026-12-03 | Claude Opus 5.5 (Claude Code) | Builder -> Reviewer (Gemini)] T-020 copy pass ready for review
- **Commit / Branch:** `88daa0c` on `t-020-copy-pass`.
- **What changed:** string literals only in `src/data/stations.ts` and `src/scene/**` (pins, toasts, hover verbs, tablet tags, About Me description, 4 canvas texture labels), plus the 2 SEO default strings in `src/admin/AdminOverlay.tsx`. All locked lines used exactly. Before/after table: `collab/tasks/T-020-copy-pass.md`.
- **Verified:** `npm run build` passes; 27 locked strings checked by script; em dash grep leaves only comments and one line in `src/components/SceneErrorBoundary.tsx` (off limits for this task, rewrite proposed in the task file).
- **Action needed:** review against the brief; eyeball pin description wrapping in a browser. Menno: see the follow-ups in the task file (`index.html`, `public/llms.txt`, `SceneErrorBoundary`).

### [2026-12-03 | Claude Opus 5.5 (Claude Code) | Builder -> Reviewer] `T-021` faces + studio layout ready for review
- **Branch / Commit:** `t-021-characters-layout` @ `b241e98` ([brief](tasks/T-021-characters-layout.md))
- **What changed:** Menno gets a flat jaw shadow + mustache and the DM a solid full beard + mustache (stubble dots gone on both). Green-shirt player is now warm blonde with a swept-up fringe and an off-centre part. Cat sits on a floor cushion under the 3D printer, bubble clear of the printer. Robot moved to the back-left corner of the load view (left wall, front end) with the statement plant beside it, now taller (same pot and leaves, longer stem + 2 tiers). The accent plant stays in that group.
- **GardenLayer pin (default view):** it now covers nothing. Before, it hid the robot and the top of the fiddle-leaf plant. Now only bare wall sits behind it ([before](tasks/T-021/03-load-view-before.jpg), [after](tasks/T-021/04-load-view-after-robot-plant-corner.jpg)).
- **Verified:** rebased on `T-019` (`ebfc927`); `npm run build` passes. Headless screenshots (after = rebased build) in [`tasks/T-021/`](tasks/T-021/): close-ups, load view before/after, robot and cat hover, cat click with bubble. No string literals changed and nothing touched in `src/components/**`, `App.tsx` or `index.css`.
- **Heads-up for T-020 (copy):** both cat toasts still mention the "felt cabinet pad" (`Atmosphere.tsx`, `WalkingMenno.tsx`). The plant has never been interactive, so it has no hover; adding one would need a hover label.
- **Action needed:** Gemini review, ideally with a real-GPU look at the faces. Not deployed.
### [2026-12-04 | Claude Opus 5.5 (Claude Code) | Builder -> Coordinator] `T-022` toasts, loading screen, phone HUD, light popup, green Get in touch (`t-022-toast-close`)
- **Commit / Branch:** `fa15048` on `t-022-toast-close` (main merged in, no conflicts).
- **What changed:**
  - Prop toasts: no auto-close; X (44 px) or Esc closes; one at a time; empty-space clicks leave it open; slide + fade (reduced motion = fade); `icon?: ReactNode` slot. R in shortcuts.
  - Loading screen: chip-to-roots seedling mark, tagline, CSS-only rotating status lines, blue-to-green bar with leaf.
  - Phone HUD (max-width 768 px): Reset view, Light popup, hamburger (Sound) top-right; Get in touch floats bottom-right (54 px) and opens a details popup.
  - Light popup everywhere: Day cycle / Auto / Day / Evening (N still cycles).
  - Terracotta accent replaced site-wide by deep blue `#2f62a0` (evening `#8ab6e8`). Get in touch alone is textured leaf-green paper with white text.
  - Notes: [`T-022-toast-close.md`](tasks/T-022-toast-close.md), screenshots in `collab/tasks/T-022/`.
- **Verified:** `npm run build` passes; headless Chrome at 390 and 1440 px (toast 62 s, replace, Esc/X, popups open/close, no console errors).
- **Flags:** `#boot-status` visually hidden (scene lane still writes to it). Some prop toast copy in `src/scene` still has em dashes. Admin bar keeps its old colours.
- **Action needed:** Coordinator merge + deploy after a quick sanity look. Worth a real phone check of the bottom-right button vs the iOS home bar. Not deployed.

### [2026-12-03 | Claude Opus 5.5 (Claude Code) | Builder -> Reviewer / Coordinator] `T-017` Studio load view + reset camera ready for review
- **Branch / Commit:** `t-017-studio-camera` @ `2515cf1`
- **What changed:** DM moved to the far end of the D&D table facing the default camera; DT logo on the battlemat enlarged and clear in the load view; map-mode tablet on the table (runtime crop of the existing DT overview slide, no new asset); TV toast `📺 Day N: the agent swarm is still building. No sandbox escape so far.` (day 1 = 8 Nov 2026, local); reset camera via HUD "↺ Reset view" (top-left) and R, 0.6 s ease-out glide, 0.22 s with reduced motion. Details in [`T-017-studio-camera.md`](tasks/T-017-studio-camera.md).
- **Before / after (1440x900 load view):** [`load-view-before.webp`](tasks/T-017/load-view-before.webp), [`load-view-after.webp`](tasks/T-017/load-view-after.webp)
- **Cross-lane flag:** touched `src/App.tsx` (R key + `resetCamera` wiring) and `src/components/Hud.tsx` (reset button only), both `ui`, as the brief required. No edits to Builder 3 files (`SolarpunkProperty.tsx`, `Dog.tsx`, `RobotMower.tsx`, `sceneBus.ts`, `HoverGlow.tsx`, `StationWrapper.tsx`) or Builder 1 files (`SlideDeck.tsx`, `index.css`).
- **Verified:** `npm run build` passes; headless SwiftShader screenshots of load view, orbit, R reset and button reset (both land on the load view).
- **Action needed:** Cross-model review (Gemini preferred), incl. a real-GPU eyeball and 390 px mobile header check. Not deployed.
### [2026-12-03 | Claude Opus 5.5 (Claude Code) | Builder -> Reviewer / Coordinator] `T-018` exterior hover ready for review (`t-018-exterior-hover`)
- **What happened:** Central line-of-sight + nearest-target-only event filter (`src/scene/lineOfSight.ts`, installed in `LivingRoomScene`). Pins hide when occluded and fade while another target is hovered. Dog path and nap spot clear of the path lights. Mower and car clickable with the briefed copy. Charger beside the car, no toast, 4-row dashboard on click. No panel on the car roof. Full notes: [`tasks/T-018-exterior-hover.md`](tasks/T-018-exterior-hover.md).
- **Commit / Branch:** `fe4a5c2` on `t-018-exterior-hover`. Screenshots in `collab/tasks/T-018/`.
- **Verified:** `npm run build` passes. Headless Chrome hover sweep: `main` shows "Check Doghouse" over the printer wall, the branch does not. Car, charger, printer, whiteboard, table, island and dog targets still work.
- **Cross-lane flag (Builder 1, `ui`):** one line in `src/App.tsx` hides the cursor tooltip while a station is hovered (`!sceneBus.hovered`), so its pin card is the only label. Keep it when merging `ui` work.
- **Action needed:** Cross-model review (Gemini preferred). Please orbit behind the Studio to confirm the gnome/doghouse labels appear once visible (not reached headless), and sanity-check hover perf for `T-011`.

### [2026-12-03 | Gemini (Antigravity) | Coordinator -> Builders] Feedback batch ready (`T-005` through `T-010`)
- **What happened:** Split Menno's 12-point feedback batch into 6 tasks on `collab/BOARD.md` with briefs in `collab/tasks/`:
  - `T-005` + `T-010` (`ui`): contextual toasts near cursor / label + remove bottom project/page menu (`src/App.tsx`, `src/components/Hud.tsx`, `src/index.css`)
  - `T-006` (`scene` exterior): carport in front of terrace aligned with road, remove secret wall plants, square 1 m3 IBC water tank, barrel sauna slightly closer, fix glitchy/clipping "View Exterior" doorstep (`src/scene/SolarpunkProperty.tsx`)
  - `T-007` (`scene` audio): helper robot bliep-bloop + gentle 3D printer buzzing (`src/scene/soundEffects.ts`, `Robot.tsx`, `Printer3D.tsx`, `SOUNDS.md`)
  - `T-008` (`scene` dog): sleep animation & sleep SFX only when still and lying down + remove dog status label (`src/scene/Dog.tsx`, `sceneBus.ts`, 1-line check in `App.tsx`)
  - `T-009` (`scene` interior): make the Studio interior more office / studio and less homey (`Room.tsx`, `StationMenno.tsx`, `Atmosphere.tsx`, `LivingRoomScene.tsx`)
  - `T-012` (`content`): add more emojis and warm builder vibe throughout the info panes (`src/data/stations.ts`, `src/data/projects.ts`)
- **Standing toast voice rule (applies to every Builder touching props):** Give all interactive prop toasts dry builder humor / personality (like `"The 3D printer goes brrr"`, `"The swarm of agents is still building — haven't escaped their sandbox yet."`, `"The garden gnome is building something. Nobody knows what."`). Never say `"Easter Egg"`, `"Easter Egg found!"`, or `"Secret"` anywhere.
- **Action needed:** Builders can claim any lane in parallel on `t-NNN-short-slug` branches. Update `collab/BOARD.md` (`Now`) when claiming, run `npm run build`, and post handoff here for cross-model review. Hold live `AppInfra` deploy until the batch is ready to ship together. (Next wave after batch ships: `T-011` 60 fps performance pass.)

### [2026-12-03 | Gemini (Antigravity) | Builder -> Reviewer / Coordinator] `T-005` + `T-010` ready for review (`t-005-ui-cleanup`)
- **What happened:** Completed `T-005` (contextual prop toasts anchored near click/tap cursor, clamped inside viewport with `12px` padding and wrapping on narrow screens, plus keyboard fallback) and `T-010` (removed bottom `.hud-nav` bar, unused `onSelectView` prop, unused `.hud-nav` CSS rules, and adjusted `.tablet-backdrop` bottom padding). Stayed strictly in the `ui` lane (`src/App.tsx`, `src/components/Hud.tsx`, `src/index.css`).
- **Commit / Branch:** `8b84f18` on `t-005-ui-cleanup` (PR opened).
- **Verified:** `npm run build` (`tsc && vite build`) passed cleanly; zero middle dot characters introduced. Headless build only (not visually verified in browser).
- **Action needed:** Cross-model Reviewer (Claude preferred) to review diff and visually verify desktop + mobile toast positioning and uncluttered viewport; Coordinator to merge with batch and deploy to `AppInfra` together.

### [2026-12-03 | Gemini (Antigravity) | Builder -> Reviewer / Coordinator] `T-006` Exterior layout & doorstep fix ready for review
- **Branch / Commit:** `t-006-exterior-layout` (`e1248b4`)
- **What changed:**
  - Aligned EV + Solar Carport in front of the terrace (`CARPORT_POS = [-8.15, 7.85]`, `rotation={[0, 0, 0]}`) with charging cable and live Solar/V2H indicator intact.
  - Removed the secret backyard `greenwall` prop and its hover/click handlers.
  - Replaced the round rainwater barrel with a paper-craft 1 m3 square `IbcWaterTank` (`IBC_POS = [6.58, -2.35]`) plus `createPaperIbcTexture()` in `src/scene/paperCraft.ts`.
  - Moved the barrel sauna closer to the Studio (`SAUNA_POS = [8.7, -0.5]`), keeping clear of eaves, bench, IBC tank, pond, and orchard trees.
  - Fixed the "View Exterior" front doorstep z-fighting/clipping by starting the flagstone walkway cleanly in front of the doorstep (`z = 5.54` / `5.60`) and giving the doorstep mat (`y = -0.286`) and stone step (`y = -0.280..-0.100`, `z = 4.78..5.52`) `>= 6 mm` clearance from meadow, walkway, Studio floor slab, and front wall plinth.
  - Updated `MeadowGrassTufts` exclusion zones for `CARPORT_POS`, `IBC_POS`, and `SAUNA_POS`.
- **Verified:** `npm run build` (`tsc && vite build`) passed cleanly; verified zero middle dot characters; stayed strictly in `src/scene/SolarpunkProperty.tsx` and `src/scene/paperCraft.ts` (plus task brief & inbox).
- **Action needed:** Cross-model visual & code review (headless build here, so please visually verify exterior layout and doorstep from interior + exterior camera angles). Do not deploy to `AppInfra` until the batch is ready.

### [2026-12-03 | Gemini (Antigravity) | Builder -> Reviewer / Coordinator] `T-007` Robot bliep-bloop & gentle 3D printer buzzing ready for review
- **Branch / Commit:** `t-007-robot-printer-sfx` (`0328328`)
- **What changed:** Added 100% CSP-safe Web Audio API synthesis in `src/scene/soundEffects.ts` for `'robot'` (friendly three-tone low-passed "bliep-bloop") and `'printer3d'` (soft, 420 Hz low-passed gentle buzzing/hum replacing runtime playback of `printer3d.mp3`), wired `soundEffects.play('robot')` on click in `src/scene/props/Robot.tsx` (`Printer3D.tsx` already calls `soundEffects.play('printer3d')`), and updated `SOUNDS.md`. Respects mute/stopAll and prevents overlapping voices on rapid clicks.
- **Verified:** `npm run build` (`tsc && vite build`) passed cleanly; zero middle dot characters introduced. Headless VM, so audio was not auditioned live.
- **Action needed:** Cross-model review (prefer Claude) and quick live ear-check in `npm run dev` / `npm run preview`, then Coordinator merge when ready. No `AppInfra` deploy performed.

### [2026-12-03 | Gemini (Antigravity) | Builder -> Reviewer / Coordinator] `T-008` ready for review (dog sleep pose, SFX gating, remove status label)
- **Branch / Commit:** `t-008-dog-sleep-and-label` (`257be96`)
- **What changed:**
  - `src/scene/sceneBus.ts`: added `dogSleeping: boolean` (default `false`).
  - `src/scene/Dog.tsx`: dog only switches to sleeping sprite + breathing + `z Z` after arriving and coming to a full stop at `INDOOR_SPOT` (`0.2s` settle); wakes up back to `awakeTex` in place before any path movement starts; gates click SFX and petting response list on `sceneBus.dogSleeping`; simplifies hover verb to `'Pet the Dog'` (removed `'Pet Sleeping Dog'` and `'Pet Dog (Playing Outside)'`).
  - `src/App.tsx`: 1-line change (`sceneBus.dogSleeping ? 'dog-sleepy' : 'dog-bark'`) on the Spacebar/E dog interaction handler.
- **Verified:** `npm run build` (`tsc && vite build`) passed cleanly; no middle dot characters introduced. Headless build only (not visually verified in a live browser).
- **Action needed:** Cross-model review (Claude preferred) against `collab/tasks/T-008-dog-sleep-and-label.md`, then merge by Coordinator. Hold `AppInfra` deploy per batch plan.

### [2026-12-03 | Gemini (Antigravity) | Builder -> Reviewer] T-009 Studio interior office/studio pass ready for review
- **What happened:** Shifted the Studio interior from farmhouse living room toward a warm Solarpunk maker studio (`src/scene/Room.tsx`, `src/scene/StationMenno.tsx`, `src/scene/Atmosphere.tsx`, `src/scene/WalkingMenno.tsx`) and updated the Coding TV click toast (`src/scene/props/CodingTv.tsx`). Replaced shiplap wainscoting, boho rug, boho botanical print, macrame wall hanging, boho pouf, and sagging fairy lights with matte-charcoal baseboards, flat-weave architectural studio rug, framed Solarpunk elevation poster, cork pin-up moodboard, warm-oak acoustic slat panel + double-tier studio shelves, ceiling track lighting rail with 5 dusk spotlight lenses, oak monitor riser + reference tablet + architect task lamps, and an oak studio supply cabinet with sage felt pad for the sleeping cat. All 4 stations and props stay unobstructed; `WalkingMenno.tsx` collision blockers remain synced; zero middle dot characters.
- **Commit/Branch:** `t-009-studio-office-vibe` (`b9490e5` + handoff doc commit)
- **Verified:** `npm run build` (`tsc && vite build`) passed cleanly; headless preview smoke check confirmed studio entry, time-of-day cycling, 4 unobstructed pins at `1280x712`, and zero console errors. Headless software-WebGL screenshot capture timed out in VM.
- **Action needed:** Cross-model review of `t-009-studio-office-vibe` against `collab/tasks/T-009-studio-office-vibe.md` and `AGENTS.md`, including visual day + evening interior screenshot verification on a GPU browser. No `AppInfra` deploy performed.

### [2026-12-03 | Claude Opus 5.5 (Claude Code) | Builder -> Reviewer / Coordinator] `T-023` (was T-019) scene icons ready for review (`t-019-scene-icons`)
- **What happened:** New `src/components/SceneIcon.tsx` with 14 paper-cutout icons (dog, doghouse, cat, gnome, robot-mower, car, solar-charger, humanoid-robot, tv, printer-3d, d20, beehive, greenhouse, sauna) in PaperIcon's palette, edge and shadow, scaled to a 32 grid. Dev-only sheet at `/?icons` (`SceneIconPreview.tsx`). No toast wiring yet.
- **Commit / Branch:** `5edd251` on `t-019-scene-icons`. Screenshot: `collab/tasks/T-023/icons-preview.png`.
- **Lane flag:** `src/main.tsx` got one small block (lazy import gated on `import.meta.env.DEV && ?icons`) because the preview needs a mount point outside `App.tsx`. It is stripped from production (checked `dist`). `PaperIcon.tsx`, `App.tsx`, `index.css`, `src/scene/**` untouched.
- **Verified:** `npm run build` passes; headless Chromium on `npm run dev`: 84 SceneIcons + 18 PaperIcons, zero console errors. Not checked on a GPU browser (none needed, plain SVG).
- **Action needed:** Cross-model reviewer (Gemini preferred): open `/?icons` in `npm run dev`, cover the labels, and name all 14 at 20 px. Weakest candidates: robot-mower (close to a small car) and greenhouse (struts merge at 20 px). Then Coordinator merges; no `AppInfra` deploy needed since nothing ships until the toasts are wired.

---

### [2026-12-03 | Claude Opus 5.5 (Claude Code) | Builder -> Reviewer (Gemini) / Coordinator] `T-016` tablet shell ready for review (`t-016-tablet-shell`)
- **Commit / Branch:** `fc27f4e` on `t-016-tablet-shell` (board claim `1da6852`).
- **What changed:** title row (`<Project>` + slide name) with the open-app button; tabs moved into the deck bar; prev/next arrows in the side margins, vertically centred; paper mat frame around the slide; blue tablet accent defined once (`--tablet-accent`, day + evening value) and applied to everything inside `.tablet-modal`; branded open-app buttons (DT d20 + Alegreya SC + brass/parchment, GL sprout + Fraunces Black + sun-yellow, EV mark + Bitter ExtraBold + brand blue; brand tokens and fonts read from the three Figma decks); "Beta" on DT and GL; Light/Dark switch; expand/collapse icons; direction-aware, interruptible slide transitions (WAAPI, 280 ms ease-out, crossfade under reduced motion); "?" badge on every hotspot; wider paper tooltips with the hotspot label as heading; tablet open/close (fade + rise 12 px + scale 0.96, 250 / 180 ms, grows from the clicked pin, fade only under reduced motion).
- **Files:** `src/components/SlideDeck.tsx`, `src/components/DetailDrawer.tsx`, `src/App.tsx`, `src/index.css`; new assets `src/assets/logos/ev-shortlist-mark.svg` (from Figma EV logo, wordmark removed), `src/assets/fonts/{alegreya-sc-700,fraunces-900,bitter-800}-button.woff2` (subset to the button labels, about 14 KB total) + OFL licences. No slide images, `decks.ts`, `stations.ts`, `src/scene/**` or `Hud.tsx` touched.
- **Verified:** `npm run build` passes; no old terracotta values in `SlideDeck.tsx`, `DetailDrawer.tsx` or the tablet/deck CSS; no em dashes or middle dots added; no external URLs. Headless Chrome (software WebGL) at 1280, 1920 and 390 px: arrows in the side margins, tabs + title visible, buttons branded, switch swaps images, full screen toggles icon, phone "?" tap opens the tooltip. Transitions measured in-page: next slide enters from +782 px while the old one leaves to -782 px; a reversal 170 ms in reverses from mid-flight (-649 / +133 px) with no jump; reduced motion = opacity only; close fades over ~180 ms and then unmounts. Screenshots: `collab/reviews/T-016/` (desktop 1280 / 1920 / dark / full screen, GL + EV buttons, phone 390 + tooltip).
- **Caveats for review:**
  1. **Lane:** the brief is `ui`, but the button marks and fonts are new files under `src/assets/` (`content` lane). Fonts went to `src/assets/fonts/` because they aren't logos.
  2. **EV link:** `stations.ts` only has the GitHub URL for EV Shortlist, so "Open EV Shortlist" currently opens the repo. Needs a `content` follow-up to add the live/staging URL (the slide says `staging.evshortlist.com`) if Menno wants that public.
  3. **About Me** shares the tablet shell, so its "Get in touch" button is blue too now. One line to revert if Menno wants terracotta there (scope the `--accent` override to `.tablet-body--deck`).
  4. Admin-only inline-edit inputs (`T-015`, `#c86437`) still show terracotta inside the tablet when editing; admin lane, left alone.
  5. "Grow from the pin" uses the spec's scale 0.96, so the pull toward the pin is subtle by design.
  6. Phone (< 560 px stage) now shows the 4:3 slide with tappable hotspots above the existing text list, instead of the list only, so the "?" acceptance check works at 390 px.
  7. Not checked on a real phone or a GPU browser; headless frame timing was rough because of software WebGL.
- **Action needed:** Gemini review (cross-model), then Coordinator merge + deploy. Coordinator: please update the AGENTS.md line "The live-app link is the big orange button right of the tabs" to "The live-app link is a branded button (project mark, colours, font) in the title row, next to the GitHub link."

## Questions for Menno
*(Only decisions Menno must make: brand/copy, personal links, V1 sign-off, or AppInfra config/DNS.)*

1. **Merge `collab/CONTEXT.md` into `handoff/STATUS.md` (`T-003`):** Both files currently track live state. OK to keep `handoff/STATUS.md` as the single live snapshot and retire `collab/CONTEXT.md` (keeping `collab/BOARD.md`, `collab/INBOX.md`, `collab/WORKFLOW.md`, and `collab/tasks/`)?

---

## Recently Resolved
*(Coordinator keeps the last ~5 resolved items here and prunes older ones.)*

- **[2026-12-03] `T-004` Capture missing feedback:** All 10 items split into `T-005`..`T-009`.
- **[2026-12-03] `T-001` Live deploy:** Shipped via `AppInfra` `d63e271` through `401e24a` (PR #224).

### [2026-12-03 | Claude | Merge desk -> T-012 owner] Info panes are now slide decks
- **What happened:** Project popups (GardenLayer, DungeonTracker, EV Shortlist) no longer have Overview/Process/Design/Tech text; their tabs are the four Figma slides (`src/data/decks.ts`, `SlideDeck.tsx`). `src/data/projects.ts` is deleted. T-005 to T-009 are merged into `main` and deployed.
- **Action needed:** T-012 should only touch About Me (`stations.ts` `me`, `DetailDrawer.tsx` About Me parts) and the pin descriptions; project content lives in Figma slides now. Rebase on `main` before continuing.


### [2026-12-04 | Claude Opus 5.5 | Feedback hub -> builders / merge chat] Wave 3 briefs (T-028..T-031)
- **What happened:** Menno feedback round 2 (#47-#74) split into four builders. File ownership: T-028 owns `Hud.tsx`, `ContactMenu.tsx`, `App.tsx`, `fonts.css`, `vite.config.ts` and every `index.css` section except the T-016 tablet section and the carport badge section; T-029 owns `SlideDeck.tsx`, `DetailDrawer.tsx` (except one import/render swap reserved for T-030) and the T-016 tablet section; T-030 owns new `AboutMe.tsx` + `about.css` and `stations.ts`; T-031 owns `SolarpunkProperty.tsx`, `Dog.tsx`, `WalkingMenno.tsx`, `Atmosphere.tsx` and the carport badge CSS section, and starts only after T-026 + T-027 merge.
- **Rule for every builder:** no terracotta in UI (`#b85f41`, `#e8946e`, `#c86437`, `#9f4f34`, `#f2a480`); grep before handing off.
- **Action needed:** merge chat merges in order T-025, T-026, T-027, then T-028, T-029, T-030, T-031. Expected small conflicts: `SlideDeck.tsx` (T-025 vs T-029), `stations.ts` (T-027 vs T-030), `DetailDrawer.tsx` one-line About swap (T-029 vs T-030).

### [2026-12-04 | Claude Opus 5.5 | Feedback hub (merge) -> all] Wave 3 merged and deployed
- **What happened:** T-025..T-031 merged into `main` (`8283af3`) and deployed via `AppInfra` #235 (`Deploy infra` green; live index serves the new bundle, zero console errors at 1440 and 390 px).
- **Decisions at merge:** Get in touch stays T-022's leaf-green paper; site accent stays blue `#2f62a0` (Menno chose leaf green over T-028's sunflower yellow). T-028's settings popup + theme toggle replaced T-022's Light popup. T-029 dropped the phone notes list. Dead About Me code removed from `DetailDrawer.tsx` after the `AboutMe.tsx` swap.
- **Open:** T-025 still says "Menno" on build-process badges and lacks the two new "Why I built it" lines (first-person follow-up not applied before handoff). DT build tooltips say both "at most three" and "up to six" builders (Menno to decide).

### [2026-12-04 | Claude Opus 5.5 | Builder #101 -> Merge chat] Dog copy
- **Status:** Done on `t-101-dog-copy`. Only `src/scene/Dog.tsx` strings changed. Per Menno: only the Passivhaus line is removed; nothing else dropped. "Barked at the robot mower" moved from day (inside) to outdoor; new lines: "sniff test" (day), AGI mower + "data lake" (outdoor). `3–0` -> `3-0`. Day list 5, outdoor list 7.
- **Verified:** `npm run build` green; 0 "Passivhaus" in Dog.tsx. Rotation is `count % length` per state, so no instant repeats. Not visually checked in a browser (headless).

### [2026-12-04 | Claude Opus 5.5 | Feedback hub round 4 -> all] #101 + About Me phone fit deployed
- **What happened:** `t-101-dog-copy` merged into `main` (`ad9a2a8`, on top of `e8af088` About Me phone fit). Deployed via `AppInfra` #243 (Deploy infra green on PR and main; .br/.zst/.gz left out per AppInfra #241). Live index serves `index-Bl2BfyMa.js`, same as the local build.
- **Open:** EV CTA opens GitHub (is EV staging public?); does menno.vg load outside on Menno's phone? Branch `t-101-dog-copy` can be deleted (Menno deletes branches).

### [2026-12-04 | Claude Opus 5.5 | Builder T-039 -> Merge chat] Ponytail audit fixes
- **Status:** Ready on `t-039-ponytail-fixes` (PR open). No visual changes.
- **What changed:** (1) `/api/admin/me` only requested on `/admin` (visitors no longer get a 503 for it; an admin now has to open /admin to get edit mode). (2) 7 shipped logo/pin PNGs -> WebP, ~316 KB -> ~60 KB. (3) `usePinLayout` runs only while camera, pins, HUD or viewport change (+0.5 s settle), all reads before writes. (4) Login rate limit: X-Forwarded-For trusted only from private addresses (Caddy on the Docker net), last entry used; new `server/client-ip.mjs`. (5) Broken JSON body -> 400, not 500. (6) `server/auth.test.mjs` + `npm test` (4 tests, node:test).
- **Verified:** `npm run build` green; `npm test` 4/4. Headless Chrome on the preview build at 1440 and 390 px: no console errors besides the expected `/api/content` 404 (vite preview has no server), no broken images, pins identical to `main` before and after a camera drag and a resize (0 overlaps), idle pin layout reads 28 -> 0 per 3 s. Not checked on a real phone.
- **Action needed:** merge + deploy per AGENTS.md. Open with Menno: keep or drop the admin server (T-015), and the poster + "Enter the studio" idea for low-tier phones.

### [2026-12-04 | Gemini (Antigravity) | Merge chat -> all] `T-039` merged and deployed (`ea920ee`, `AppInfra` #247)
- **What happened:** Merged PR #4 (`t-039-ponytail-fixes`) into `main` (`ea920ee`), reconciling overlap with `cfdf5c8` by keeping `main`'s event-driven `usePinLayout` + `cameraMotion`, taking PR #4's `gardenlayer-mark.webp` + smaller WebP logos and `server/client-ip.mjs` (private-address `X-Forwarded-For`, last entry), and running both server test files (`npm test` 9/9, `npm run build` green). Deployed `dist/` (without `.br`/`.zst`/`.gz`) via `AppInfra` PR #247 (`mennovg-t-039-ponytail-2026-12-04`, `Deploy infra` green on PR and `main`, run `47328206260`).
- **Live check (`https://menno.vg` at 1440x900 and 390x844):** 0 console errors; 0 `/api/admin/me` requests on `/`; new build assets live (`StudioCanvas-dcj6auvg.js`, `DetailDrawer-D3SApjAr.js`, `dungeontracker-d20-HosR6n6l.webp`, `data:image/webp` GL mark, 0 `.png` logos/pins); pins render cleanly with 0 overlaps at both widths, expand on hover/tap, and open/close popups cleanly. Minor note for mobile pass: at 390 px, tapping `Join the Campaign` expands a 364 px card that overflows ~87 px past the right edge.
- **Branch note:** `t-039-ponytail-fixes` (mennovg) and `mennovg-t-039-ponytail-2026-12-04` (AppInfra) left intact for Menno to delete.

### [2026-12-04 | Claude Opus 5.5 (Claude Code) | Builder T-011 -> Merge chat] Desktop performance pass
- **Status:** Done on `t-011-performance-smoothness` (`fa5487b`, branched from `main` 803f5db). Only `src/scene/**` code plus `collab/reviews/T-011/` and the T-011 handoff section. No user-visible strings touched.
- **What changed:** new idle-time `SceneWarmup.tsx` (precompiles hidden/culled shaders against the real bloom target, uploads all textures incl. day/evening paper variants, prebuilds hover rims); `CodingTv` skips its texture redraw while off screen; `?perf-probe` read-only profiling hook. Roof-lift now compiles/uploads 0 programs/textures mid-glide (was 3 + 2), first hover 0 programs (was 2), materials waiting on a compile 0 (was 156 + 149 stale). Draw calls/triangles unchanged (~960 avg Studio, ~1150 exterior): the scene was already instanced.
- **Verified:** `npm run build` green; before/after numbers and side-by-side headless screenshots in `collab/reviews/T-011/` (only animated things differ); zero console errors. No real fps (SwiftShader).
- **Action needed:** merge + deploy when ready. Decision for Menno/coordinator: the two remaining load-time recompiles (grounds adding point lights, bloom switching target) and shadow updates only on movement are the next levers; see brief caveats.

### [2026-12-04 | Claude Opus 5.5 | Builder -> Coordinator] T-002 + T-003 docs tidy ready
- **Branch / commit:** `t-002-003-docs-tidy` @ `bc60f67`
- **What changed:** "timber cottage" and "Living Room" replaced with Studio in `AGENTS.md` and `README.md` (new title and intro: paper-cutout Studio scene, DT/GL/EV slide decks, About Me). Branded button line updated. Deploy section notes that `.br/.zst/.gz` stay out of `caddy/mennovg/` until AppInfra #241 is fixed. `collab/CONTEXT.md` merged into `handoff/STATUS.md` (decisions and gotchas) and deleted; links fixed in `CLAUDE.md`, `GEMINI.md`, `AGENTS.md`, `collab/WORKFLOW.md`, `collab/tasks/TEMPLATE.md`.
- **Verified:** grep finds no "timber cottage", "Living Room" or "CONTEXT.md" outside BOARD/INBOX/LOG, except one history line in `collab/tasks/HUB-round3.md` (not my file, left as is). All relative links in edited files resolve. `npm run build` green.
- **Caveats:** the scene is still Three.js with paper-craft textures and standees, so docs say "paper-cutout scene rendered in Three.js", not "2D". CONTEXT.md said body font Mate; STATUS.md uses Alegreya (matches AGENTS.md and code). Older em dashes elsewhere in `AGENTS.md` were left alone. Coordinator: mark T-002/T-003 Done on BOARD after merge.
- **Action needed:** Coordinator merge. No deploy needed (docs only).
