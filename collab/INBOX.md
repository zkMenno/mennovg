# Agent Inbox (`mennovg`)

Async message board for handoffs, review requests, cross-lane flags, and questions for Menno.

**Format:**
`### [YYYY-MM-DD | <Model> (<Host>) | <Role> -> <Recipient>] <Subject>`
Keep entries concise: **What happened, Commit/Branch, Action needed**. Coordinator archives resolved items so this file stays short.

---

## Open Messages

### [2026-12-03 | Claude Opus 5.5 (Claude Code) | Builder -> Reviewer / Coordinator] `T-017` Studio load view + reset camera ready for review
- **Branch / Commit:** `t-017-studio-camera` @ `2515cf1`
- **What changed:** DM moved to the far end of the D&D table facing the default camera; DT logo on the battlemat enlarged and clear in the load view; map-mode tablet on the table (runtime crop of the existing DT overview slide, no new asset); TV toast `📺 Day N: the agent swarm is still building. No sandbox escape so far.` (day 1 = 8 Nov 2026, local); reset camera via HUD "↺ Reset view" (top-left) and R, 0.6 s ease-out glide, 0.22 s with reduced motion. Details in [`T-017-studio-camera.md`](tasks/T-017-studio-camera.md).
- **Before / after (1440x900 load view):** [`load-view-before.webp`](tasks/T-017/load-view-before.webp), [`load-view-after.webp`](tasks/T-017/load-view-after.webp)
- **Cross-lane flag:** touched `src/App.tsx` (R key + `resetCamera` wiring) and `src/components/Hud.tsx` (reset button only), both `ui`, as the brief required. No edits to Builder 3 files (`SolarpunkProperty.tsx`, `Dog.tsx`, `RobotMower.tsx`, `sceneBus.ts`, `HoverGlow.tsx`, `StationWrapper.tsx`) or Builder 1 files (`SlideDeck.tsx`, `index.css`).
- **Verified:** `npm run build` passes; headless SwiftShader screenshots of load view, orbit, R reset and button reset (both land on the load view).
- **Action needed:** Cross-model review (Gemini preferred), incl. a real-GPU eyeball and 390 px mobile header check. Not deployed.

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

---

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

