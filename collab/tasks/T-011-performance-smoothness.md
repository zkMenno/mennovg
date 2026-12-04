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
### Pass 2 (Round 4: instancing + #116/#117/#118 - Gemini / Antigravity, 2026-12-04)
- **Branch:** `t-011-performance-smoothness` (merged with Pass 1 `894f86e`)
- **Before metrics (1440x900 desktop, `?cam-probe` `renderer.info`):**
  - Studio load view: `547` draw calls, `39,936` triangles, `52` textures, `550` geometries, `32` programs, `dpr = 1`
  - Exterior view (`F`): `762` draw calls, `55,340` triangles, `72` textures, `812` geometries, `37` programs, `dpr = 1`
- **After metrics (1440x900 desktop, `?cam-probe` `renderer.info`):**
  - Studio load view: `470` draw calls (`-77`, `-14.1%`), `40,154` triangles, `52` textures, `468` geometries (`-82`), `36` programs, `dpr = 1`
  - Exterior view (`F`): `614` draw calls (`-148`, `-19.4%`), `55,456` triangles, `72` textures, `642` geometries (`-170`), `42` programs, `dpr = 1`
- **What changed:**
  - **Performance (`src/scene/**`):**
    - Added reusable `src/scene/StaticInstanced.tsx` and instanced repeated static props with zero visual change: IBC tank steel cages + pallet skids (`SolarpunkProperty.tsx`, -72 calls across 3 tanks), rooftop solar panels + rails (-22 calls), pond river rocks + reeds (-16 calls), solar path bollard posts + caps (-10 calls), terrace deck plank seams (-8 calls), stepping stones (-3 calls), D&D dining chairs + character sheets (`StationDnD.tsx`, -30 calls), Studio acoustic wall slats + track spots (`Room.tsx`, -22 calls), kitchen island cabinet panels/handles + bar stool legs (`StationGarden.tsx`, -11 calls).
    - `useFrame` & textures: guarded `StationWrapper.tsx` `setPinMuted`/`setPinSeen` with refs and skipped idle `canSeePoint` raycasts when the camera pose hasn't moved; skipped idle `timeState.hours` material updates in `Clouds.tsx`, `Room.tsx`, `StationGarden.tsx`, `StationEV.tsx`; cached 2D canvas context in `CodingTv.tsx`, skipped redraws when `!interactive`, `document.hidden`, or outside camera frustum, and throttled cadence from 0.45s to 0.65s; cached `createPlasterWallTexture()` in `textures.ts`; reduced shadow map cadence in `PerformanceGovernor.tsx` to 20Hz on high (stride 3) and 15Hz on medium (stride 4). Preserved `near = 0.5`, no `logarithmicDepthBuffer`, and existing `tierDpr` caps (1.5 high, 1.15 medium, 1 phone/low).
  - **#116 Two-finger twist (`src/scene/CameraRig.tsx`):** flipped twist delta sign from `-d` to `d` in `applyAxisAngle(THREE.Object3D.DEFAULT_UP, d)` so a clockwise screen twist orbits the camera CCW around +Y and rotates the room clockwise with the fingers (matching Google Maps). Pan and pinch already match Google Maps and were left untouched.
  - **#117 DT pin idle jitter (`src/App.tsx`):** diagnosed as a self-sustaining 1 px oscillation (`translate: -98px <-> -99px` on every frame) caused by three compounding bugs in `usePinLayout`: (1) `offsets` stored unrounded floats while `anchor.style.translate` wrote `Math.round()`, feeding a +/-0.45 px error back across the 0.5 rounding boundary; (2) writing `anchor.style.translate` triggered the `MutationObserver` watching `style` on `.scene-pin-anchor`, extending `settleUntil` forever; (3) reading `getBoundingClientRect()` during `transition: translate 0.16s ease` subtracted target offset instead of live rendered translate. Fixed by parsing live `getComputedStyle(anchor).translate`, rounding offsets to whole pixels before storing, adding 4 px hysteresis for valid existing nudges, and calling `observer.takeRecords()` after writes to drain self-mutations.
  - **#118 Expanded phone pin CTA (`src/scene/StationWrapper.tsx`, `src/index.css`):** added a touch-only (`@media (pointer: coarse)`) 44 px accent-blue (`#2f62a0`) button row at the bottom of expanded pins: `"Open project →"` (DT, GL, EV) and `"Open About me →"` (Menno), arrow right. Wrapped description + CTA in `.scene-pin__more-inner` so `0fr -> 1fr` collapses cleanly; desktop pins are unchanged and second tap anywhere on the expanded pin still opens the station.
- **Verified how:**
  - `npm run build` (`tsc && vite build`) and `npm test` (5/5) pass cleanly.
  - Headless Chrome (`?cam-probe`) before/after `renderer.info` and side-by-side 1440x900 screenshots (`collab/reviews/T-011/before-studio-1440.png`, `after-studio-1440.png`, `before-exterior-1440.png`, `after-exterior-1440.png`) confirm zero visual change.
  - Synthetic two-finger +45 deg (+0.785 rad) clockwise twist at 390x844: before `azimuth 0.768 -> -0.017` (`-0.785`), after `azimuth 0.768 -> 1.553` (`+0.785`).
  - DT pin (`[data-pin="dnd"]`) over 120 idle frames at 390x844: before `uniqueCount: 2` (`208.55,615.75` <-> `207.55,615.75`), after `uniqueCount: 1` (`207.55,615.75` on all 120/120 frames).
  - Expanded DT and Menno phone pin screenshots (`collab/reviews/T-011/after-phone-dt-expanded.png`, `after-phone-me-expanded.png`): both `340 x 44 px`, `#2f62a0`, exact copy, fully inside 390x844 viewport.
- **Caveats / follow-ups:**
  - Headless Chrome runs on SwiftShader (CPU WebGL), so real-GPU 60 fps pacing should be spot-checked on desktop/laptop hardware.
  - `?cam-probe` now also exposes read-only `rendererInfo()` on `window.__mennovgProbe` (zero overhead when `?cam-probe` is absent).

### Pass 1 (Idle-time warm-up - Claude Opus 5.5, 2026-12-04)
- **Builder:** Claude Opus 5.5 (Claude Code), 2026-12-04, branch `t-011-performance-smoothness`
- **Commit SHA:** `fa5487b` (code + evidence), handoff notes in `894f86e`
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
- **What changed:** new idle-time `SceneWarmup.tsx` (precompiles hidden/culled shaders against the real bloom target, uploads all textures incl. day/evening paper variants, prebuilds hover rims); `CodingTv` frustum visibility gate; `?perf-probe` read-only profiling hook.
- **Verified how:** `npm run build` green. Side-by-side headless screenshots `collab/reviews/T-011/side-by-side-{studio,exterior}.webp`. Zero console errors.

## Review (Reviewer — prefer different model family)
- **Reviewer:** ``
- **Reviewed SHA:** ``
- **Verdict:** ``
- **Evidence / notes:**
