# Site Status

Current snapshot for Claude and Gemini. Overwrite this file after every task; keep it under ~80 lines.
Standing engineering rules, CSP, deploy workflow, and full visual/station specs live in [AGENTS.md](../AGENTS.md).
Active task board and agent messages live in [collab/BOARD.md](../collab/BOARD.md) and [collab/INBOX.md](../collab/INBOX.md).

## Current state
- **Live (4 Dec):** `T-039` merged build (`ea920ee`, `AppInfra` #247, no precompressed sidecars): combines `cfdf5c8`'s event-driven `usePinLayout` + `cameraMotion` with PR #4's `gardenlayer-mark.webp`, smaller WebP logos, and `server/client-ip.mjs` (`npm test` 9/9). Admin server still not running, so `/api/*` answers 503.
- **Console on a normal visit:** `/api/admin/me` is only fetched on `/admin` (verified 0 requests on `/` at 1440 and 390 px). `/api/content` is still fetched everywhere until gated or the admin server runs.
- **Pin layout:** event-driven (camera moved via `src/scene/cameraMotion.ts`, resize, pin expand, class/style changes on pins or HUD obstacles), no per-frame work with the camera idle. Note for mobile pass: at 390 px, an expanded `Join the Campaign` card (364 px) extends ~87 px past the right edge.
- **Precompressed copies not shipped:** the build plugin's `.br` / `.zst` / `.gz` files make Caddy (`encode` + `file_server precompressed` in `mennovg.caddy`) answer 206, so deploys must leave them out (`find caddy/mennovg -regex '.*\.\(zst\|br\|gz\)$' -delete`) until the Caddy block or the plugin is fixed. Caddy still compresses on the fly.
- **Phones (T-038):** portrait load view close on Menno at his desk (x 0.50), FOV 50; landscape/desktop framing x 0.39-0.42. One-finger pan, pinch, twist, double-tap, + / − / reset, one-time touch hint. Menu above Get in touch bottom-right; popups centred with larger text. Pins: title with the beta / open-source tag underneath; first tap expands, second opens; collision pass keeps pins off each other and the HUD. Audit: `collab/tasks/T-038-mobile-audit.md`, tools in `scripts/mobile-audit/`.
- **Posters:** re-captured on the merged `main` (wide + tall, Light + Dark).
- **Live problem (unchanged):** the `mennovg` admin container is not running; Caddy's static fallback serves the site (`T-015`).
- **Review rule:** no cross-model reviews on mennovg (Menno, 3 Dec); ship after a self-check (build + screenshots).
- **Visual direction:** Studio Ghibli / Solarpunk paper-craft isometric 3D diorama. Full details in [AGENTS.md](../AGENTS.md).

## In progress / queued
- **Menno (4 Dec):** "we have to adjust the design and UX flow a lot for mobile": next step is a mobile design pass (flows, not just sizing).
- **`AGENTS.md` update owed:** pins/HUD lines still describe the desktop-only layout (phone dock, pin tags under titles, touch controls).
- **Next on [collab/BOARD.md](../collab/BOARD.md):** `T-011` 60 fps perf pass; `T-002`, `T-003` housekeeping.
- **Fix 206 with precompressed files:** either change `mennovg.caddy` (AppInfra, needs reviewer + Menno's merge) or turn off the precompress plugin in `vite.config.ts`.
- **Small follow-ups:** em dashes in `index.html` meta/JSON-LD and `public/llms.txt` (outside `src`).

## Open questions (Menno / Claude)
- OK to retire `collab/CONTEXT.md` and keep `handoff/STATUS.md` as the sole live snapshot? (`T-003`)
- When Menno declares V1 done, switch `AppInfra` deploys back from Pre-V1 fast lane to standard Tier 1 merge approval.

## Naming decisions
- The building is always called **"Studio"** (never "cottage", "home", or "living room").
- Brand subtitle in HUD: `Solarpunk Maker Studio`.
- Project names: `GardenLayer`, `DungeonTracker`, `EV Shortlist` (repo id stays `ev-finder`).
- Never use the middle dot character in any file; never say "Easter Egg" or "Secret" in any toast or hover label.
