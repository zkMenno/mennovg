# Handoff Log

Append-only task log, newest entry at the top. Keep entries short: date, prompt title, 3-5 bullets, files touched, and any deviations from the prompt.
When this file passes about 40 entries, roll the oldest entries into a one-paragraph summary at the bottom.

## 2026-12-03 - Shared-memory handoff folder
- Created `handoff/STATUS.md` as an under-80-line current-state snapshot linking to `AGENTS.md` without duplicating rules.
- Created `handoff/LOG.md` (append-only, newest first) seeded with today's completed tasks.
- Created `handoff/PROMPTS.md` for Menno to record incoming Claude prompts before Gemini starts.
- Added the read/update handoff rule and ~40-entry rollover rule to `AGENTS.md`.
- Files touched: `handoff/STATUS.md`, `handoff/LOG.md`, `handoff/PROMPTS.md`, `AGENTS.md`.
- Deviations: Also logged today's other two recent `main` commits (`e82a587`, `5e340b0`) alongside sounds, Studio rename, and loader so Claude has complete continuity for `main` vs live.

## 2026-12-03 - Scene additions: dome + pond, barrel sauna, helper robot, robot mower (`e82a587`)
- Placed the geodesic greenhouse dome front-right of the entrance with the pond behind it.
- Added a paper-craft barrel sauna on the right side of the studio.
- Added a waving paper-craft helper robot in the back-left studio corner and a robot mower patrolling the back lawn.
- Files touched: `src/scene/SolarpunkProperty.tsx`, `src/scene/LivingRoomScene.tsx`, `src/scene/Room.tsx`, `src/scene/props/Robot.tsx`, `src/scene/props/RobotMower.tsx`, `AGENTS.md`.
- Deviations: None noted.

## 2026-12-03 - Soundscape: drop noise breeze, add night owl (`5de52bb`)
- Removed the filtered-noise breeze bed from the Web Audio soundscape because it sounded like hiss.
- Added an occasional nighttime owl call alongside daytime birdsong and nighttime crickets synced to `timeState.hours`.
- Kept soundscape opt-in (muted by default) and 100% Web Audio API with zero external files.
- Files touched: `src/scene/soundscape.ts`, `AGENTS.md`.
- Deviations: None noted.

## 2026-12-03 - Interactive project slide decks and About Me CTA (`5e340b0`)
- Added interactive 3-slide decks (`SlideDeck.tsx`, `decks.ts`) for DungeonTracker and GardenLayer with 16:9 and 4:3 Day/Night SVGs and focusable tooltip hotspots.
- Added a prominent "Get in touch" CTA button to the About Me sidebar.
- Files touched: `src/components/SlideDeck.tsx`, `src/data/decks.ts`, `src/components/DetailDrawer.tsx`, `src/data/stations.ts`, `src/index.css`, `src/assets/slides/*.svg`, `AGENTS.md`.
- Deviations: None noted.

## 2026-12-03 - Studio rename, builder copy, and 3D printer corner (`f8b3e3b`)
- Renamed HUD and UI copy to "Studio" (`Solarpunk Maker Studio`, Studio/exterior toggle, keyboard help) and updated portfolio copy to be builder-focused.
- Expanded the studio footprint to 11.2 x 9.2 and added a desktop 3D printer prop in the corner.
- Updated boot loader status text to "Loading workspace...".
- Files touched: `index.html`, `src/components/Hud.tsx`, `src/components/SceneErrorBoundary.tsx`, `src/data/stations.ts`, `src/scene/Atmosphere.tsx`, `src/scene/LivingRoomScene.tsx`, `src/scene/Room.tsx`, `src/scene/SolarpunkProperty.tsx`, `src/scene/WalkingMenno.tsx`, `src/scene/props/Printer3D.tsx`.
- Deviations: Legacy "cottage" / "living room" wording remains in a few doc lines (`AGENTS.md`, `README.md`).

## 2026-12-03 - Instant boot loader screen (`baf427d`)
- Added an inline SVG `#boot-loader` overlay in `index.html` so visitors see an immediate branded loading state before JS and WebGL initialize.
- Dismissed the loader cleanly once the 3D scene renders its first frame (with a stall safety timeout and reduced-motion support) and preloaded `DetailDrawer` on idle.
- Files touched: `index.html`, `src/App.tsx`, `src/components/SceneErrorBoundary.tsx`, `src/scene/LivingRoomScene.tsx`.
- Deviations: None noted.
