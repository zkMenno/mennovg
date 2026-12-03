# T-009 — Make the Interior More Office / Studio (Less Homey)

- **Status:** `in-review`
- **Lane:** `scene` (interior)
- **Owner:** `Gemini (Antigravity), 2026-12-03`
- **Branch:** `t-009-studio-office-vibe`
- **Files expected to change:** `src/scene/Room.tsx`, `src/scene/StationMenno.tsx`, `src/scene/Atmosphere.tsx`, `src/scene/LivingRoomScene.tsx`, `src/scene/props/CodingTv.tsx`
- **Files expected to change:** `src/scene/Room.tsx`, `src/scene/StationMenno.tsx`, `src/scene/Atmosphere.tsx`, `src/scene/LivingRoomScene.tsx`, `src/scene/WalkingMenno.tsx`, `src/scene/props/CodingTv.tsx`

## Goal
Shift the Studio interior from "cozy farmhouse living room" toward a sharper **Solarpunk maker office / design studio** feel — less homey domestic clutter, more purposeful creative studio / workspace energy — while preserving the warm Studio Ghibli paper-craft aesthetic and all 4 interactive stations.

## Acceptance Criteria
- [x] Tone down overly domestic/living-room elements (e.g., boho jute pouf/homey lounge clutter, overly living-room decor) and replace or augment with studio/office touches (e.g., clean architectural shelving, tool/supply pegboard, notebooks/reference books, studio task lighting, drafting/prototyping accents, cleaner rug/floor zoning).
- [ ] **Coding TV toast copy:** Update `src/scene/props/CodingTv.tsx` (~line 187) toast to `"📺 The swarm of agents is still building — haven't escaped their sandbox yet."` (playful builder humor).
- [x] Keep all 4 stations (`About Me` desk, `GardenLayer` workbench/island, `DungeonTracker` table, `EV Shortlist` whiteboard), the wood burner, analog wall clock, AI coding TV, 3D printer, helper robot, and dog bed intact and unobstructed.
- [x] Keep `WalkingMenno.tsx` collision blockers synced with any furniture moved, added, or removed.
- [x] Respect `AGENTS.md` §5: no coplanar faces / z-fighting (`>= 4 mm` spacing or `polygonOffset`), strict CSP, and no middle dot characters (`AGENTS.md` §7).
- [ ] `npm run build` passes cleanly, and visually verify interior screenshots (day + evening).

## Context & Constraints
- Menno's naming decision (`handoff/STATUS.md`): the space is always a **"Studio"** (`Solarpunk Maker Studio`), never a living room or cottage.
- Preserve the warm paper-craft Ghibli feel — "more office / studio" means cleaner maker-studio architecture and workspace props, NOT sterile corporate gray cubicles!

## Handoff Notes (Builder)
- **Commit SHA:** `b9490e5` (branch `t-009-studio-office-vibe`)
- **What changed:**
  - `src/scene/Room.tsx`: Replaced farmhouse shiplap wainscoting with matte-charcoal architectural baseboards (cleanly butted at the corner); replaced boho rug with a procedural flat-weave architectural studio desk rug; replaced boho botanical print with a framed Solarpunk studio elevation schematic poster; replaced macrame wall hanging with a matte-black framed cork pin-up moodboard (wireframe cards, palette swatches, brass pushpins); added a warm-oak vertical acoustic slat panel behind upgraded double-tier studio shelves (reference binders, archival box, storage tins, plant); added a matte-black ceiling track lighting rail with 5 angled brass-trimmed spotlight cans.
  - `src/scene/StationMenno.tsx`: Replaced the boho jute pouf with a compact oak & matte-black steel studio supply cabinet (brass-pull drawers + sage felt top pad at `y = 0.41` for the sleeping cat); added an oak monitor riser shelf, angled reference tablet stand, pen/stylus cup, stacked studio grid notebooks, and glowing dusk bulb in the architect desk lamp; refined the clickable floor lamp into a matte-black & brass studio architect task floor lamp.
  - `src/scene/Atmosphere.tsx`: Converted the 11 sagging Edison fairy string lights into 5 instanced warm studio track spotlight lenses aligned to the ceiling track cans; trimmed ceiling vines from 6 to 3 Solarpunk corner accents; updated sleeping cat click toast for the felt cabinet pad.
  - `src/scene/WalkingMenno.tsx`: Synced blocker comments and Spacebar cat interaction toast with the studio supply cabinet (footprint unchanged at `[-1.85, 2.6]`, `r = 0.36`).
  - `src/scene/props/CodingTv.tsx`: Updated Coding TV click toast to `"📺 The swarm of agents is still building — haven't escaped their sandbox yet."`.
- **Verified how:** `npm run build` (`tsc && vite build`) passed cleanly with zero errors; middle-dot scan across all modified files returned 0 matches; headless browser smoke check confirmed HTTP 200, studio entry, time-of-day cycling, 4 unobstructed station pins at `1280x712`, and zero console errors.
- **Caveats / follow-ups:** Headless software-WebGL screenshot capture timed out in the VM (`capturePage timed out`), so please visually inspect the interior in Afternoon (Day) and Evening modes on a GPU browser during review. No `AppInfra` deploy performed.

## Review (Reviewer — prefer different model family)
- **Reviewer:** ``
- **Reviewed SHA:** ``
- **Verdict:** ``
- **Evidence / notes:**
