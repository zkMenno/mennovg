# T-018 Exterior hover: line of sight, one label at a time, garden props

- **Lane:** `scene` (one flagged line in `src/App.tsx`, `ui` lane)
- **Builder:** Claude Opus 5.5 (Claude Code), 2026-12-03
- **Branch:** `t-018-exterior-hover`
- **Screenshots:** [`T-018/`](T-018/) (headless Chrome, SwiftShader WebGL, 1280x760)

## What changed
1. **Line of sight (central, `src/scene/lineOfSight.ts`):** installed as R3F `events.filter` from `LivingRoomScene` (`LineOfSightEvents`). R3F only raycasts objects with handlers, so walls never blocked a hover. The filter now raycasts the visible opaque scene too and keeps a target only if nothing opaque is in front of it. Glass, alpha-tested paper cut-outs, outline shells, glows and hidden helpers do not block. Opt-out: `userData.noOcclude = true` on a mesh or group.
2. **One label at a time:** the filter keeps only the single nearest visible target, and ignores 3D hits while the pointer is on an HTML overlay (pins). `StationWrapper` hides its pin when the camera cannot see the pin anchor (checked every 0.2 s via `canSeePoint`) and fades it out while another target owns the hover (`sceneBus.pointerOnTarget` / `sceneBus.hovered`). `App.tsx`: the cursor tooltip is suppressed while a station is hovered, because its expanded pin card already shows the label.
3. **Dog (`Dog.tsx`):** outdoor roam spots moved onto the walkway centre between the bollard rows, all trips pass through a walkway hub, and from 14:00 it naps at `AFTERNOON_REST` [2.0, 7.4] on the lawn. Every leg keeps >= 0.92 m from every bollard (checked numerically).
4. **Mower (`props/RobotMower.tsx`):** clickable, hover "Check the mower", toast "🤖 They gave me a frontier model. I mow grass.", HoverGlow + highlight outline.
5. **EV (`SolarpunkProperty.tsx`):** removed the dark roof slab on the car (read as a solar panel). The panels stay on the carport roof only. The charger post moved beside the front fender ([1.5, 0, 1.62]) with the cable rerouted to the charge port.
6. **Charger:** no text toast. A click opens the floating mini dashboard for 8 s: Solar kW, Battery %, Smart charging: on, V2H: standby (day) / active with kW to Studio (night).
7. **Car:** clickable, hover "Check the car", click shows toast "🚗 I love the smell of fresh self-driving data in the morning." plus the dashboard.

## Verification
- `npm run build` passes.
- Hover sweep of the default overview, `main` vs branch: `main` shows "Check Doghouse" over the 3D printer wall (14 grid points). The branch shows 0. Printer, whiteboard, table, island and dog targets still work.
- With settled hover, other pins are hidden (0 or 1 pin visible, the hovered station's own).
- Exterior: car and charger hover labels, car click shows toast + dashboard, charger click shows dashboard only.
- Dog seen on the walkway at 13:09 and on the lawn nap spot at 15:27.

## Not verified headless / for the Reviewer
- Orbiting fully behind the Studio to confirm gnome and doghouse labels appear once visible (my scripted drag did not reach the back). Expected to work: the filter only rejects occluded hits.
- The carport roof now hides the car from steep top-down angles (true line of sight). Flag if that feels wrong.
- Perf: the filter does one full-scene raycast per pointer event, only while the pointer is on a target. Worth a look in `T-011`.
