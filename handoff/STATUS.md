# Site Status

The single live snapshot for every agent. Update it after every task; keep it at or under 80 lines.
Standing engineering rules, CSP, deploy workflow, and full visual/station specs live in [AGENTS.md](../AGENTS.md).
Active task board and agent messages live in [collab/BOARD.md](../collab/BOARD.md) and [collab/INBOX.md](../collab/INBOX.md) (resolved threads: [collab/INBOX-ARCHIVE.md](../collab/INBOX-ARCHIVE.md)).

## Current state (17 Dec: 0 open PRs, 0 open issues, live `version.json` = `main` content)
- **Logo (7 Dec):** green (`#2f7a3e`) + warm-white (`#f8f3ea`) rounded-square Pixel sprout badge (`Hero_mark.png`) everywhere: full favicon set, HUD top-left, About Me sidebar, boot loader, `src/assets/brand/*`.
- **Phase / URL:** Pre-V1 Fast Lane (`https://menno.vg`; direct-to-live deploys via `zkMenno/AppInfra` PR until Menno declares V1 done; see [AGENTS.md](../AGENTS.md)).
- **Positioning (12 Dec):** "Agent Orchestration" everywhere (About Me, portrait role `Agent Orchestration | QA & UX Review`, `index.html` SEO/OG/JSON-LD, `Hud.tsx`, `App.tsx`, `llms.txt`, `site.webmanifest`). About Me hero `h1` = `Agentic workflows. Human judgement.`; user-facing name for the 3D scene is `Builder Studio`. Contact: `hi@menno.vg`; socials include X (`https://x.com/zkMenno`), no Substack.
- **About Me (10-12 Dec):** fills tablets (641-1199 px) with 44 px touch targets; single h1; Get in touch leads, Builder Studio is an outline button. Portrait role sized with container query units, one line at 320-1440 px. GardenLayer laptop and Dungeon Tracker phone screenshots sit inside their two featured Portfolio cards (CSS subgrid, stacked at `<= 860px`).
- **Phone decks (11 Dec):** every tab is a sectioned page (`section` field in `phoneDecks.ts`, `.pd-sec` headings) with a `tldr` card on Build process, Design and Tech stack.
- **Hover border edges (13 Dec):** angle-weighted vertex normals (`computeAngleWeightedNormals` in `src/scene/HoverHighlighter.tsx`) so thin boxes and flat cylinders highlight evenly at all 4 stations.
- **License (12 Dec):** `AGPL-3.0`.
- **Admin removed (9 Dec):** no `/admin` CMS, `server/` or `Dockerfile`; station content is static in `src/data/stations.ts`. `npm test` runs the smoke checks.
- **Hardening (9 Dec):** `npm run smoke` (`scripts/smoke/`, headless Chrome at 320/360/390/1280: audio opt-in, phone sheet, deck footer, HUD menu, keyboard focus, WebGL context loss, axe) is a deploy step. Builds write `version.json`; the **Deploy lag check** workflow flags main not live after 3 h. `safeCompileAsync` replaces three's `compileAsync`; WebGL context-loss recovery in `StudioCanvas.tsx` (poster + Canvas remount). Render loop pauses while a sheet is open.
- **17 Dec (smoke):** `npm run smoke` passes 69/69. Fixed the null `trim` page error after a WebGL context loss (`StudioCanvas.tsx` skips renders while the context is lost). The phone deck footer and "scene comes back" failures from 13 Dec did not reproduce here (likely that machine's headless Chrome); rerun smoke there if they show again.
- **Mobile (9 Dec):** Sound Off by default. Phones (`<= 640px`): About Me and decks are full-screen sheets (`src/styles/phone-sheet.css`); phone deck footer is one row, hidden while scrolling down; HUD menu top-right, dock = Get in touch only.
- **8 Dec:** carport dashboard and prop toasts close on tap-outside; `Me` pill tags replaced by a person icon on Build process slides and phone decks; `--about-sage` is forest green (`#245c36` / `#7fcf9a`); OG image `public/og-image.jpg` `?v=13`.
- **Slides:** GL = invite-only alpha + `gardenlayer.com`; DT slides have gold accent bars + d20 watermarks. DT Figma frames lag the shipped WebPs: sync Figma before any full DT re-export.
- **Console on a normal visit:** zero console errors and zero `/api/*` requests.
- **Performance (`T-011`, `T-042`, `T-043`):** instanced static props (Studio draw calls `547 -> 470`, exterior `762 -> 614`), idle warmup (`SceneWarmup.tsx`), event-driven `usePinLayout` (4 px hysteresis, 12 px viewport clamp), single-owner `frameloop`. Lighthouse (`T-042`, SwiftShader): Perf 61 / A11y 100 / BP 100 / SEO 100 on mobile and desktop.
- **Phones (`T-038`, `T-040`, `T-041`, `T-043`):** Menno-centred portrait load view; pan, pinch, twist, double-tap, + / - / reset; expanded pins clamp inside 12 px margins with a 44 px touch CTA row; per-brand DT/GL/EV phone decks; 360 px Settings uses a 2x2 theme grid.
- **EV Shortlist (`T-039`):** primary link `https://evshortlist.com` (`Coming soon`), GitHub secondary, `Prototype` + `Open source` badges.
- **Precompressed copies on (15 Dec):** `npm run build` writes `.br` / `.zst` / `.gz` next to each compressible file; deploys copy them to `AppInfra` (Caddy 2.11.9, `AppInfra` #241). `PRECOMPRESS=0` skips them for local builds only.
- **Posters:** re-captured on `main` (wide + tall, Light + Dark).
- **Review rule:** no cross-model reviews on mennovg (Menno, 3 Dec); ship after a self-check (build + screenshots).
- **Visual direction:** Studio Ghibli / Solarpunk paper-craft isometric 3D diorama. Details and guardrails in [AGENTS.md](../AGENTS.md).

## In progress / queued
- **Needs Figma:**
  - Replace the 3 placeholder focus-card SVGs in `src/assets/icons/about/` (`product-building.svg`, `ai-qa.svg`, `ai-workflow.svg`) with the paper-cutout icons from Figma (`T-040`).
  - Update GL Overview + Timeline slides in Figma from "Invite-only beta" to the agreed GL wording (see open question), alongside the GL 20 Oct and DT 22 Oct timeline copy; re-export `gl-{169,43}-{day,night}-{1,2}.webp` and `dt-{169,43}-{day,night}-2.webp`.
  - Update the 4 "HOW DESIGN WORKS" cards on the Design slides in Figma (DT `YW7SgtMdRKfDmxVHpqp2jM`, GL `X7HUDVXLlvu6c02vat1cOI`, EV `eVBs1ryKJ7gtiJcp8o1GQf`) to: (1) Concepts & brand direction, (2) Style iteration with Figma MCP, (3) Brand identity & design system, (4) AI-assisted UX, user flows & customer journey; re-export `{dt,gl}-{169,43}-{day,night}-4.webp` and `ev-{169,43}-{day,night}-3.webp`. (`phoneDecks.ts` and `decks.ts` already updated.)
- **Small follow-up:** code-split unused popup/deck CSS (~14 KiB) out of `index.css` (`T-042` verdict: later).

## Open questions (Menno / Claude)
- When Menno declares V1 done, switch `AppInfra` deploys back from Pre-V1 fast lane to standard Tier 1 merge approval.
- **GL status wording:** the Figma todo says "Private alpha", but site code says "Invite-only alpha" everywhere (`stations.ts`, `decks.ts`, `phoneDecks.ts`, `AboutMe.tsx`, `index.html`, `llms.txt`). Which one?

## Naming decisions
- The building is always called **"Studio"** (never "cottage", "home", or "living room").
- Brand subtitle in HUD: `Solarpunk Maker Studio`.
- Project names: `GardenLayer`, `Dungeon Tracker` (two words; repo stays `zkMenno/DungeonTracker`), `EV Shortlist` (repo id stays `ev-finder`).
- Never use the middle dot character in any file; never say "Easter Egg" or "Secret" in any toast or hover label.

## Recent decisions (do not revert without asking)
- **Pre-V1 fast lane (2 Dec):** direct-to-live deploys via `AppInfra/caddy/mennovg/` PRs until Menno declares V1 done ([AGENTS.md](../AGENTS.md) §1).
- **Typography (3 Dec):** Aladin headings, Alegreya body, self-hosted woff2; no font switcher.
- **Tablet modal (3 Dec):** one fixed larger size (max 1320 x 860); phone project decks share About Me's device frame (`T-041`).
- **Day cycle (3 Dec):** 120 s = 24 h looping; default theme Light with `mennovg:theme` persistence (`T-032`).
- **Sound (3 Dec):** Web Audio birdsong by day, crickets and an occasional owl by night, no noise bed; click SFX listed in `SOUNDS.md`.
- **Exterior (3 Dec):** dome front-right of the entrance, clear of path and pond; pond away from the house corner; barrel sauna on grass; tilled sunflower soil; 3 wind turbines on the horizon; no fence; no herb spiral.

## Technical gotchas (check before pushing)
1. Strict CSP in `mennovg.caddy` (`default-src 'none'`): no external CDNs, fonts, analytics or remote URLs. Bundle everything via Vite.
2. No coplanar faces: stacked flat layers need at least 4 mm spacing or `polygonOffset`; walls butt at corners.
3. Camera `near` is 0.5. Never enable `logarithmicDepthBuffer` (drei `Outlines` does not support it).
4. Pins render at a fixed screen size, merge prop and pin hover with a short leave delay, and use event-driven layout with 4 px hysteresis.
5. Run `npm test` and `npm run build` (`tsc && vite build`) before any handoff or merge.
6. AppInfra: only touch `caddy/mennovg/`; never delete branches or force-push.
