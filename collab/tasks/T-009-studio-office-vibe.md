# T-009 — Make the Interior More Office / Studio (Less Homey)

- **Status:** `next`
- **Lane:** `scene` (interior)
- **Owner:** *(unclaimed)*
- **Branch:** `t-009-studio-office-vibe`
- **Files expected to change:** `src/scene/Room.tsx`, `src/scene/StationMenno.tsx`, `src/scene/Atmosphere.tsx`, `src/scene/LivingRoomScene.tsx`, `src/scene/props/CodingTv.tsx`

## Goal
Shift the Studio interior from "cozy farmhouse living room" toward a sharper **Solarpunk maker office / design studio** feel — less homey domestic clutter, more purposeful creative studio / workspace energy — while preserving the warm Studio Ghibli paper-craft aesthetic and all 4 interactive stations.

## Acceptance Criteria
- [ ] Tone down overly domestic/living-room elements (e.g., boho jute pouf/homey lounge clutter, overly living-room decor) and replace or augment with studio/office touches (e.g., clean architectural shelving, tool/supply pegboard, notebooks/reference books, studio task lighting, drafting/prototyping accents, cleaner rug/floor zoning).
- [ ] **Coding TV toast copy:** Update `src/scene/props/CodingTv.tsx` (~line 187) toast to `"📺 The swarm of agents is still building — haven't escaped their sandbox yet."` (playful builder humor).
- [ ] Keep all 4 stations (`About Me` desk, `GardenLayer` workbench/island, `DungeonTracker` table, `EV Shortlist` whiteboard), the wood burner, analog wall clock, AI coding TV, 3D printer, helper robot, and dog bed intact and unobstructed.
- [ ] Keep `WalkingMenno.tsx` collision blockers synced with any furniture moved, added, or removed.
- [ ] Respect `AGENTS.md` §5: no coplanar faces / z-fighting (`>= 4 mm` spacing or `polygonOffset`), strict CSP, and no middle dot characters (`AGENTS.md` §7).
- [ ] `npm run build` passes cleanly, and visually verify interior screenshots (day + evening).

## Context & Constraints
- Menno's naming decision (`handoff/STATUS.md`): the space is always a **"Studio"** (`Solarpunk Maker Studio`), never a living room or cottage.
- Preserve the warm paper-craft Ghibli feel — "more office / studio" means cleaner maker-studio architecture and workspace props, NOT sterile corporate gray cubicles!

## Handoff Notes (Builder)
- **Commit SHA:** ``
- **What changed:**
- **Verified how:**
- **Caveats / follow-ups:**

## Review (Reviewer — prefer different model family)
- **Reviewer:** ``
- **Reviewed SHA:** ``
- **Verdict:** ``
- **Evidence / notes:**
