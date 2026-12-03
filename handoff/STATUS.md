# Site Status

Current snapshot for Claude and Gemini. Overwrite this file after every task; keep it under ~80 lines.
Standing engineering rules, CSP, deploy workflow, and full visual/station specs live in [AGENTS.md](../AGENTS.md).
Active task board and agent messages live in [collab/BOARD.md](../collab/BOARD.md) and [collab/INBOX.md](../collab/INBOX.md).

## Current state
- **Live (`https://menno.vg`):** Deployed via `AppInfra` PR #226 (`mennovg` `main` @ `1295a76`, 2026-12-03). `main` and live are in sync.
- **Shipped in latest batch (2026-12-03):**
  - `T-005` + `T-010`: contextual cursor-anchored prop toasts (clamped to viewport) + bottom `.hud-nav` menu removed.
  - `T-006`: EV carport aligned in front of terrace (`[-8.15, 7.85]`), secret backyard `greenwall` removed, 1 m3 square paper-craft `IbcWaterTank` replacing rain barrel, barrel sauna moved closer (`[8.7, -0.5]`), "View Exterior" doorstep z-fighting/clipping fixed.
  - `T-007`: CSP-safe Web Audio API `'robot'` bliep-bloop SFX + gentle low-passed `'printer3d'` buzzing SFX (`SOUNDS.md` updated).
  - `T-008`: dog sleep sprite and `dog-sleepy` SFX gated strictly on `sceneBus.dogSleeping` (still and resting at bed); dog status label removed.
  - `T-009`: Studio interior shifted toward maker office / design studio aesthetic + Coding TV toast (`"The swarm of agents is still building — haven't escaped their sandbox yet."`).
  - `6cd4398` / `0c262d1`: 4-slide Figma decks (DT, GL, EV), plain black tablet, live-app CTA, pin descriptions, seated NPC backs, clockwise wall clock, top-left badge removed.
  - `1295a76`: dry builder-humor prop toasts (`"The 3D printer goes brrr"`, gnome, doghouse; zero "Easter Egg" / "Secret" copy).
  - `T-012` (`1e527ae`, `AppInfra` PR #227): expressive emojis and warm builder vibe throughout the About Me info pane.
  - `T-006b` + `T-014`: sleeker sculpted blue fastback EV car (replaces boxy GLB, saves 156 KB) + bot & AI-agent indexing (`/llms.txt`, `robots.txt`, `sitemap.xml`, JSON-LD, OG/Twitter tags, semantic HTML fallback).
- **Visual direction:** Studio Ghibli / Solarpunk paper-craft isometric 3D diorama, ACES tone mapping, soft 4096 shadows, self-hosted Aladin headings and Mate body fonts. Full details in [AGENTS.md](../AGENTS.md).

- **`T-019` on `main`, not deployed (2026-12-03):** Menno's feedback #1-#9 (see `handoff/LOG.md`). Needs `AppInfra` deploy + cross-model visual review.

## In progress / queued
- **In review:** `T-020` (`t-020-copy-pass` @ `88daa0c`): copy pass, locked pin and toast lines, no em dashes in visible strings. Not deployed.
- **In review:** `T-021` (`scene`, `t-021-characters-layout` @ `b241e98`): cleaner faces (Menno shadow + mustache, DM full beard, blonde player), cat under the printer, robot + tall plant in the back-left corner of the load view. Not deployed.
- **In review:** `T-017` (`t-017-studio-camera`): DM faces the load camera, bigger DT logo on the mat, map-mode tablet, TV day counter toast, reset camera button + R. Not deployed.
- **In review:** `T-022` (`ui`) toast close via X / Esc, one toast at a time, R in shortcuts, new loading screen mark on `t-022-toast-close`.
- **In review:** `T-018` (`scene`) exterior hover line of sight + garden props on `t-018-exterior-hover` (needs cross-model review).
- **Next up on [collab/BOARD.md](../collab/BOARD.md):**
  - `T-015` (`admin`) — self-hosted `/admin` (TOTP 6-digit authenticator login, in-place text edit buttons, favicon & OG image resizing, SEO editor + tiny `AppInfra` container).
  - `T-011` (`scene` perf) — profile and optimize for buttery-smooth 60 fps on desktop.
- Low-priority housekeeping: `T-002` (clean up legacy "timber cottage" / "Living Room" doc strings), `T-003` (retire duplicate `collab/CONTEXT.md`).

## Open questions (Menno / Claude)
- OK to retire `collab/CONTEXT.md` and keep `handoff/STATUS.md` as the sole live snapshot? (`T-003`)
- When Menno declares V1 done, switch `AppInfra` deploys back from Pre-V1 fast lane to standard Tier 1 merge approval.

## Naming decisions
- The building is always called **"Studio"** (never "cottage", "home", or "living room").
- Brand subtitle in HUD: `Solarpunk Maker Studio`.
- Project names: `GardenLayer`, `DungeonTracker`, `EV Shortlist` (repo id stays `ev-finder`).
- Never use the middle dot character in any file; never say "Easter Egg" or "Secret" in any toast or hover label.
