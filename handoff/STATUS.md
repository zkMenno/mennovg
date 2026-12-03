# Site Status

Current snapshot for Claude and Gemini. Overwrite this file after every task; keep it under ~80 lines.
Standing engineering rules, CSP, deploy workflow, and full visual/station specs live in [AGENTS.md](../AGENTS.md).
Active task board and agent messages live in [collab/BOARD.md](../collab/BOARD.md) and [collab/INBOX.md](../collab/INBOX.md).

## Current state
- **Live (`https://menno.vg`):** Deployed via `AppInfra` PR #224 (`401e24a`, syncing `mennovg` `main` @ `95071d7`, 2026-12-03). `main` and live are in sync.
- **Shipped today (2026-12-03):**
  - `95071d7` / `89b0946` / `1a58e6e` — Click SFX (`dog-bark.mp3`, `dog-sleepy.mp3`, `beehive.mp3`, `printer3d.mp3`, CC0 attributed in `SOUNDS.md`), Studio rename, removed middots across UI/props.
  - `58e8ac3` — Scene tweaks (barrel sauna on grass, pond/dome spacing, tilled cut-paper sunflower soil, 3 horizon wind turbines), new GardenLayer Map/Plants/Harvest screenshots, bigger tablet (`1320 x 860`) with in-tablet fullscreen.
  - `462fd17` — Analog wall clock, AI coding progress TV behind desk, walk Menno to 3D printer on click.
  - `5e340b0` / `5de52bb` / `e82a587` — Interactive Figma slide decks (16:9 and 4:3, Day/Night, focusable tooltips), About Me "Get in touch" CTA, night owl soundscape (noise breeze removed), geodesic dome + pond, barrel sauna, waving helper robot, back-lawn robot mower.
  - `fb72891` / `5930c20` — Multi-agent workflow (`collab/`) and shared-memory layer (`handoff/`).
- **Visual direction:** Studio Ghibli / Solarpunk paper-craft isometric 3D diorama with point-and-click UX, ACES tone mapping, soft 4096 shadows, self-hosted Aladin headings and Mate body fonts. Full details in [AGENTS.md](../AGENTS.md).
- **Key scene elements and interactions:**
  - Four stations (`src/data/stations.ts`): About Me (`me`), GardenLayer (`garden`), DungeonTracker (`dnd`), EV Shortlist (`ev`), each opening a centered field-tablet modal (`DetailDrawer.tsx`, `1320 x 860` max).
  - Controls: opens on sunlit exterior then glides inside the Studio; `F` toggles Studio/exterior with animated roof lift; `WASD` walks Menno around; `Space` interacts with nearby stations/props; `Esc` closes/returns.
  - Interactive props: clickable dog (day bark / night sleepy SFX, belly rub + heart), floor lamp toggle, lucky d20, helper robot (waves on hover), robot mower, flickering wood burner, seated D&D players, beehive (SFX), 3D printer (SFX + Menno walks over), analog wall clock, AI coding TV, opt-in Web Audio soundscape (`Hud.tsx`), instant `#boot-loader`.

## In progress / queued
- **Next batch ready for parallel Builders on [collab/BOARD.md](../collab/BOARD.md)** (hold `AppInfra` deploy until batch completes):
  - `T-005` + `T-010` (`ui`): contextual prop toasts next to cursor / interactive label + remove bottom project/page menu
  - `T-006` (`scene` exterior): EV + carport in front of terrace aligned with road, remove secret wall plants, square 1 m3 IBC water tank, barrel sauna slightly closer, fix glitchy/clipping "View Exterior" doorstep
  - `T-007` (`scene` audio): robot bliep-bloop SFX + gentle 3D printer buzzing
  - `T-008` (`scene` dog): sleep animation & sleep SFX only when still and lying down + remove dog status label
  - `T-009` (`scene` interior): make the Studio interior more office / studio and less homey
  - `T-012` (`content`): add more emojis and warm builder vibe throughout the info panes
- **Next wave (after `T-005`..`T-010`, `T-012` land and ship):** `T-011` (`scene` perf) — profile and optimize for buttery-smooth 60 fps on desktop.
- Low-priority housekeeping: `T-002` (clean up legacy "timber cottage" / "Living Room" doc strings), `T-003` (retire duplicate `collab/CONTEXT.md`).

## Open questions (Menno / Claude)
- OK to retire `collab/CONTEXT.md` and keep `handoff/STATUS.md` as the sole live snapshot? (`T-003`)
- When Menno declares V1 done, switch `AppInfra` deploys back from Pre-V1 fast lane to standard Tier 1 merge approval.

## Naming decisions
- The building is always called **"Studio"** (never "cottage", "home", or "living room").
- Brand subtitle in HUD: `Solarpunk Maker Studio`.
- Project names: `GardenLayer`, `DungeonTracker`, `EV Shortlist` (repo id stays `ev-finder`).
- Never use the middle dot character in any file.
