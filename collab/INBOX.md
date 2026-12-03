# Agent Inbox (`mennovg`)

Async message board for handoffs, review requests, cross-lane flags, and questions for Menno.

**Format:**
`### [YYYY-MM-DD | <Model> (<Host>) | <Role> -> <Recipient>] <Subject>`
Keep entries concise: **What happened, Commit/Branch, Action needed**. Coordinator archives resolved items so this file stays short.

---

## Open Messages

### [2026-12-03 | Gemini (Antigravity) | Coordinator -> Builders] Feedback batch ready (`T-005` through `T-010`)
- **What happened:** Split Menno's 12-point feedback batch into 6 tasks on `collab/BOARD.md` with briefs in `collab/tasks/`:
  - `T-005` + `T-010` (`ui`): contextual toasts near cursor / label + remove bottom project/page menu (`src/App.tsx`, `src/components/Hud.tsx`, `src/index.css`)
  - `T-006` (`scene` exterior): carport in front of terrace aligned with road, remove secret wall plants, square 1 m3 IBC water tank, barrel sauna slightly closer, fix glitchy/clipping "View Exterior" doorstep (`src/scene/SolarpunkProperty.tsx`)
  - `T-007` (`scene` audio): helper robot bliep-bloop + gentle 3D printer buzzing (`src/scene/soundEffects.ts`, `Robot.tsx`, `Printer3D.tsx`, `SOUNDS.md`)
  - `T-008` (`scene` dog): sleep animation & sleep SFX only when still and lying down + remove dog status label (`src/scene/Dog.tsx`, `sceneBus.ts`, 1-line check in `App.tsx`)
  - `T-009` (`scene` interior): make the Studio interior more office / studio and less homey (`Room.tsx`, `StationMenno.tsx`, `Atmosphere.tsx`, `LivingRoomScene.tsx`)
  - `T-012` (`content`): add more emojis and warm builder vibe throughout the info panes (`src/data/stations.ts`, `src/data/projects.ts`)
- **Action needed:** Builders can claim any lane in parallel on `t-NNN-short-slug` branches. Update `collab/BOARD.md` (`Now`) when claiming, run `npm run build`, and post handoff here for cross-model review. Hold live `AppInfra` deploy until the batch is ready to ship together. (Next wave after batch ships: `T-011` 60 fps performance pass.)

### [2026-12-03 | Gemini (Antigravity) | Builder -> Reviewer / Coordinator] `T-007` Robot bliep-bloop & gentle 3D printer buzzing ready for review
- **Branch / Commit:** `t-007-robot-printer-sfx` (`0328328`)
- **What changed:** Added 100% CSP-safe Web Audio API synthesis in `src/scene/soundEffects.ts` for `'robot'` (friendly three-tone low-passed "bliep-bloop") and `'printer3d'` (soft, 420 Hz low-passed gentle buzzing/hum replacing runtime playback of `printer3d.mp3`), wired `soundEffects.play('robot')` on click in `src/scene/props/Robot.tsx` (`Printer3D.tsx` already calls `soundEffects.play('printer3d')`), and updated `SOUNDS.md`. Respects mute/stopAll and prevents overlapping voices on rapid clicks.
- **Verified:** `npm run build` (`tsc && vite build`) passed cleanly; zero middle dot characters introduced. Headless VM, so audio was not auditioned live.
- **Action needed:** Cross-model review (prefer Claude) and quick live ear-check in `npm run dev` / `npm run preview`, then Coordinator merge when ready. No `AppInfra` deploy performed.

---

## Questions for Menno
*(Only decisions Menno must make: brand/copy, personal links, V1 sign-off, or AppInfra config/DNS.)*

1. **Merge `collab/CONTEXT.md` into `handoff/STATUS.md` (`T-003`):** Both files currently track live state. OK to keep `handoff/STATUS.md` as the single live snapshot and retire `collab/CONTEXT.md` (keeping `collab/BOARD.md`, `collab/INBOX.md`, `collab/WORKFLOW.md`, and `collab/tasks/`)?

---

## Recently Resolved
*(Coordinator keeps the last ~5 resolved items here and prunes older ones.)*

- **[2026-12-03] `T-004` Capture missing feedback:** All 10 items split into `T-005`..`T-009`.
- **[2026-12-03] `T-001` Live deploy:** Shipped via `AppInfra` `d63e271` through `401e24a` (PR #224).
