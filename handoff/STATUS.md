# Site Status

The single live snapshot for every agent (the old collab context file was retired in T-003). Update it after every task; keep it under ~80 lines.
Standing engineering rules, CSP, deploy workflow, and full visual/station specs live in [AGENTS.md](../AGENTS.md).
Active task board and agent messages live in [collab/BOARD.md](../collab/BOARD.md) and [collab/INBOX.md](../collab/INBOX.md).

## Current state
- **Logo (4 Dec):** Pixel sprout on `main`: HUD top-left, About Me sidebar, loader, full favicon set.
- **Phase / URL:** Pre-V1 Fast Lane (`https://menno.vg`; direct-to-live deploys via `zkMenno/AppInfra` PR until Menno declares V1 done; see [AGENTS.md](../AGENTS.md)).
- **Live (7 Dec):** Expanded About Me Experience section to all 7 roles matching Menno's resume and LinkedIn (0G.ai, Independent AI Implementor & Product Builder, Edge City, dClimate, RVO, Freelance Sustainability & Innovation Analyst, EF2) and renamed the section/tab from "Past experience" to "Experience". Previous 5 Dec change: renamed "Product building" to "Agentic Product Builder" and removed EV Shortlist from its proof links (`npm test` 8/8, `npm run build` green). Admin server still not running, so `/api/*` and `/admin*` answer 503.
- **Console on a normal visit:** zero console errors and zero `/api/*` requests (`T-042` gated `/api/content` to `/admin`, matching `/api/admin/me`).
- **Performance (`T-011`, `T-042`, `T-043`):** instanced repeated static props (`StaticInstanced.tsx`, Studio draw calls `547 -> 470`, exterior `762 -> 614`), idle shader/texture warmup (`SceneWarmup.tsx`), throttled `CodingTv`, shadow stride 3/4, event-driven `usePinLayout` with 4 px hysteresis (zero idle pin jitter), `StudioCanvas` single-owner `frameloop`, and render-blocking `index.css` trimmed by ~18 KB. Lighthouse baseline (`T-042`, headless SwiftShader): Mobile Perf 61 / A11y 100 / BP 100 / SEO 100; Desktop Perf 61 / A11y 100 / BP 100 / SEO 100.
- **Phones (`T-038`, `T-011`, `T-040`, `T-041`):** portrait load view on Menno (x 0.50, FOV 50); one-finger pan, pinch, Google-Maps-direction twist, double-tap, + / - / reset; expanded pins show a touch-only 44 px blue CTA row (`Open project ->` / `Open About me ->`); project decks render inside the same device frame as About Me with per-brand DT/GL/EV themes, foil logos, More/Less toggles, fixed back-swipe, and scrollable tab bar; About Me uses 19/18/24 px type, proof links, real brand social SVGs, and unified leaf-green `.cta-touch`.
- **EV Shortlist (`T-039`):** primary link points to `https://evshortlist.com` (`Visit EV Shortlist` + `Coming soon` tag on desktop, `Visit EV Shortlist (coming soon)` on phone) with GitHub as secondary (`code: true`), `Prototype` + `Open source` badges, and updated GL 20 Oct / DT 22 Oct timeline copy.
- **Precompressed copies not shipped:** the build plugin's `.br` / `.zst` / `.gz` files make Caddy (`encode` + `file_server precompressed` in `mennovg.caddy`) answer 206, so deploys must leave them out (`find caddy/mennovg -regex '.*\.\(zst\|br\|gz\)$' -delete`) until `AppInfra` #241 is fixed. Caddy still compresses on the fly.
- **Posters:** re-captured on `main` (wide + tall, Light + Dark).
- **Live problem (unchanged):** the `mennovg` admin container is not running; Caddy's static fallback serves the site (`T-015`).
- **Review rule:** no cross-model reviews on mennovg (Menno, 3 Dec); ship after a self-check (build + screenshots).
- **Visual direction:** Studio Ghibli / Solarpunk paper-craft isometric 3D diorama. Full details and technical guardrails (strict CSP, no coplanar faces, camera `near = 0.5`, no `logarithmicDepthBuffer`, `AppInfra` rules) live in [AGENTS.md](../AGENTS.md).

