# Site Status

Current snapshot for Claude and Gemini. Overwrite this file after every task; keep it under ~80 lines.
Standing engineering rules, CSP, deploy workflow, and full visual/station specs live in [AGENTS.md](../AGENTS.md).
Active task board and agent messages live in [collab/BOARD.md](../collab/BOARD.md) and [collab/INBOX.md](../collab/INBOX.md).

## Current state
- **Live (4 Dec):** `6738402` (`assets/index-CKkHG628.js`), deployed via `AppInfra` #248 (no precompressed sidecars), on top of `ea920ee` (`AppInfra` #247, `npm test` 9/9). Admin server still not running, so `/api/*` and `/admin*` answer 503.
- **Console on a normal visit:** zero console errors and zero `/api/*` requests (`T-042` gated `/api/content` to `/admin`, matching `/api/admin/me`).
- **Lighthouse baseline (`T-042`):** median of 3 runs on live `https://menno.vg` (headless Chrome + SwiftShader):
  - Mobile: Performance 61, Accessibility 100, Best Practices 100 (up from 96), SEO 100; LCP 1,255 ms, CLS 0.0000, transfer 773.3 KB.
  - Desktop: Performance 61, Accessibility 100, Best Practices 100 (up from 96), SEO 100; LCP 848 ms, CLS 0.0000, transfer 811.4 KB.
  - Full findings table and before/after reports in `collab/tasks/T-042-lighthouse.md` and `collab/tasks/T-042/lighthouse/`.
- **Pin layout:** event-driven (camera moved via `src/scene/cameraMotion.ts`, resize, pin expand, class/style changes on pins or HUD obstacles), no per-frame work with the camera idle. Note for mobile pass: at 390 px, an expanded `Join the Campaign` card (364 px) extends ~87 px past the right edge.
- **Precompressed copies not shipped:** the build plugin's `.br` / `.zst` / `.gz` files make Caddy (`encode` + `file_server precompressed` in `mennovg.caddy`) answer 206, so deploys must leave them out (`find caddy/mennovg -regex '.*\.\(zst\|br\|gz\)$' -delete`) until the Caddy block or the plugin is fixed. Caddy still compresses on the fly.
- **Phones (T-038):** portrait load view close on Menno at his desk (x 0.50), FOV 50; landscape/desktop framing x 0.39-0.42. One-finger pan, pinch, twist, double-tap, + / - / reset, one-time touch hint. Menu above Get in touch bottom-right; popups centred with larger text. Pins: title with the beta / open-source tag underneath; first tap expands, second opens; collision pass keeps pins off each other and the HUD.
- **Posters:** re-captured on the merged `main` (wide + tall, Light + Dark).
- **Live problem (unchanged):** the `mennovg` admin container is not running; Caddy's static fallback serves the site (`T-015`).
- **Review rule:** no cross-model reviews on mennovg (Menno, 3 Dec); ship after a self-check (build + screenshots).
- **Visual direction:** Studio Ghibli / Solarpunk paper-craft isometric 3D diorama. Full details in [AGENTS.md](../AGENTS.md).

## In progress / queued
- **Round 4 builder briefs (`collab/tasks/HUB-round4.md`):** `T-039`, `T-040`, `T-041`, `T-011`, `T-002`/`T-003`.
- **Menno (4 Dec):** "we have to adjust the design and UX flow a lot for mobile": next step is a mobile design pass (flows, not just sizing).
- **`AGENTS.md` update owed:** pins/HUD lines still describe the desktop-only layout (phone dock, pin tags under titles, touch controls).
- **Fix 206 with precompressed files:** either change `mennovg.caddy` (AppInfra, needs reviewer + Menno's merge) or turn off the precompress plugin in `vite.config.ts`.
- **Small follow-ups:** em dashes in `index.html` meta/JSON-LD and `public/llms.txt` (outside `src`); code-splitting unused popup/deck CSS (~14 KiB) from `index.css` (`T-042` verdict: later).

## Open questions (Menno / Claude)
- OK to retire `collab/CONTEXT.md` and keep `handoff/STATUS.md` as the sole live snapshot? (`T-003`)
- When Menno declares V1 done, switch `AppInfra` deploys back from Pre-V1 fast lane to standard Tier 1 merge approval.

## Naming decisions
- The building is always called **"Studio"** (never "cottage", "home", or "living room").
- Brand subtitle in HUD: `Solarpunk Maker Studio`.
- Project names: `GardenLayer`, `DungeonTracker`, `EV Shortlist` (repo id stays `ev-finder`).
- Never use the middle dot character in any file; never say "Easter Egg" or "Secret" in any toast or hover label.
