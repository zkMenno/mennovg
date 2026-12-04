# Site Status

Current snapshot for Claude and Gemini. Overwrite this file after every task; keep it under ~80 lines.
Standing engineering rules, CSP, deploy workflow, and full visual/station specs live in [AGENTS.md](../AGENTS.md).
Active task board and agent messages live in [collab/BOARD.md](../collab/BOARD.md) and [collab/INBOX.md](../collab/INBOX.md).

## Current state
- **UI icon set (4 Dec):** `src/components/Icon.tsx` (from the Figma icons board) now drives HUD, close buttons, contact menu, tablet links and About Me. Deployed direct to live.
- **Live (`https://menno.vg`):** files from `mennovg` `main` @ `1a377dc` deployed via `AppInfra` PR #231 (`c86f9c8`, 2026-12-03 23:45). Waves 1 and 2 are in.
- **Live:** loads again since `AppInfra` #232 (`6672519`): the static fallback answers 200 while the `mennovg` admin container is down (`T-015`). Known issue: two tablet button fonts (Fraunces, Bitter) are inlined by Vite as `data:` fonts, which the CSP (`font-src 'self'`) blocks, so those branded buttons fall back to the body font.
- **Speed:** follow-up PR (4 Dec) adds compression + caching to that fallback (JS ~1.4 MB to ~0.4 MB per visit, repeat visits from cache) and a CSS-only "Reload the page" link on the loader after 15 s. The `mennovg:3000` admin container is still not running (`T-015`).
- **On `main` and deployed:** `T-016` tablet shell, `T-017` studio camera, `T-018` exterior hover, `T-019` (`ebfc927`) Menno feedback #1-#9, `T-020` copy pass, `T-021` faces + layout, `T-022` toast close + phone HUD + loading screen, `T-023` scene icons (dev-only `?icons` sheet; toast wiring still to do), hovered pins below the tablet.
- **On branch `t-025-project-slides` (ready to merge, not on `main`):** `T-025` DT + GL decks rebuilt in Figma with the locked copy (5 slides: Overview, Timeline, Build process, Design, Tech stack), re-exported, hotspots re-read; DT opens dark, GL light (`defaultTheme` in `decks.ts`). EV deck untouched.
- **Live problem:** since `AppInfra` #229 menno.vg proxies to the `mennovg:3000` admin container, which is not running. Caddy's fallback serves the static files with status 502 and browsers refuse module scripts with a 502, so the site hangs on its loading screen. Fix: `AppInfra` PR #232 (fallback answers 200), waiting on Menno's merge. Longer term: set the admin secrets and start the container (`T-015`).
- **On `main` and deployed:** `T-016` tablet shell, `T-017` studio camera, `T-018` exterior hover, `T-019` (`ebfc927`) Menno feedback #1-#9, `T-020` copy pass, `T-021` faces + layout, `T-022` toast close + phone HUD + loading screen, `T-023` scene icons (dev-only `?icons` sheet), hovered pins below the tablet.
- **Ready to merge:** `T-026` (`t-026-toast-icons`): prop toasts show their own `SceneIcon` instead of an emoji, mower line rotation, per-state dog rotation.
- **Review rule:** no cross-model reviews on mennovg (Menno, 3 Dec); ship after a self-check (build + screenshots).
- **Visual direction:** Studio Ghibli / Solarpunk paper-craft isometric 3D diorama. Full details in [AGENTS.md](../AGENTS.md).

## In progress / queued
- **`T-038`** mobile UX (#97-#100): branch `t-038-mobile-ux`, ready to merge. Menno-centred load view (portrait preset for phones), touch pan/pinch/twist/double-tap + on-screen controls, phone dock + bottom sheets, compact tap-to-expand pins, phone toasts. Audit: `collab/tasks/T-038-mobile-audit.md`. `AGENTS.md` pins/HUD lines need the Coordinator's update (phone dock, compact pins).
- **`T-032`** HUD + theme + load view (#76-#80): branch `t-032-hud-theme`, ready to merge. Site opens inside the Studio in Light, Get in touch is a Settings-twin popup, Day cycle 120 s on loop. `AGENTS.md` entry-flow and time-of-day lines need the Coordinator's update.
- **`T-033`** slides fixes (`t-033-slides-fixes`, ready to merge): DT timeline 9 weeks + Now = public beta, "?" badges open their tooltip, no tooltip orphans, Design-panel hover crash fixed. Locked-doc lines for the hub in `collab/INBOX.md`.
- **`T-027`** evals poster + Talk to Menno desk target: branch `t-027-poster-menno-desk` @ `ef8ffd4`, ready to merge (not deployed).
- **Next on [collab/BOARD.md](../collab/BOARD.md):** `T-011` 60 fps perf pass; wire `SceneIcon` into prop toasts (replaces the emoji, `.action-toast__icon` slot is ready); `T-002`, `T-003` housekeeping.
- **T-025 follow-ups:** DT/GL decks are first person now, EV still third person; pin framing copy (doc 4 Dec) left for T-030; on phones the 5th tab (Tech stack) sits behind a horizontal scroll; builder count now six everywhere (T-033).
- **`T-031`** scene props (dashboard X + Esc, carport opens dashboard, car + cat line rotation via `src/data/propLines.ts`, instant dog toast, sauna line): branch `t-031-scene-props`, stacked on local merges of T-026 + T-027; merge those first. Not deployed.
- **Next on [collab/BOARD.md](../collab/BOARD.md):** `T-011` 60 fps perf pass; `T-002`, `T-003` housekeeping.
- **Small follow-ups:** em dashes in `index.html` meta/JSON-LD and `public/llms.txt` (outside `src`); `LivingRoomScene.tsx` still writes "Loading projects" into the now hidden `#boot-status`; EV open-app button points at GitHub until a live URL is set.

## Open questions (Menno / Claude)
- OK to retire `collab/CONTEXT.md` and keep `handoff/STATUS.md` as the sole live snapshot? (`T-003`)
- When Menno declares V1 done, switch `AppInfra` deploys back from Pre-V1 fast lane to standard Tier 1 merge approval.

## Naming decisions
- The building is always called **"Studio"** (never "cottage", "home", or "living room").
- Brand subtitle in HUD: `Solarpunk Maker Studio`.
- Project names: `GardenLayer`, `DungeonTracker`, `EV Shortlist` (repo id stays `ev-finder`).
- Never use the middle dot character in any file; never say "Easter Egg" or "Secret" in any toast or hover label.
