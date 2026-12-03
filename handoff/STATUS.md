# Site Status

Current snapshot for Claude and Gemini. Overwrite this file after every task; keep it under ~80 lines.
Standing engineering rules, CSP, deploy workflow, and full visual/station specs live in [AGENTS.md](../AGENTS.md).

## Current state
- **Live (`https://menno.vg`):** Deployed via `AppInfra` PR #219 (`mennovg` commit `58e7b9e`, 2026-12-03). Live build includes the 96s day cycle, show-don't-tell Overview tabs, featured recent builds (`GardenLayer`, `DungeonTracker`), smooth `F`-key camera/roof cutaway transitions, `WASD` + `Space` controls, Studio HUD/copy (`f8b3e3b`), and instant inline SVG boot loader (`baf427d`).
- **On `main`, pending next live deploy:**
  - `5e340b0` Interactive Figma slide decks (16:9 and 4:3, Day/Night, focusable tooltips) for DungeonTracker and GardenLayer, plus About Me "Get in touch" CTA.
  - `5de52bb` Soundscape update: removed filtered-noise breeze (read as hiss), added occasional night owl alongside daytime birdsong and nighttime crickets.
  - `e82a587` Scene additions: geodesic dome + pond front-right, paper-craft barrel sauna, waving helper robot in studio corner, robot mower patrolling the back lawn.
- **Visual direction:** Studio Ghibli / Solarpunk paper-craft isometric 3D diorama with point-and-click UX, ACES tone mapping, soft 4096 shadows, self-hosted Aladin headings and Mate body fonts. Full details in [AGENTS.md](../AGENTS.md).
- **Key scene elements and interactions:**
  - Four stations (`src/data/stations.ts`): About Me (`me`), GardenLayer (`garden`), DungeonTracker (`dnd`), EV Shortlist (`ev`), each opening a centered field-tablet modal (`DetailDrawer.tsx`).
  - Controls: opens on sunlit exterior then glides inside the Studio; `F` toggles Studio/exterior with animated roof lift; `WASD` walks Menno around; `Space` interacts with nearby stations/props; `Esc` closes/returns.
  - Interactive props: clickable dog (belly rub + heart), floor lamp toggle, lucky d20, helper robot (waves on hover), robot mower, flickering wood burner, seated D&D players, opt-in Web Audio soundscape (`Hud.tsx`), instant `#boot-loader` dismissed on first 3D frame.

## In progress / blocked
- Commits `5e340b0`, `5de52bb`, and `e82a587` on `main` are not yet pushed to `zkMenno/AppInfra` (`caddy/mennovg/`).
- No active blockers.

## Open questions (Menno / Claude)
- Commit `fb72891` also added `collab/CONTEXT.md` alongside this `handoff/` folder. Should `handoff/STATUS.md` be the sole live snapshot and `collab/CONTEXT.md` link here (or retire `collab/`), to avoid drift?
- Some older prose in `AGENTS.md` ("timber cottage"), `README.md` ("Living Room"), and `index.html` ("Loading workspace...") still predates the Studio naming decision. Do we want a quick cleanup pass to align those strings?
- When Menno declares V1 done, switch `AppInfra` deploys back from Pre-V1 fast lane to standard Tier 1 merge approval.

## Naming decisions
- The building is always called **"Studio"** (never "cottage", "home", or "living room").
- Brand subtitle in HUD: `Solarpunk Maker Studio`.
- Project names: `GardenLayer`, `DungeonTracker`, `EV Shortlist` (repo id stays `ev-finder`).
