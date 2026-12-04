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
- **Builder:** Claude Opus 5.5 (Claude Code), 2026-12-04, branch `t-011-performance-smoothness`
- **Commit SHA:** `fa5487b` (code + evidence), handoff notes in the follow-up commit
- **How measured:** `collab/reviews/T-011/measure.mjs` on built `dist/`, headless Chrome + SwiftShader, 1440x900 at dpr 1, tier `high` (2048 shadow map, bloom on), theme pinned with N, numbers summed over every render pass in a frame (`?perf-probe`, new read-only hook in `src/scene/PerfProbe.tsx`). "Before" is `main` 803f5db plus only the probe. Raw JSON: `collab/reviews/T-011/{before,after}-metrics.json`.

| | Studio before | Studio after | Exterior before | Exterior after |
|---|---|---|---|---|
| Draw calls per frame (min / avg / max) | 776 / 963 / 1150 | 776 / 960 / 1143 | 966 / 1159 / 1352 | 966 / 1145 / 1359 |
| Triangles per frame (min / max) | 57.1k / 71.1k | 57.1k / 70.8k | 63.5k / 77.5k | 63.5k / 77.8k |
| GPU textures | 99 | 104 | 101 | 104 |
| Shader programs | 79 | 72 | 82 | 71 |
| Materials with no shader yet (compile on first show) | 156 | 0 | 43 | 11 |
| Materials with a stale canvas-target shader (recompile on next draw) | 149 | 0 | 77 | 0 |
| Visible Outlines shells / shadow casters | 128 / 370 | 128 / 370 | 152 / 389 | 152 / 389 |

- **Hitch numbers (GPU work that lands inside an interaction frame):** roof-lift (F) compiled 3 programs + uploaded 2 textures mid-glide before, 0 + 0 after. First station hover compiled 2 programs + built ~40 hull geometries before, 0 programs after (hulls prebuilt). Dusk switch: the 11 evening paper textures (road, forest cards, shore, 4 hill bands) are now drawn and uploaded in idle time instead of on the dusk frame.
- **fps:** not measurable here (SwiftShader renders about 1.2 fps). Draw-call min/max spread is the shadow pass (~370 calls) that `PerformanceGovernor` runs every 2nd frame.
- **What changed:**
  1. `useFrame` audit: no per-frame allocations or unguarded `setState` found. `Dog.tsx` / `WalkingMenno.tsx` only allocate when planning a new path; `StationWrapper` / `Dog` `setState` calls are change-guarded; Clouds, Atmosphere, StationFx, HoverGlow already reuse dummies. Left as is.
  2. Canvas textures: `paperCraft.ts` / `textures.ts` were already cached by key, `EvalsPoster` redraws once on font load. `CodingTv` redrew + re-uploaded a 640x360 mipmapped texture every 0.45 s even when off screen; it now skips while the screen mesh is hidden or outside the camera frustum (catches up the moment it is visible).
  3. New `SceneWarmup.tsx` (idle-time, once, after the grounds mount): compiles shaders for everything hidden or culled against the same target the frame really uses (bloom renders offscreen, so canvas-target variants would be wasted), uploads every scene texture plus both day/evening paper variants with `initTexture`, compiles the hover-rim shader and prebuilds the hover hull geometry for the four stations. `HoverHighlighter` now shares one module-level rim material so the warm-up can compile it.
  4. Instancing: trees, sunflowers, tufts, orchard and polytunnel hoops are already instanced. The largest remaining identical-mesh group is 24 tiny boxes; not worth the risk to the look. Not changed.
  5. dpr / shadows: already `min(native, 1.5)` on high, 1.15 medium, 1 on phones; shadow map 2048 high / 1024 otherwise; the governor steps down on slow frames. Raising dpr costs fill-rate, lowering it blurs, so left as is.
- **Verified how:** `npm run build` green. Side-by-side headless screenshots `collab/reviews/T-011/side-by-side-{studio,exterior}.webp` (plus raw `before-*/after-*.webp`): mean pixel difference 0.63 (studio) and 0.46 (exterior) on 0-255, 0.6% of pixels over 24; `diffmask-*.png` shows the differences are only animated things (standees turning, water ripples, fireflies, swaying flowers, the coding TV log). Hover rim still appears (42 hull meshes on a pin hover, same as before). Zero console errors in both runs.
- **Caveats / follow-ups:** Headless SwiftShader cannot give real fps or GPU timings, so this pass targets first-time hitches (shader compiles, texture uploads, hull builds) rather than steady-state cost, and the draw-call and triangle counts are effectively unchanged; the steady per-frame cost is dominated by ~800 opaque meshes, 128 to 152 visible Outlines shells (all on screen, so removing any would change the look) and the shadow pass every 2nd frame, which gives alternating heavy and light frames and is the next lever (update shadows only when the sun or a walker moved). The warm-up compile is one synchronous call in an idle slice; on browsers without `KHR_parallel_shader_compile` (Firefox, Safari) that slice can be long, but it runs only once, about 1.2 s after the grounds mount, and replaces compiles that would otherwise land on pan, hover or roof-lift frames. Two one-off recompiles remain at load and are not touched here: mounting the grounds adds point lights, which invalidates every lit program once, and the lazily loaded bloom switches the scene to an offscreen target. Mounting the grounds' lights from the start (or keeping bloom loaded before `compileAsync`) would remove both but touches load order (T-036) and `SolarpunkProperty.tsx`, so it is left for a decision. 11 materials still compile on the first exterior view (created by the view change itself); they reuse existing programs (program count did not rise). The `?perf-probe` hook also pins the quality tier so headless runs stay on `high`; it is inert without the query flag.

## Review (Reviewer — prefer different model family)
- **Reviewer:** ``
- **Reviewed SHA:** ``
- **Verdict:** ``
- **Evidence / notes:**