## In progress / queued
- **Needs Figma (from Round 4 + Feedback hub):**
  - Replace the 3 placeholder focus-card SVGs in `src/assets/icons/about/` (`product-building.svg`, `ai-qa.svg`, `ai-workflow.svg`) with the paper-cutout icons from Figma (`T-040`).
  - Update GL 20 Oct and DT 22 Oct text in the Figma timeline slides and re-export `gl-{169,43}-{day,night}-2.webp` and `dt-{169,43}-{day,night}-2.webp` (`T-039`).
  - Update the 4 "HOW DESIGN WORKS" cards on the Design slides in Figma (DT `YW7SgtMdRKfDmxVHpqp2jM`, GL `X7HUDVXLlvu6c02vat1cOI`, EV `eVBs1ryKJ7gtiJcp8o1GQf`) to: (1) Concepts & brand direction, (2) Style iteration with Figma MCP, (3) Brand identity & design system, (4) AI-assisted UX, user flows & customer journey; then re-export `{dt,gl}-{169,43}-{day,night}-4.webp` and `ev-{169,43}-{day,night}-3.webp`. (Phone decks `phoneDecks.ts` and `decks.ts` metadata already updated.)
- **`AGENTS.md` update owed:** pins/HUD lines still describe the desktop-only layout (phone dock, pin tags under titles, touch controls, unified leaf-green Get in touch).
- **Fix 206 with precompressed files:** either change `mennovg.caddy` (`AppInfra` #241, needs reviewer + Menno's merge) or turn off the precompress plugin in `vite.config.ts`.
- **Small follow-ups:** em dashes in `index.html` meta/JSON-LD and `public/llms.txt` (outside `src`).

## Open questions (Menno / Claude)
- When Menno declares V1 done, switch `AppInfra` deploys back from Pre-V1 fast lane to standard Tier 1 merge approval.

## Naming decisions
- The building is always called **"Studio"** (never "cottage", "home", or "living room").
- Brand subtitle in HUD: `Solarpunk Maker Studio`.
- Project names: `GardenLayer`, `Dungeon Tracker` (two words; repo stays `zkMenno/DungeonTracker`), `EV Shortlist` (repo id stays `ev-finder`).
- Never use the middle dot character in any file; never say "Easter Egg" or "Secret" in any toast or hover label.

## Recent decisions (do not revert without asking)
- **Pre-V1 fast lane (2 Dec):** direct-to-live deploys via `AppInfra/caddy/mennovg/` PRs until Menno declares V1 done ([AGENTS.md](../AGENTS.md) §1).
- **Typography (3 Dec):** Aladin headings, Alegreya body, self-hosted woff2; no font switcher.
- **Tablet modal (3 Dec):** one fixed larger size (max 1320 x 860) across tabs; phone project decks share the same dark rounded device frame as About Me (`T-041`).
- **Day cycle (3 Dec):** 120 s = 24 h looping; default theme Light with `mennovg:theme` persistence (`T-032`).
- **Sound (3 Dec):** Web Audio birdsong by day, crickets and an occasional owl by night, no noise bed (it read as hiss); click SFX listed in `SOUNDS.md`.
- **Exterior (3 Dec):** dome front-right of the entrance, clear of path and pond; pond away from the house corner; barrel sauna on grass; tilled sunflower soil; 3 wind turbines on the horizon; no fence; no herb spiral.

## Technical gotchas (check before pushing)
1. Strict CSP in `mennovg.caddy` (`default-src 'none'`): no external CDNs, fonts, analytics or remote URLs. Bundle everything via Vite.
2. No coplanar faces: stacked flat layers need at least 4 mm spacing or `polygonOffset`; walls butt at corners.
3. Camera `near` is 0.5. Never enable `logarithmicDepthBuffer` (drei `Outlines` does not support it).
4. Pins render at a fixed screen size, merge prop and pin hover with a short leave delay, and use event-driven layout with 4 px hysteresis.
5. Run `npm test` and `npm run build` (`tsc && vite build`) before any handoff or merge.
6. AppInfra: only touch `caddy/mennovg/`; never delete branches or force-push.
