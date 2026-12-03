# T-017 — Studio load view + reset camera

- **Status:** `now`
- **Lane:** `scene` (+ minimal `ui` wiring: `src/App.tsx` R key, `src/components/Hud.tsx` reset button only)
- **Owner:** `Claude Opus 5.5 (Claude Code)` — `2026-12-03`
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
- **Commit SHA:** ``
- **What changed:**
- **Verified how:**
- **Caveats / follow-ups:**
