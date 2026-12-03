# T-017 — Studio load view + reset camera

- **Status:** `in-review`
- **Lane:** `scene` (+ minimal `ui` wiring: `src/App.tsx` R key, `src/components/Hud.tsx` reset button only)
- **Owner:** `Claude Opus 5.5 (Claude Code)`, `2026-12-03`
- **Branch:** `t-017-studio-camera`
- **Files expected to change:** `src/scene/StationDnD.tsx`, `src/scene/CameraRig.tsx`, `src/scene/LivingRoomScene.tsx`, `src/scene/WalkingMenno.tsx`, `src/scene/props/CodingTv.tsx`, `src/scene/props/TableTablet.tsx` (new), `src/App.tsx`, `src/components/Hud.tsx`

## Goal
The first view on page load shows the D&D table properly (DM facing the camera, DT logo visible, a tablet with the battle map), and the camera can always be reset.

## Acceptance Criteria
- [ ] `npm run build` passes.
- [ ] Fresh load at 1440x900: DM visible facing camera, DT logo visible, tablet with map on the table.
- [ ] TV toast shows Day 26 on 3 Dec 2026 (day 1 = 8 Nov 2026, local time), no em dash.
- [ ] Orbit away, press R or the button: camera glides (~600 ms ease, shorter with reduced motion) back to the exact load view.
- [ ] No edits to Builder 3 files (`SolarpunkProperty.tsx`, `Dog.tsx`, `RobotMower.tsx`, `sceneBus.ts`, `HoverGlow.tsx`, `StationWrapper.tsx`) or Builder 1 files (`SlideDeck.tsx`, `index.css`).

## Handoff Notes (Builder)
- **Commit SHA:** `2515cf1`
- **What changed:**
  - `StationDnD.tsx`: DM + chair + DM screen + candle moved to the far (-x) end; DM faces +x (toward players and default camera), crest panel faces the camera. Battlemat and minis mirrored to x +0.18 so the screen sits clear of the mat. New `props/TableTablet.tsx` lies on the freed near end.
  - `textures.ts`: battlemat DT logo cartouche enlarged (456 x 88 px of 768, was 276 x 56) and the stream shortened to make room, so the logo reads from the load view.
  - `props/TableTablet.tsx` (new): paper-craft tablet, screen = runtime canvas crop of the map-mode thumbnail in `slides/dt-169-day-1.webp` (no new asset, 0 extra bytes). Layers 4 mm apart (table, body, screen).
  - `WalkingMenno.tsx`: Menno's D&D spot moved from (0.3, 1.45), where the DM now sits, to the front-left corner (0.25, 2.5); walk blockers split into table+players and DM+chair.
  - `props/CodingTv.tsx`: toast is now `📺 Day N: the agent swarm is still building. No sandbox escape so far.` with N from 8 Nov 2026 = day 1, local time, DST-safe (3 Dec 2026 = 26).
  - `CameraRig.tsx` + `LivingRoomScene.tsx`: new `cameraResetNonce`; reset glides with ease-out cubic in 0.6 s (0.22 s under prefers-reduced-motion) to the current view's preset.
  - `App.tsx` (ui lane, wiring only): `resetCamera` (R key + HUD). Inside the Studio it returns to the overview (closes an open station); in the exterior it returns to the exterior shot.
  - `Hud.tsx` (ui lane, reset button only): "↺ Reset view" button in the empty top-left header slot.
- **Verified how:** `npm run build` passes. Headless Chrome (SwiftShader WebGL) at 1440x900 against `vite preview`: load view shows DM facing camera, DT logo on mat, tablet with battle map (`T-017/load-view-before.webp` vs `T-017/load-view-after.webp`). Orbit away then R, and orbit away then the button: both land on the load view (pixel diff vs load view about 3/255 mean, remainder is the day-cycle lighting; orbited view diff was 75). Day counter checked in Node for 8 Nov (1), 3 Dec (26), across the March DST switch.
- **Caveats / follow-ups:**
  - R is not yet listed in the Hud shortcuts panel (brief said touch only the reset button in `Hud.tsx`). Suggest a one-line `<li><kbd>R</kbd> Reset camera</li>` by the `ui` owner.
  - Reset button uses inline `pointerEvents: 'auto'` because `index.css` is Builder 1's; a `.hud-reset` class could replace it later.
  - The blond near-side player slightly overlaps the d20 mark at the left end of the logo; the wordmark is clear.
  - Pre-existing console 404 on load (also on `main`), not from this task.
  - Not tested on a real GPU or mobile; reviewer please eyeball 390 px width for header crowding.
