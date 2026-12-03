# T-011 — Performance & Buttery-Smooth 60 fps Desktop Pass

- **Status:** `next` (**run AFTER `T-005`..`T-010` have landed and shipped**)
- **Lane:** `scene` (performance)
- **Owner:** *(unclaimed)*
- **Branch:** `t-011-performance-smoothness`
- **Files expected to change:** `src/scene/LivingRoomScene.tsx`, `src/scene/PerformanceGovernor.tsx`, `src/scene/SolarpunkProperty.tsx`, `src/scene/Room.tsx`, `src/scene/paperCraft.ts`, `src/scene/Atmosphere.tsx`, `src/scene/props/*`

## Goal
Profile and optimize the 3D scene so `menno.vg` runs buttery smooth (steady 60 fps, low GPU/CPU overhead, zero frame hitches on pan/zoom/hover/roof-lift) on desktop as well as laptops.

## Acceptance Criteria
- [ ] Profile before & after (draw calls, triangles, active shadow-casting lights, `useFrame` allocations, texture/canvas redraws, post-processing cost, `dpr`, and shadow map resolution) and record real numbers in Handoff Notes.
- [ ] Eliminate unnecessary per-frame work:
  - Audit `useFrame` hooks across `src/scene/**` for per-frame object allocations, React `setState` calls inside `useFrame`, or redundant matrix/material updates.
  - Audit draw calls and geometry instancing (trees, sunflowers, grass/tufts, rocks, fence/beds, `<Outlines>` overhead — `drei` `Outlines` duplicates geometry per mesh!).
  - Audit shadow-casting lights & shadow map size (`4096` soft shadows + multiple point lights/post-processing can tank fill-rate on high-DPI displays).
  - Audit `PerformanceGovernor.tsx` and `dpr` clamping (e.g. capping `dpr` cleanly on Retina/4K displays without losing sharpness).
  - Audit canvas texture generation (`paperCraft.ts`, `textures.ts`, `CodingTv.tsx`) to ensure textures are cached/throttled rather than redrawn every frame.
- [ ] Preserve the Studio Ghibli / Solarpunk paper-craft look and crispness (no blurry downgrade, no broken outlines or shadows, no coplanar z-fighting).
- [ ] No middle dot characters introduced (`AGENTS.md` §7).
- [ ] `npm run build` passes cleanly, with measurable fps / draw-call improvement documented.

## Context & Constraints
- **Ordering:** Do NOT start until `T-005` through `T-010` are merged to `main` and deployed, so we profile the final post-feedback scene rather than optimizing code that is mid-change.
- Keep `AGENTS.md` §5 constraints intact: camera `near = 0.5`, do not enable `logarithmicDepthBuffer`.

## Handoff Notes (Builder)
- **Commit SHA:** ``
- **Before metrics (draw calls / triangles / fps):**
- **After metrics (draw calls / triangles / fps):**
- **What changed:**
- **Verified how:**
- **Caveats / follow-ups:**

## Review (Reviewer — prefer different model family)
- **Reviewer:** ``
- **Reviewed SHA:** ``
- **Verdict:** ``
- **Evidence / notes:**
