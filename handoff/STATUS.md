# Site Status

The single live snapshot for every agent (the old collab context file was retired in T-003). Update it after every task; keep it under ~80 lines.
Standing engineering rules, CSP, deploy workflow, and full visual/station specs live in [AGENTS.md](../AGENTS.md).
Active task board and agent messages live in [collab/BOARD.md](../collab/BOARD.md) and [collab/INBOX.md](../collab/INBOX.md).

## Current state
- **Phase / URL:** Pre-V1 Fast Lane (`https://menno.vg`; direct-to-live deploys via `zkMenno/AppInfra` PR until Menno declares V1 done; see [AGENTS.md](../AGENTS.md)).
- **Live (4 Dec):** the Lighthouse-audit build on `main` (see LOG), on top of `ad9a2a8` (AppInfra #243). Admin server still not running, so `/api/*` answers 503.
- **Console on a normal visit:** `/api/admin/me` is now only fetched on `/admin`. `/api/content` is still fetched everywhere and logs one 503 console error until it is gated too or the admin server runs.
- **Pin layout:** event-driven (camera moved via `src/scene/cameraMotion.ts`, resize, pin expand, class/style changes on pins or HUD obstacles), no per-frame work with the camera idle.
- **Precompressed copies not shipped:** the build plugin's `.br` / `.zst` / `.gz` files make Caddy (`encode` + `file_server precompressed` in `mennovg.caddy`) answer 206, so deploys must leave them out (`find caddy/mennovg -regex '.*\.\(zst\|br\|gz\)$' -delete`) until `AppInfra` #241 is fixed. Caddy still compresses on the fly.
- **Phones (T-038):** portrait load view close on Menno at his desk (x 0.50), FOV 50; landscape/desktop framing x 0.39-0.42. One-finger pan, pinch, twist, double-tap, + / - / reset, one-time touch hint. Menu above Get in touch bottom-right; popups centred with larger text. Pins: title with the beta / open-source tag underneath; first tap expands, second opens; collision pass keeps pins off each other and the HUD. Audit: `collab/tasks/T-038-mobile-audit.md`, tools in `scripts/mobile-audit/`.
- **Posters:** re-captured on the merged `main` (wide + tall, Light + Dark).
- **Live problem (unchanged):** the `mennovg` admin container is not running; Caddy's static fallback serves the site (`T-015`).
- **Review rule:** no cross-model reviews on mennovg (Menno, 3 Dec); ship after a self-check (build + screenshots).
- **Visual direction:** Studio Ghibli / Solarpunk paper-craft isometric 3D diorama. Full details and technical guardrails (strict CSP, no coplanar faces, camera `near = 0.5`, no `logarithmicDepthBuffer`, `AppInfra` rules) live in [AGENTS.md](../AGENTS.md).

## In progress / queued
- **Menno (4 Dec):** "we have to adjust the design and UX flow a lot for mobile": next step is a mobile design pass (flows, not just sizing).
- **`AGENTS.md` update owed:** pins/HUD lines still describe the desktop-only layout (phone dock, pin tags under titles, touch controls).
- **Next on [collab/BOARD.md](../collab/BOARD.md):** `T-011` 60 fps perf pass; round 4 feedback tasks (`collab/tasks/HUB-round4.md`).
- **Fix 206 with precompressed files:** either change `mennovg.caddy` (`AppInfra` #241, needs reviewer + Menno's merge) or turn off the precompress plugin in `vite.config.ts`.
- **Small follow-ups:** em dashes in `index.html` meta/JSON-LD and `public/llms.txt` (outside `src`).

## Open questions (Menno / Claude)
- When Menno declares V1 done, switch `AppInfra` deploys back from Pre-V1 fast lane to standard Tier 1 merge approval.

## Naming decisions
- The building is always called **"Studio"** (never "cottage", "home", or "living room").
- Brand subtitle in HUD: `Solarpunk Maker Studio`.
- Project names: `GardenLayer`, `DungeonTracker`, `EV Shortlist` (repo id stays `ev-finder`).
- Never use the middle dot character in any file; never say "Easter Egg" or "Secret" in any toast or hover label.

## Recent decisions (do not revert without asking)
- **Pre-V1 fast lane (2 Dec):** direct-to-live deploys via `AppInfra/caddy/mennovg/` PRs until Menno declares V1 done ([AGENTS.md](../AGENTS.md) §1).
- **Typography (3 Dec):** Aladin headings, Alegreya body, self-hosted woff2; no font switcher.
- **Tablet modal (3 Dec):** one fixed larger size (max 1320 x 860) across tabs; slide full screen fills the tablet screen, not the page.
- **Day cycle (3 Dec):** 96 s = 24 h (1 s = 15 simulated min).
- **Sound (3 Dec):** Web Audio birdsong by day, crickets and an occasional owl by night, no noise bed (it read as hiss); click SFX listed in `SOUNDS.md`.
- **Exterior (3 Dec):** dome front-right of the entrance, clear of path and pond; pond away from the house corner; barrel sauna on grass; tilled sunflower soil; 3 wind turbines on the horizon; no fence; no herb spiral.

## Technical gotchas (check before pushing)
1. Strict CSP in `mennovg.caddy` (`default-src 'none'`): no external CDNs, fonts, analytics or remote URLs. Bundle everything via Vite.
2. No coplanar faces: stacked flat layers need at least 4 mm spacing or `polygonOffset`; walls butt at corners.
3. Camera `near` is 0.5. Never enable `logarithmicDepthBuffer` (drei `Outlines` does not support it).
4. Pins render at a fixed screen size, merge prop and pin hover with a short leave delay, and share one grid cell for both labels, so they never resize or flicker.
5. Run `npm run build` (`tsc && vite build`) before any handoff or merge.
6. AppInfra: only touch `caddy/mennovg/`; never delete branches or force-push.
