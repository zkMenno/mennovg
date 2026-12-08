# Site Status

The single live snapshot for every agent (the old collab context file was retired in T-003). Update it after every task; keep it under ~80 lines.
Standing engineering rules, CSP, deploy workflow, and full visual/station specs live in [AGENTS.md](../AGENTS.md).
Active task board and agent messages live in [collab/BOARD.md](../collab/BOARD.md) and [collab/INBOX.md](../collab/INBOX.md).

## Current state
- **Logo (7 Dec):** Green (`#2f7a3e`) + warm-white (`#f8f3ea`) rounded-square Pixel sprout badge (`Hero_mark.png`) everywhere: full favicon set (`favicon.svg`, `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, `icon-512.png`), HUD top-left, About Me sidebar, boot loader, and `src/assets/brand/*`.
- **Phase / URL:** Pre-V1 Fast Lane (`https://menno.vg`; direct-to-live deploys via `zkMenno/AppInfra` PR until Menno declares V1 done; see [AGENTS.md](../AGENTS.md)).
- **8 Dec (evening):** Placed `Open slide deck` buttons inline to the right of the captions in the `Recent builds` showcase and tightened the subtitles to 4 words (`Plan your permaculture garden` / `Live D&D table companion`); updated About Me `Recent builds` showcase stage (drafting-paper surface, laptop-led proportions, sleeker bezels, keeping the 4° phone tilt, `Explore project` hover overlay, and `Open slide deck` buttons) with Menno's new GardenLayer UI screenshot (`1024x639` WebP), and kept the LinkedIn hero chip icon ink on hover to match Resume/GitHub/X. Earlier: replaced `public/og-image.jpg` with the forest-green split OG card (`?v=13`, updated `og:image:alt` and `twitter:image:alt`); updated GardenLayer Overview **Why I built it** across all 4 slides (`gl-{169,43}-{day,night}-1.webp`) and `phoneDecks.ts` (tinted the 3 numbered reasons in muted sage/forest to separate them like DT, and replaced the startup sentence with invite-only alpha + full-stack AI-agent testing ground copy); updated Dungeon Tracker Overview subtitle across all 4 slides (`dt-{169,43}-{day,night}-1.webp`), `decks.ts`, and `phoneDecks.ts` (with `pre-line` on `.pd-hero__text`) so `Live at the table, and right at home in an online campaign.` starts on a new line; About Me showcase got `Recent builds` title, `Explore project` hover label, `Open slide deck` buttons, and 4° phone tilt; closing line `agentic workflows, QA and UX design` on 2 desktop lines (`.about__footer-copy` 64ch); 0G.ai proof reads `QA beta tester` (also `llms.txt`).
- **Live (8 Dec):** Updated OG image (`?v=12`, 1200x630, 173 KB) with bottom-left logo + name, wider top-left Talk to Menno card (660px), and subtle warm editorial vignette; replaced Substack with **X** (`https://x.com/zkMenno`) in About Me social chips and metadata; widened About Me content container (`--about-max: 1180px`, `--about-pad: 28px`) and aligned `.about__topbar-inner` and the portrait card flush with the content edges; widened About Me portrait card (`max-width: 372px`, `aspect-ratio: 4 / 3.6`) so `AI-Native Product Builder | QA & UX Reviewer` sits on one line, and balanced all three `What I do` focus cards; updated `og:description` / `twitter:description` to `"Step into my agentic builder studio to explore my portfolio and live apps."`, and shipped `37c3d20` (0G.ai `Nov 2026`). Earlier 7 Dec: updated About Me `What I do` lead (`Agentic workflows. Human judgement. Here's how I put both to work.`) and closing footer (`building toward a Solarpunk future`); switched all `Get in touch` / email links and metadata across About Me, 3D Studio `ContactMenu`, JSON-LD, SEO fallback, and `llms.txt` to `hi@menno.vg`; replaced `How my Studio works` with GardenLayer (laptop frame) + Dungeon Tracker (mobile frame) product screenshots (`c494bad`), removed portrait `3D Studio live` pill + updated portrait title + refreshed all 4 Portfolio descriptions (`68df3e5`), aligned About Me CTA pairs (`72bbb35`), updated all 20 Dungeon Tracker slides with gold accent bars and faded wireframe d20 watermarks (`aab3bf3`), updated GardenLayer to **Invite-only Alpha** + `gardenlayer.com` incl. slides (`bb620fa`), updated 0G.ai dates (`fea08ce`), added sticky topbar `3D Studio` button (`db01e4c`), highlighted main Portfolio cards (`cdc77ba`), and refreshed OG image + SEO (`7708b8c`, `aa6c5cc`, `35cb965`, `95d1d77`). Admin server still not running, so `/api/*` and `/admin*` answer 503.
- **Console on a normal visit:** zero console errors and zero `/api/*` requests (`T-042` gated `/api/content` to `/admin`, matching `/api/admin/me`).
- **Performance (`T-011`, `T-042`, `T-043`):** instanced repeated static props (`StaticInstanced.tsx`, Studio draw calls `547 -> 470`, exterior `762 -> 614`), idle shader/texture warmup (`SceneWarmup.tsx`), throttled `CodingTv`, shadow stride 3/4, event-driven `usePinLayout` with 4 px hysteresis and 12 px safe viewport clamping (zero idle pin jitter, zero right-edge clip), `StudioCanvas` single-owner `frameloop`, and render-blocking `index.css` trimmed by ~18 KB. Lighthouse baseline (`T-042`, headless SwiftShader): Mobile Perf 61 / A11y 100 / BP 100 / SEO 100; Desktop Perf 61 / A11y 100 / BP 100 / SEO 100.
- **Phones (`T-038`, `T-011`, `T-040`, `T-041`, `T-043`):** portrait load view on Menno (x 0.50, FOV 50); one-finger pan, pinch, Google-Maps-direction twist, double-tap, + / - / reset; expanded pins clamp cleanly inside 12 px viewport margins with obstacle tucking and show a touch-only 44 px blue CTA row (`Open project ->` / `Open About me ->`), with touch hover/focus suppression so taps never stick; project decks render inside the same device frame as About Me (including landscape phones) with per-brand DT/GL/EV themes, foil logos, More/Less toggles, fixed back-swipe, and scrollable tab bar; About Me uses 19/18/24 px type, 44x44 close target, proof links, real brand social SVGs, and unified leaf-green `.cta-touch`; 360 px Settings uses a 2x2 theme grid.
- **EV Shortlist (`T-039`):** primary link points to `https://evshortlist.com` (`Visit EV Shortlist` + `Coming soon` tag on desktop, `Visit EV Shortlist (coming soon)` on phone) with GitHub as secondary (`code: true`), `Prototype` + `Open source` badges, and updated GL 20 Oct / DT 22 Oct timeline copy.
- **Precompressed copies gated (`T-044`):** `vite.config.ts` gates `.br` / `.zst` / `.gz` sidecar generation behind `PRECOMPRESS=1` (off by default), so default `npm run build` outputs zero sidecars until `AppInfra` #241 fixes Caddy (`encode` + `file_server precompressed` returning 206). Caddy still compresses on the fly.
- **Posters:** re-captured on `main` (wide + tall, Light + Dark).
- **Live problem (unchanged):** the `mennovg` admin container is not running; Caddy's static fallback serves the site (`T-015`).
- **Review rule:** no cross-model reviews on mennovg (Menno, 3 Dec); ship after a self-check (build + screenshots).
- **Visual direction:** Studio Ghibli / Solarpunk paper-craft isometric 3D diorama. Full details and technical guardrails (strict CSP, no coplanar faces, camera `near = 0.5`, no `logarithmicDepthBuffer`, `AppInfra` rules) live in [AGENTS.md](../AGENTS.md).

## In progress / queued
- **Needs Figma (from Round 4 + Feedback hub):**
  - Replace the 3 placeholder focus-card SVGs in `src/assets/icons/about/` (`product-building.svg`, `ai-qa.svg`, `ai-workflow.svg`) with the paper-cutout icons from Figma (`T-040`).
  - Update GL Overview + Timeline slides in Figma from "Invite-only beta" to "Private alpha" (alongside the GL 20 Oct and DT 22 Oct timeline copy) and re-export `gl-{169,43}-{day,night}-{1,2}.webp` and `dt-{169,43}-{day,night}-2.webp`.
  - Update the 4 "HOW DESIGN WORKS" cards on the Design slides in Figma (DT `YW7SgtMdRKfDmxVHpqp2jM`, GL `X7HUDVXLlvu6c02vat1cOI`, EV `eVBs1ryKJ7gtiJcp8o1GQf`) to: (1) Concepts & brand direction, (2) Style iteration with Figma MCP, (3) Brand identity & design system, (4) AI-assisted UX, user flows & customer journey; then re-export `{dt,gl}-{169,43}-{day,night}-4.webp` and `ev-{169,43}-{day,night}-3.webp`. (Phone decks `phoneDecks.ts` and `decks.ts` metadata already updated.)
- **Small follow-up:** code-splitting unused popup/deck CSS (~14 KiB) from `index.css` (`T-042` verdict: later).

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
