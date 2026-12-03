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
