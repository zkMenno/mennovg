# Handoff Log

Append-only task log, newest entry at the top. Keep entries short: date, prompt title, 3-5 bullets, files touched, and any deviations from the prompt.
When this file passes about 40 entries, roll the oldest entries into a one-paragraph summary at the bottom.


## 2026-12-17 | Claude | V1 done, fast lane kept
- Menno declared V1 done (17 Dec). Personal site, so direct-to-live deploys stay after build + smoke; ask first only for big visible changes. Updated AGENTS.md §1, CLAUDE.md, GEMINI.md, collab/WORKFLOW.md, handoff/STATUS.md. AppInfra guardrails unchanged.

## 2026-12-17 | Claude | Docs tidy: board, inbox archive, status snapshot
- State checked: 0 open PRs, 0 open issues; live `menno.vg` serves `main` content.
- `collab/BOARD.md`: removed the `T-015` row from Blocked (the `/admin` CMS was removed 9 Dec); Done history kept.
- `collab/INBOX.md`: all resolved messages (round 4 and earlier, all merged and deployed) moved verbatim to the new `collab/INBOX-ARCHIVE.md`; Open Messages is empty.
- `handoff/STATUS.md`: condensed the long 8 Dec bullets and repeats, dropped the stale admin 503 note, kept only Needs-Figma items and the CSS split as queued, added an open question on GL wording ("Private alpha" in the Figma todo vs "Invite-only alpha" in code).
- Files touched: `collab/BOARD.md`, `collab/INBOX.md`, `collab/INBOX-ARCHIVE.md`, `handoff/STATUS.md`, `handoff/LOG.md`. Docs only.

## 2026-12-13 | Antigravity | Fix hover highlight border cut-offs on station edges
- Replaced Three.js's area-weighted `computeVertexNormals()` with angle-weighted vertex normals (`computeAngleWeightedNormals`) in `src/scene/HoverHighlighter.tsx`.
- Area-weighted normals collapsed corner normals onto the largest face on thin boxes (kitchen island countertop, Menno's desk, D&D tabletop, EV whiteboard) and flat cylinders (stools), leaving thin edges and corners with near-zero outward extrusion. Angle-weighted normals produce symmetric corner normals independent of aspect ratio and quad triangulation.
- Verified with `npm run build` and before/after headless Chrome hover screenshots of all 4 stations (`me`, `garden`, `dnd`, `ev`); `npm run smoke` passed all About, Studio, keyboard, and axe checks; its 5 failures (phone deck footer scroll-hide, SwiftShader context-loss "scene comes back", and a desktop `Cannot read properties of null (reading 'trim')` page error after context loss) reproduce identically on the previous commit `6ff08bc`, so they are pre-existing.
- Files touched: `src/scene/HoverHighlighter.tsx`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-12 | Antigravity | Enlarge portrait role text while keeping one line across all widths
- Made `.about__portrait-meta` an inline-size container (`width: 100%; container-type: inline-size;`) and sized `.about__portrait-role` with `clamp(10.5px, 4.6cqi, 15.5px)` and `letter-spacing: -0.02em` in `src/components/about.css`, removing the redundant phone-only override.
- Verified in headless Chrome across 320 / 360 / 390 / 768 / 1020 / 1440 px: 1 line and zero overflow at every width (`11.7 px` at 320, `13.5 px` at 360, `14.9 px` at 390, `12.2 px` at 768/1020, `15.5 px` at 1440), plus `npm run build` clean.

## 2026-12-12 | Antigravity | Switch license to GNU AGPL v3.0
- Replaced `LICENSE` (previously GNU GPL v3.0) with the official GNU Affero General Public License v3.0 (`AGPL-3.0`) text.
- Confirmed no other source files or `package.json` referenced GPL-3.0.
- Files touched: `LICENSE`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-12 | Antigravity | Clean up and integrate Portfolio showcase cards
- Split `"Open any project for its full slide deck."` into its own paragraph with vertical spacing (`.about__section-lead + .about__section-lead { margin-top: 8px; }`).
- Integrated the GardenLayer laptop and Dungeon Tracker phone device mockups directly into the two featured Portfolio cards (`src/components/AboutMe.tsx`, `src/components/about.css`), placing each product logo + status badge right above its drafting-dot-grid device stage, followed by the description and `Open deck` + live-link footer.
- Aligned both featured cards across all 4 rows on desktop via CSS subgrid (`minmax(0, 1.38fr) minmax(0, 1fr)`), stacking to single-column cards at `<= 860 px`, and removed the superseded `.about__showcase` styles.
- Checked: `npm run build` clean; headless Chrome screenshots verified at 1440 px, 768 px, and 390 px; `npm test` passed all About Me layout, one-row action (`55/55/55/55`), keyboard focus, and axe checks across 320/360/390/1280 px.

## 2026-12-12 | Antigravity | Shift positioning to Agent Orchestration, promote tagline
- Promoted `Agentic workflows. Human judgement.` to the About Me hero `h1`, paired with `"Hey, I'm Menno. I orchestrate AI agent teams to ship real products, and act as the quality gate on UX, design, LLM evaluation and QA."` (`src/components/AboutMe.tsx`).
- Replaced `Agentic Product Builder` with `Agent Orchestration` across the portrait role (`Agent Orchestration | QA & UX Review`, 36 glyphs so it stays one line), first focus card, current experience role (`Independent Agent Orchestrator & AI Implementor`), Studio pin description, `index.html` (title, meta, OG/Twitter, JSON-LD, fallback), `src/App.tsx`, `src/components/Hud.tsx`, `public/llms.txt`, and `public/site.webmanifest`.
- Checked: `npm run build` clean; `npm run smoke` passed all About Me layout, keyboard focus, and axe checks across 320/360/390/1280 px (pre-existing phone deck scroll-hide and SwiftShader WebGL context-loss recovery failures unrelated to copy).

## 2026-12-11 | Claude | EV phone deck CTA fits
- Phone deck CTA `Visit EV Shortlist (coming soon)` -> `Visit EV Shortlist` (`phoneDecks.ts`), matching desktop; it was cut off at 390 px. The Status card still says Working prototype.

## 2026-12-11 | Claude | Phone deck sections, one-line role
- Phone decks (all 3 projects, every tab) read as sectioned pages: an optional `section` on each block in `phoneDecks.ts` renders as a heading with a rule (`.pd-sec`, deck head font, 20 px). Overview: TL;DR, Status, Features, Why I built it, My role (EV: In numbers). Build process: TL;DR, How a change ships, Learning loop, The rulebook. Design: TL;DR, How I design, Light and dark (EV: Brand kit). Tech stack: TL;DR, Layer by layer. Timeline: Timeline.
- New `tldr` block: a one-line summary card at the top of Build process, Design and Tech stack. A section heading that repeats a block's own title replaces it (quote, note, docs).
- About Me card role `Agentic Product Builder | QA & UX Review` stays on one line at every width (nowrap, 0.72rem and -0.025em on desktop and tablet, `clamp(11px, 3.4vw, 15px)` on phones). Measured one line at 320 to 1440 px.
- Checked: build, smoke, headless shots of all deck tabs at 390 px.

## 2026-12-10 | Claude | Desktop-first vs mobile-first, robot lines, pin copy
- GardenLayer is desktop-first, Dungeon Tracker mobile-first: said in the About Me Portfolio lead, both Overview slides (new pill next to the status pill in all 8 WebPs, drawn in Figtree 700 / Alegreya SC 700 from @fontsource), deck leads + Live hotspot tooltips (`decks.ts`) and phone decks (badges + `more`).
- Robot toast now rotates 5 "They don't know..." lines (`propLines.ts` `robot`).
- Pin copy cut to 2 lines: Talk to Menno ("Hello! I design, build and test apps with AI agents and human judgement.") and Dungeon Tracker.
- OG/Twitter title is `Agentic Product Builder | QA & UX Review`; phone prop-toast X is 30 px (44 px tap area via ::before).

## 2026-12-10 | Claude | About Me fixes, GL slide shadows, cat cabinet, toast X
- About Me: subhead back to the 2-line version; card role is `Agentic Product Builder | QA & UX Review`; Dungeon Tracker phone centred in its cell; menno.vg and EV Shortlist card copy trimmed to 2 lines; topbar CTA order is now Resume, Get in touch (with arrow), Builder Studio.
- GardenLayer Overview + Design WebPs (all 8): bottom card shadows (0,3 hard, 2x = 6 px) were clipped in the Figma export; patched in the pixels. The Figma frames are still older than the WebPs (copy differs); clip content is now off on those containers so a future re-export won't clip.
- Removed the empty sage-topped cabinet where the cat used to sleep (StationMenno, WalkingMenno obstacle).
- Prop toast X: cream ring, cream fill + moss X on hover, cream focus ring (was blue).
- Deployed via AppInfra #350; version.json shows 14d339d.

## 2026-12-10 | Claude | Naming: Agentic Builder Studio
- Menno: "Solarpunk studio" is out; the Studio is the Agentic Builder Studio (visible UI keeps "Builder Studio"). README title/intro and AGENTS.md intro updated. Visible copy already had no "Solarpunk studio" or "3D portfolio" wording (checked by grep); code comments left as is.
- Tablet pass deployed: AppInfra #349, menno.vg/version.json = 468c578.

## 2026-12-10 | Claude | Tablet pass + agentic keywords
- Tablets (641-1199 px, height > 520): About Me fills the screen (`index.css`); 601-1020 px containers get a two-row topbar (Resume, Builder Studio, Get in touch + section nav) and a two-column hero (`about.css`). Touch screens: 44 px controls, 44 px hit areas on inline links.
- Render loop pauses whenever About Me or a deck is open, at every width (`StudioCanvas.tsx`, was phones only); lets tablet landscape screenshots finish.
- One h1: the About headline (HUD's sr-only h1 only when About is closed); section titles h2, card titles h3 (fixes axe heading-order). `html` ground colour before first paint.
- Get in touch is the first hero/footer button; Builder Studio is an outline button there (`about__btn--studio-ghost`). Recent builds devices moved above the Portfolio cards (captions and duplicate buttons removed, dead CSS deleted).
- Copy/SEO: "Agentic Product Builder | LLM Evaluation | QA & UX Review"; "agentic engineering" in subhead, meta, JSON-LD (`knowsAbout` adds Agentic Engineering, Multi-Agent Orchestration), llms.txt, manifest; no "3D portfolio" wording. Checked: build, smoke, headless shots at 820x1180 and 1180x820.

## 2026-12-09 | Claude | Removed the /admin CMS
- Menno: not using it, can rebuild from history. Deleted `src/admin/` (AdminOverlay, InlineEditable, admin.css), `server/` (Node server, TOTP, tests), `Dockerfile`, `.github/workflows/build-image.yml`.
- `src/data/contentStore.tsx` is now a static `useContent()` returning `STATIONS`; `ContentProvider` and the inline editing wrappers in `AboutMe.tsx` are gone.
- `npm test` = `npm run smoke`. README/AGENTS/STATUS updated. Not touched: the unused `mennovg` service and `/api`/`/admin` routes in AppInfra (needs Menno's OK + reviewer).

## 2026-12-09 | Claude | Hardening: smoke + a11y test, deploy-lag check, audit fixes
- `scripts/smoke/smoke.mjs` (+ `npm run smoke`): layout, audio, keyboard, context-loss and axe checks at 320/360/390/1280; added to the AGENTS.md deploy steps.
- `vite.config.ts` writes `dist/version.json`; `scripts/deploy-lag.mjs` + `.github/workflows/deploy-lag.yml` (07:17/15:17 UTC, seconds per run).
- Fixes: `src/scene/safeCompile.ts` (context-loss-safe compile, used by `StudioCanvas` + `SceneWarmup`); pins `aria-describedby`; dialog `aside` -> `div`; 320 px Portfolio overflow (`minmax(0, 1fr)`); deck CTA mark hidden <= 340 px; render loop paused behind phone sheets (`sheetOpen` prop).
- Lighthouse in this container is dominated by software WebGL (scores swing 29-45 mobile); FCP ~3.4 s, LCP ~4.2 s, CLS 0.001, A11y 100.

## 2026-12-09 | Claude | Mobile pass: phone sheets, sound off, About + deck tidy
- Sound: `readSoundMode()` falls back to `off` (was `auto`), so nothing plays until the visitor opts in.
- Phone sheet (`src/styles/phone-sheet.css`, imported from `DetailDrawer.tsx`): ≤ 640 px drops the tablet bezel/frame for About Me and decks; the close X is pinned into the top row.
- About Me (phones): no section nav, brand + Builder Studio + X topbar; Resume chip moved into the portrait card (all widths); socials `nowrap` (labels hidden < 360 px, `aria-label` kept); `Open slide deck` -> `Open deck`; card/showcase spacing up (36/40 px, dashed divider before Dungeon Tracker); portrait 4:3.
- PhoneDeck: one-row footer (CTA + 48-50 px GitHub icon button with `aria-label`), absolutely placed and hidden on scroll-down (`pd-cta--hidden`, back on scroll-up/end/slide change); tabs 40 px / 15 px.
- HUD: phone menu in the header (`hud-actions--compact`, 48 px), dock = Get in touch only, toast offset + touch hint moved; `.scene-pin__desc` 16/17 px, darker ink.
- Checked: `npm test`, `npm run build`, headless Chrome screenshots at 360, 390 and 1280 px (desktop frame and nav unchanged), no page errors.

## 2026-12-09 | Claude | DT pin label sentence case
- `hoverVerb` `Join the Campaign` -> `Join the campaign` (`src/data/stations.ts`) to match the other pins; also `AGENTS.md` and `scripts/mobile-audit/audit.mjs`.

## 2026-12-09 | Claude | White-screen fix, Portfolio intro line break, DT slide contrast + bullet
- **White screen:** root cause is WebGL context loss (canvas blanks, HTML pins/HUD stay). `src/scene/StudioCanvas.tsx` now listens for `webglcontextlost`/`webglcontextrestored`, shows the static poster (`.boot-poster.world-fallback`) while lost, and remounts the Canvas on a fresh context (on restore, or after 3 s); a second loss drops to the low tier. Ignores the loss r3f fires when it disposes a retired Canvas. Logs `[world]` warnings. Verified with `WEBGL_lose_context` in headless Chrome: poster during loss, live scene back after.
- **Portfolio intro:** `Open any project for its full slide deck.` starts on its own line (`<br />` in `AboutMe.tsx`).
- **DT slides:** white text on the dark-gold (`#83580D`) pills on Day frames (Overview `Public beta`, Timeline `Now` milestone, Design `Light`, also Night Design `Light`), about 6.2:1; Character sheet bullet now `8 looks, light and dark, matching dice` (one line), also in `phoneDecks.ts`. Same edits made in Figma (`YW7SgtMdRKfDmxVHpqp2jM`).
- **Deviation:** the DT Figma frames are older than the shipped WebPs (Why I built it, subtitle, Design step cards, gold top bar), so only the changed regions were patched into the existing WebPs instead of a full re-export. Slide 3 (Build process) not re-exported. Bring Figma back in sync before the next full DT export.
- Files touched: `src/scene/StudioCanvas.tsx`, `src/index.css`, `src/components/AboutMe.tsx`, `src/data/phoneDecks.ts`, `src/assets/slides/dt-{169,43}-{day,night}-{1,4}.webp`, `dt-{169,43}-day-2.webp`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | Compact carport dashboard close button and click-outside dismiss for prop toasts
- Moved `.ev-badge__close` inline into `.ev-badge__row` in `src/scene/SolarpunkProperty.tsx` and styled it as a `22px` visible circle with a `40px` invisible hit area (`::after { inset: -9px }`) and roomier card padding (`11px 14px`) in `src/index.css` so it no longer overlaps `+5.2 kW` or `5.2 kW`.
- Added capture-phase `pointerdown` / `pointerup` outside-click listeners (ignoring camera drags >8 px) to both open prop toasts (`src/App.tsx`) and the carport dashboard (`src/scene/SolarpunkProperty.tsx`) so clicking anywhere outside closes them like normal popups.
- Verified with `npm test` (8/8) and `npm run build`.
- Files touched: `src/scene/SolarpunkProperty.tsx`, `src/index.css`, `src/App.tsx`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | Rename 3D Studio wording to Builder Studio everywhere
- Replaced all user-facing `3D Studio` / `Explore Studio in 3D` wording in `src/components/AboutMe.tsx` with `Builder Studio` (`Explore my Builder Studio`, `Builder Studio`, `Explore Builder Studio`, `Loading Builder Studio...`).
- Updated metadata descriptions and image alt text in `index.html`, `server/index.mjs`, and `public/site.webmanifest` from `3D studio` to `builder studio`.
- Verified with `npm test` (8/8) and `npm run build`.
- Files touched: `src/components/AboutMe.tsx`, `index.html`, `server/index.mjs`, `public/site.webmanifest`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | Keep last My AI journey timeline item on one line
- Moved `max-width: 70ch` off `.about .ai-timeline__text` onto `.about .ai-timeline__intro` only in `src/components/about.css` so the `Late 2026` entry (`Building and shipping live web apps with multi-model AI coding agents (Claude & Gemini)`) sits on a single line on desktop instead of wrapping `Gemini)`.
- Verified with `npm test` (8/8), `npm run build`, and headless Chromium screenshots at `1440x900` and `1280x800`.
- Files touched: `src/components/about.css`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | Enlarge Recent builds device caption text
- Bumped `.about__device-name` from `1.12rem` to `1.45rem` and `.about__device-sub` from `0.76rem` to `0.94rem` (with `gap: 4px` on `.about__device-cap`) in `src/components/about.css` so the GardenLayer and Dungeon Tracker titles and subtitles above the devices are clearly readable and stay on one line on desktop.
- Set mobile (`<= 768px`) overrides to `24px` for `.about__device-name` and `16px` for `.about__device-sub` to match the rest of the About Me mobile type scale.
- Verified with `npm test` (8/8), `npm run build`, and headless Chromium screenshots at `1440x900` and `390x844`.
- Files touched: `src/components/about.css`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | Replace Me tags with bottom-right person icons everywhere
- Removed all floating `Me` / `ME` pill tags from the 8 Build process WebP slides (`gl-{169,43}-{day,night}-3.webp` and `dt-{169,43}-{day,night}-3.webp`) and drew a crisp stroked person icon (no `'Me'` text) in the bottom-right corner of each of the 5 boxes per slide.
- Updated `MeBadge` in `src/components/PhoneDeck.tsx` and `.pd-me` in `src/styles/phone-deck.css` to render only the person icon in the bottom-right corner of `.pd-card`, `.pd-chip`, and `.pd-step` boxes (with an inline icon in `.pd-role`), and removed unused `--pd-me-bg` / `--pd-me-text` CSS variables.
- Updated screen-reader `lead` copy in `src/data/decks.ts` from "The Me badges" to "The person icons".
- Files touched: `src/assets/slides/{gl,dt}-{169,43}-{day,night}-3.webp`, `src/components/PhoneDeck.tsx`, `src/styles/phone-deck.css`, `src/data/decks.ts`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | Move Recent builds titles above devices and buttons below
- Moved `.about__device-cap` (title + subtitle) above each device screenshot in `src/components/AboutMe.tsx`, keeping `Open slide deck` buttons centered below each device.
- Updated `.about__showcase` (`align-items: stretch`, `1.85fr / 0.85fr`) and `.about__device` (`height: 100%; justify-content: space-between`) in `src/components/about.css` so titles align across the top and buttons align across the bottom, and removed unused `.about__device-foot`.
- Files touched: `src/components/AboutMe.tsx`, `src/components/about.css`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | Swap phone screenshot to Dungeon Tracker nat 20 roll and set 3deg tilt
- Converted `Dungeon_Tracker_nat20_roll_iPhone.png` to `src/assets/screenshots/dungeontracker-sheet.webp` (`473x1024`, 52 KB WebP) and updated `<img>` dimensions and alt text in `src/components/AboutMe.tsx`.
- Set `.about__phone-frame` to `transform: rotate(3deg)` and `max-width: 186px`, and matched `.about__phone-screen` to `aspect-ratio: 473 / 1024` in `src/components/about.css` so the full roll card displays unclipped.
- Files touched: `src/assets/screenshots/dungeontracker-sheet.webp`, `src/components/AboutMe.tsx`, `src/components/about.css`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | Update Dungeon Tracker showcase subtitle to D&D Beyond companion app
- Updated the Dungeon Tracker `Recent builds` showcase subtitle in `src/components/AboutMe.tsx` to `D&D Beyond companion app`.
- Files touched: `src/components/AboutMe.tsx`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | Replace muddy olive --about-sage with crisp forest green
- Swapped `--about-sage` in `src/components/about.css` from muddy olive `#445e3e` / `#a2cc98` to crisp forest green `#245c36` (light, 7.5:1 AAA contrast on `#faf8f4`) and `#7fcf9a` (dark), matching the `#2f7a3e` sprout brand hue on active nav pills (`Portfolio`, etc.), `Open slide deck` buttons, badges, and subtle dot-grid/rings.
- Files touched: `src/components/about.css`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | Inline Open slide deck buttons and 4-word captions in Recent builds showcase
- Wrapped each showcase device caption and `Open slide deck` button in `.about__device-foot` (`src/components/AboutMe.tsx`, `src/components/about.css`) so the button sits inline to the right of the left-aligned title/subtitle on one row (widened phone column to `minmax(320px, 0.95fr)` so both devices stay single-row on desktop).
- Updated showcase subtitles to crisp 4-word copy: `Plan your permaculture garden` (GardenLayer) and `Live D&D table companion` (Dungeon Tracker).
- Files touched: `src/components/AboutMe.tsx`, `src/components/about.css`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | New GardenLayer laptop screenshot, restyled showcase stage, and ink LinkedIn hover
- Replaced `src/assets/screenshots/gardenlayer-map.webp` with Menno's new GardenLayer UI screenshot (`1024x639`, 104 KB WebP) and updated `<img>` dimensions in `src/components/AboutMe.tsx`.
- Upgraded `.about__showcase` in `src/components/about.css` onto a drafting-paper `var(--about-surface)` stage with balanced laptop-led proportions (`1.95fr` vs `0.72fr`, phone `max-width: 196px`) and sleeker bezels/base while preserving `98506f3`'s `Recent builds` title, `Explore project` hover overlay, `Open slide deck` buttons, and 4 deg phone tilt.
- Removed `.about__social--linkedin` blue hover override in `src/components/about.css` so `Resume`, `LinkedIn`, `GitHub`, and `X` all stay site ink on hover/focus.
- Files touched: `src/assets/screenshots/gardenlayer-map.webp`, `src/components/AboutMe.tsx`, `src/components/about.css`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | Replace OG image with forest-green split card (?v=13)
- Replaced `public/og-image.jpg` byte-for-byte with the attached `og-image-forest-1200x630.jpg` (note: chat upload downscaled the attachment to 1024x537, 113 KB before it reached the VM; flagged for optional `.zip` swap to 1200x630).
- Bumped cache-buster from `?v=12` to `?v=13` across `og:image`, `twitter:image`, JSON-LD, and `server/index.mjs`, and updated `og:image:alt` and `twitter:image:alt` to `"Menno van Ginkel. Agentic workflows. Human judgement. Illustrated 3D studio with Menno at his desk."`.
- Files touched: `public/og-image.jpg`, `index.html`, `server/index.mjs`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | Update GardenLayer Overview Why I built it (tinted reasons + portfolio-friendly closing copy)
- Patched all 4 GardenLayer Overview slide images (`src/assets/slides/gl-{169,43}-{day,night}-1.webp`) in Figtree Regular: tinted the 3 numbered reasons in muted forest-sage (`#3B6244` day, `#B2CEB0` night) to gently separate them like Dungeon Tracker, and replaced the startup sentence with `GardenLayer solves all three and is now in invite-only alpha with real gardeners and designers. It has also become my testing ground for shipping a full-stack product with AI agents.`
- Synced `src/data/phoneDecks.ts` to match.
- Files touched: `src/assets/slides/gl-{169,43}-{day,night}-1.webp`, `src/data/phoneDecks.ts`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | Update Dungeon Tracker Overview subtitle (new line + online campaign copy)
- Updated all 4 Dungeon Tracker Overview slide images (`src/assets/slides/dt-{169,43}-{day,night}-1.webp`) in exact Alegreya 400 (preserving the faded wireframe d20 watermark) so the subtitle reads `A companion to D&D Beyond for players and DMs: the character sheet, the DM screen and a shared map.` with `Live at the table, and right at home in an online campaign.` on a clean second line.
- Synced `src/data/decks.ts`, `src/data/phoneDecks.ts`, and added `white-space: pre-line` to `.pd-hero__text` in `src/styles/phone-deck.css` so phones also break cleanly before `Live at the table...`.
- Files touched: `src/assets/slides/dt-{169,43}-{day,night}-1.webp`, `src/data/decks.ts`, `src/data/phoneDecks.ts`, `src/styles/phone-deck.css`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | OG image: bottom-left brand bar, wider card, warm editorial vignette (?v=12)
- Moved `.og-brand` back to bottom-left (`padding: 0 42px 24px`) and widened `.og-card` to 660px at top-left (`top: 22px; left: 32px`) now that sent WhatsApp cards unfold to full 1.91:1 width.
- Added a subtle radial warm vignette (`.og-vignette`) framing the 3D Studio perimeter so the bright outdoor edges step back behind the card and brand lockup.
- Regenerated `public/og-image.jpg` (1200x630) and bumped cache-busting to `?v=12` in `index.html` and `server/index.mjs`.
- Files touched: `scripts/generate-og/generate.mjs`, `public/og-image.jpg`, `index.html`, `server/index.mjs`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | Replace Substack with X (Twitter) in About Me and metadata
- Replaced Substack (`https://substack.com/@zkmenno`) with **X** (`https://x.com/zkMenno`) in `src/data/stations.ts` and `src/components/AboutMe.tsx`, adding the Simple Icons `x.svg` mark and removing unused `substack.svg` and `.about__social--substack` styles in `src/components/about.css`.
- Removed Substack from JSON-LD `sameAs`, SEO fallback HTML, and `public/llms.txt` (`index.html`, `public/llms.txt`, `server/index.mjs`).
- Files touched: `src/assets/icons/about/x.svg`, `src/assets/icons/about/substack.svg` (deleted), `src/data/stations.ts`, `src/components/AboutMe.tsx`, `src/components/about.css`, `index.html`, `public/llms.txt`, `server/index.mjs`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | Trim AI workflow implementation card second paragraph to 2 lines
- Shortened the second paragraph of the `AI workflow implementation` focus card in `src/data/stations.ts` to `"I also build Markdown knowledge bases that agents can read and keep fresh."` so all three `What I do` cards sit at an even, compact height.
- Files touched: `src/data/stations.ts`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | Widen About Me content container and align sticky header to content width
- Introduced shared `--about-max: 1180px` and `--about-pad: 28px` tokens in `src/components/about.css` (reducing left/right margins from `1040px / 36px` padding) and wrapped the sticky topbar contents in `.about__topbar-inner` (`src/components/AboutMe.tsx`) using the exact same max-width and horizontal padding.
- Right-aligned `.about__hero-visual` on desktop (`justify-content: flex-end`) so the portrait card, topbar `Get in touch` button, and content cards share crisp left/right alignment edges.
- Verified with `npm run build`, `npm test` (8/8), and 1440x900 headless Chrome screenshot.
- Files touched: `src/components/AboutMe.tsx`, `src/components/about.css`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | Widen About Me portrait card and compact QA & UX Reviewer card
- Widened `.about__portrait-card` (`max-width: 372px`) and `.about__hero-grid` portrait column (`minmax(364px, 372px)`) with `aspect-ratio: 4 / 3.6` in `src/components/about.css` so `AI-Native Product Builder | QA & UX Reviewer` fits cleanly on one line without growing the hero height.
- Tightened the `QA & UX Reviewer` focus card copy in `src/data/stations.ts` so all three `What I do` cards have balanced height and visual weight.
- Verified with `npm run build`, `npm test` (8/8), and 1440x900 headless Chrome screenshot.
- Files touched: `src/components/about.css`, `src/data/stations.ts`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | Center OG image layout for WhatsApp 4:3 and 1:1 crops (?v=11)
- Centered `.og-card` (600px wide) and `.og-bar` / `.og-brand` horizontally in `scripts/generate-og/generate.mjs` so both stay completely inside WhatsApp's 4:3 compose-bar crop and 1:1 square crops while keeping the full 1200x630 2x supersampled Studio frame.
- Regenerated `public/og-image.jpg` (1200x630) and bumped cache-busting to `?v=11` in `index.html` and `server/index.mjs`.
- Files touched: `scripts/generate-og/generate.mjs`, `public/og-image.jpg`, `index.html`, `server/index.mjs`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Gemini (Antigravity) | Update OG & Twitter description to Menno's copy
- Updated `og:description`, `twitter:description`, and `server/index.mjs` fallback to `"Step into my agentic builder studio to explore my portfolio and live apps."` (74 chars: no title repetition, fits cleanly across Telegram, WhatsApp, LinkedIn, and X).
- Files touched: `index.html`, `server/index.mjs`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-08 | Claude (feedback hub) | 0G.ai experience date: Nov 2026
- About Me Experience: 0G.ai role now reads `Nov 2026` instead of `Nov 2026 to Nov 2026` (`src/data/stations.ts`). Both resumes updated to match.
- Files touched: `src/data/stations.ts`, `handoff/LOG.md`.
- Deviations: not deployed (no AppInfra access in this chat); next deploy picks it up.

## 2026-12-07 | Gemini (Antigravity) | Update About Me What I do lead and Solarpunk footer copy
- Updated `me.subtitle` in `src/data/stations.ts` (`What I do` section lead) to `"Agentic workflows. Human judgement. Here's how I put both to work."` to echo the OG tagline.
- Updated the closing footer line in `src/components/AboutMe.tsx` to mention `"anything building toward a Solarpunk future."`.
- Files touched: `src/data/stations.ts`, `src/components/AboutMe.tsx`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-07 | Gemini (Antigravity) | Switch Get in touch and all email links to hi@menno.vg
- Replaced `4440002+zkMenno@users.noreply.github.com` with `hi@menno.vg` across `src/data/contact.ts` (3D Studio ContactMenu + About Me `Get in touch` CTAs), `src/components/AboutMe.tsx`, `index.html`, `public/llms.txt`, and `server/index.mjs`.
- Files touched: `src/data/contact.ts`, `src/components/AboutMe.tsx`, `index.html`, `public/llms.txt`, `server/index.mjs`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-07 | Gemini (Antigravity) | Replace How my Studio works block with GardenLayer (laptop) + Dungeon Tracker (mobile) screenshots
- Removed the `.about__story` ("How my Studio works") text block and its unused CSS from `src/components/AboutMe.tsx` and `src/components/about.css`.
- Added self-hosted WebP screenshots (`src/assets/screenshots/gardenlayer-map.webp`, `src/assets/screenshots/dungeontracker-sheet.webp`) rendered inside CSS laptop and mobile device frames (`.about__showcase`) that open each project's slide deck on click.
- Files touched: `src/assets/screenshots/gardenlayer-map.webp`, `src/assets/screenshots/dungeontracker-sheet.webp`, `src/components/AboutMe.tsx`, `src/components/about.css`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-07 | Gemini (Antigravity) | Update Talk to Menno pin copy, Come say hi line break, and OG metadata (?v=5)
- Updated `me.pinDescription` in `src/data/stations.ts` to `"Hey, I'm Menno. I design, build and test real apps with agentic workflows and human judgement.\n\nCome say hi."` and switched `.scene-pin__desc` in `src/index.css` to `white-space: pre-line` so `Come say hi.` renders on a clean new line after whitespace in both the live 3D Studio and the OG image.
- Synced `og:title`, `twitter:title`, `description`, and `server/index.mjs` defaults (`I design, build and test real apps with agentic workflows and human judgement | menno.vg`), regenerated `public/og-image.jpg` (248 KB, 1200x630), and bumped cache-busting to `?v=5`.
- Files touched: `src/data/stations.ts`, `src/index.css`, `index.html`, `server/index.mjs`, `scripts/generate-og/generate.mjs`, `public/og-image.jpg`, `handoff/LOG.md`.

## 2026-12-07 | Gemini (Antigravity) | Remove portrait 3D Studio pill, update title, and refresh Portfolio descriptions
- Removed the `3D Studio live` overlay pill from the About Me portrait frame (`src/components/AboutMe.tsx`) and deleted the unused `.about__studio-pill*` CSS rules (`src/components/about.css`).
- Updated the portrait subtitle under Menno van Ginkel to `AI-Native Product Builder | QA & UX Reviewer` to match the OG metadata.
- Updated all 4 Portfolio card descriptions (GardenLayer, Dungeon Tracker, menno.vg, EV Shortlist) in `src/data/stations.ts` and `src/components/AboutMe.tsx`.
- Files touched: `src/components/AboutMe.tsx`, `src/components/about.css`, `src/data/stations.ts`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-07 | Gemini (Antigravity) | Put Get in touch on the right in all About Me CTA pairs
- Reordered the sticky topbar (`.about__topbar-actions`) and closing footer (`.about__footer-actions`) CTA pairs in `src/components/AboutMe.tsx` so `StudioButton` (`3D Studio` / `Explore my 3D Studio`) comes first and `Get in touch` sits on the right, matching the hero CTA pair.
- Files touched: `src/components/AboutMe.tsx`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-07 | Gemini (Antigravity) | Add gold accent bars and faded wireframe d20 watermarks to Dungeon Tracker slides
- Updated all 20 Dungeon Tracker slides (`src/assets/slides/dt-{169,43}-{day,night}-{1..5}.webp`) to match the Figma deck styling: added top (4 px @ 1x) and bottom (2 px @ 1x) gold/brass accent bars and background-masked faded 3D wireframe d20 watermarks (large in the background on Overview and Timeline; smaller in the top-right corner on Build process, Design, and Tech stack).
- Files touched: `src/assets/slides/dt-*.webp`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-07 | Gemini (Antigravity) | GardenLayer Invite-only Alpha (incl. slides), D&D Beyond wording, and Inspect whiteboard pin
- Patched all 8 GardenLayer Overview (`gl-{169,43}-{day,night}-1.webp`) and Timeline (`gl-{169,43}-{day,night}-2.webp`) slide images using GardenLayer's Figtree fonts to show `gardenlayer.com`, `Invite-only alpha`, and `releases, invite alpha` / `Invite-only alpha, still shipping`, and updated every status/badge/tooltip/SEO string from `Private alpha` to `Invite-only alpha`.
- Updated Dungeon Tracker pin description, subtitle, portfolio description, JSON-LD, SEO fallback, and `public/llms.txt` to explicitly say `D&D Beyond`.
- Changed the EV Shortlist scene pin `hoverVerb` from `Next on the board` to `Inspect whiteboard` in `src/data/stations.ts` and `AGENTS.md`.
- Files touched: `src/assets/slides/gl-*-{1,2}.webp`, `src/data/stations.ts`, `src/components/AboutMe.tsx`, `src/data/decks.ts`, `src/data/phoneDecks.ts`, `index.html`, `public/llms.txt`, `server/index.mjs`, `AGENTS.md`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-07 | Gemini (Antigravity) | Update 0G.ai experience dates to Nov 2026 to Nov 2026
- Changed `0G.ai (freelance)` experience dates in `src/data/stations.ts` from `Nov 2026 to present` to `Nov 2026 to Nov 2026`.
- Files touched: `src/data/stations.ts`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-07 | Gemini (Antigravity) | Add 3D Studio button to sticky About Me topbar
- Added a `compact` mode to `StudioButton` and rendered it in `.about__topbar-actions` (`src/components/AboutMe.tsx`, `src/components/about.css`) so the live loading bar and sunflower `3D Studio` CTA stay visible in the sticky header when scrolling down.
- Tuned the `@container about` breakpoints (`1020px`, `860px`, `600px`) so `Resume` and `Get in touch` step down gracefully on narrower viewports while keeping the `3D Studio` pill pinned in the header (44 px min height on phones).
- Files touched: `src/components/AboutMe.tsx`, `src/components/about.css`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-07 | Gemini (Antigravity) | Add full highlighted border around the 2 main Portfolio cards
- Added a subtle full highlighted border (`1.5px` sage-tinted border + soft outer ring, deepening on hover) around `.about__portfolio-main .about__work` (GardenLayer and Dungeon Tracker) in `src/components/about.css` so they stand out cleanly from the secondary cards without top accent stripes.
- Files touched: `src/components/about.css`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-07 | Gemini (Antigravity) | Use gardenlayer.com instead of app.gardenlayer.com
- Replaced `app.gardenlayer.com` with `gardenlayer.com` across Portfolio card label, station links, desktop/phone deck metadata, SEO JSON-LD/fallback HTML, `public/llms.txt`, and `server/index.mjs`.
- Files touched: `src/components/AboutMe.tsx`, `src/data/stations.ts`, `src/data/decks.ts`, `src/data/phoneDecks.ts`, `index.html`, `public/llms.txt`, `server/index.mjs`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-07 | Gemini (Antigravity) | Open Graph preview image, tab title, and SEO/llms.txt refresh
- Generated 1200x630 `public/og-image.jpg` (~248 KB, JPEG q=94, under WhatsApp's 300 KB cap) directly from the live 3D Studio showing only the expanded `Talk to Menno` bubble at readable link-preview size + an enlarged bottom bar (`82px` Pixel sprout badge matching `Menno van Ginkel` in Aladin 50px + `AI-Native Product Builder | QA & UX Reviewer` in Alegreya 29px, `menno.vg` pill in DM Mono) via `scripts/generate-og/generate.mjs`, with `?v=4` cache-busting on `og:image` / `twitter:image`.
- Updated `<title>` to `Menno van Ginkel | AI-Native Product Builder`, added dynamic project tab titles in `src/App.tsx` (`<Project> | Menno van Ginkel` when GardenLayer, Dungeon Tracker, or EV Shortlist is open), and added full Open Graph (`og:image`, `og:image:width/height/type/alt`, `og:locale`) and Twitter/X (`summary_large_image`, `twitter:image`, `twitter:creator`) tags with OG title `I design, build and test products with AI agent teams | menno.vg`.
- Synced meta description, JSON-LD (`Person`, `WebSite`, `SoftwareApplication` including `evshortlist.com` + `codeRepository`), SEO fallback HTML, `public/site.webmanifest`, `public/llms.txt`, and `server/index.mjs` defaults to the updated About Me positioning.
- Files touched: `public/og-image.jpg`, `scripts/generate-og/generate.mjs`, `index.html`, `public/site.webmanifest`, `public/llms.txt`, `server/index.mjs`, `src/App.tsx`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-07 | Gemini (Antigravity) | Remove coloured top accent borders on Portfolio project cards
- Removed the 3 px coloured `border-top` accent rules (`.about__work--gl`, `.about__work--dt`) from `src/components/about.css` and cleaned up the unused `brandClass` / `about__work--primary` classes in `src/components/AboutMe.tsx`.
- Added a standing rule in `AGENTS.md` §3 never to use thick coloured top or side accent borders on cards.
- Files touched: `src/components/about.css`, `src/components/AboutMe.tsx`, `AGENTS.md`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-07 | Gemini (Antigravity) | Update GardenLayer status from Invite-only Beta to Private Alpha
- Updated every GardenLayer status, badge, pin label, deck tooltip, phone deck card, and SEO fallback across the repo from `Invite-only Beta` / `Beta` to `Private Alpha` / `Alpha` to match the live GardenLayer login flow.
- Flagged the baked Figma desktop slide images (`gl-{169,43}-{day,night}-{1,2}.webp`) under `Needs Figma` in `handoff/STATUS.md`.
- Files touched: `src/components/AboutMe.tsx`, `src/components/DetailDrawer.tsx`, `src/data/stations.ts`, `src/data/decks.ts`, `src/data/phoneDecks.ts`, `index.html`, `public/llms.txt`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-07 | Gemini (Antigravity) | About Me landing page hero + Portfolio showcase inside tablet frame
- Replaced the 2-column About Me sidebar/dashboard layout (`src/components/AboutMe.tsx`, `src/components/about.css`) with a full-width Solarpunk studio-folio landing hero inside the tablet frame: slim sticky topbar (BrandLockup, scroll-spy nav, Resume + Get in touch), drafting dot-grid hero with headline ("Hey, I'm Menno. I design, build and test products with AI.") + subhead, primary "Explore my 3D Studio" button with live loading progress fill, leaf-green "Get in touch" CTA, inline social chips, and a paper-craft framed portrait card with a live 3D Studio badge.
- Added a dedicated **Portfolio** section right below the hero fold: GardenLayer (`Invite-only Beta`) and Dungeon Tracker (`Public Beta`) as main cards (with light/dark brand logos via `evening` prop from `src/components/DetailDrawer.tsx`, direct deck buttons, and live links), plus `menno.vg` (`This site`) and EV Shortlist (`Early prototype`) as secondary cards.
- Refreshed What I do (3 focus cards + framed "How my Studio works" callout), My AI journey, Experience (clean hairline-divided editorial list), and a closing footer CTA; verified desktop (1440x900) and phone (390x844) screenshots, `npm test` (8/8), and `npm run build` green.
- Files touched: `src/components/AboutMe.tsx`, `src/components/about.css`, `src/components/DetailDrawer.tsx`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-07 | Gemini (Antigravity) | Update favicons and all menno.vg logos to green + white badge (Hero_mark)
- Updated the full favicon set (`public/favicon.svg`, `public/favicon.ico`, `public/favicon-32.png`, `public/apple-touch-icon.png`, `public/icon-192.png`, `public/icon-512.png`) from `Hero_mark.png` (`#2f7a3e` rounded square `rx=40`, `#f8f3ea` warm-white sprout at `scale(0.77)`), and added `?v=2` cache-busting to favicon links in `index.html`.
- Switched `BrandMark` (`src/components/BrandMark.tsx`, used by HUD top-left and About Me sidebar), the boot loader mark (`index.html`), and `src/assets/brand/{favicon,mark,mark-light}.svg` from the bare sage sprout to the same green + warm-white rounded-square badge, and removed unused `--brand-leaf` rules from `src/index.css`.
- Verified `npm test` (8/8), `npm run build`, and headless Chrome screenshots of `favicon.svg`, HUD, and About Me.
- Files touched: `public/favicon.*`, `public/apple-touch-icon.png`, `public/icon-*.png`, `src/assets/brand/*`, `src/components/BrandMark.tsx`, `src/index.css`, `index.html`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-07 | Gemini (Antigravity) | Merge Desk: `t-043-mobile-ux-pass` + `t-044-housekeeping`
- Merged `origin/t-043-mobile-ux-pass` (`bc99eff` -> `5c511f4`): combined T-043's 12 px expanded-pin viewport clamping, obstacle tucking, and persistent `usePinLayout` inside Studio with `main`'s T-011 4 px hysteresis and `observer.takeRecords()`; combined touch hover/focus suppression in `StationWrapper.tsx` with `pinExpand` collapse on mouse/keyboard hover.
- Merged `origin/t-044-housekeeping` (`3651f21` -> `b61fe8e`): updated `AGENTS.md` §3 while preserving `Copy voice`, `Life in the Studio`, and About Me first-load; kept two-word `Dungeon Tracker` with colon in `index.html`; kept `HEAD`'s refactored `renderIndexHtml()` inside `createServer()` in `server/index.mjs` (already colon-clean); gated `vite.config.ts` `precompress()` behind `PRECOMPRESS=1`.
- Verified `npm test` (8/8 pass), `npm run build` (`tsc && vite build`, 0 sidecars), zero middle dots across the repo, and preserved About Me first-load + Agentic Product Builder + 7 Experience roles + `ac7df3a` keyboard/scroll-spy fixes.
- Files touched: merged branch files + `collab/BOARD.md`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-07 | Gemini (Antigravity) | Ponytail review fixes (`aabea48..db87b5d`) + standing builder rules
- Wired standing Ponytail coding discipline into `AGENTS.md` §5, `collab/WORKFLOW.md`, and `collab/tasks/TEMPLATE.md` (`8d7ceaf`) so all builder chats follow it by default.
- Fixed `initialAboutOpen` keyboard bugs in `src/App.tsx`: `Escape` and `resetCamera` (`R`) now close initial About Me, and Arrow / WASD / Space / E / F keys no longer leak into the 3D scene behind the open modal.
- Removed dead `hasMoved` / `showHint` / `.hud-hint` plumbing (`App.tsx`, `Hud.tsx`, `index.css`) and dropped per-frame `getComputedStyle` + added `matchMedia?.` guard in `AboutMe.tsx`.
- Verified `npm run build` and `npm test` (8/8) green; deploying via `AppInfra` PR (no precompressed sidecars).

## 2026-12-07 | Gemini (Antigravity) | Expand About Me Experience roles to match resume & LinkedIn
- Replaced the 4-row condensed experience list in `src/data/stations.ts` with all 7 roles from Menno's resume: `QA & UX Product Reviewer` (0G.ai), `Independent AI Implementor & Product Builder`, `Content Marketing, Growth & Social Media Lead` (Edge City), `Marketing Content Manager` (dClimate), `Data Analyst, Electric Vehicles` (RVO), `Sustainability & Innovation Analyst` (Freelance), and `Front-End Developer & Graphic Designer` (EF2).
- Renamed the section tab and heading in `src/components/AboutMe.tsx` from `Past experience` to `Experience` since current roles are now included.
- Files touched: `src/data/stations.ts`, `src/components/AboutMe.tsx`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-05 | Gemini (Antigravity) | About Me focus card updates (Agentic Product Builder + remove EV Shortlist proof)
- Renamed the `product-building` focus card title from `Product building` to `Agentic Product Builder` in `src/data/stations.ts`.
- Removed `EV Shortlist` from `proof` and `proofParts` on the `product-building` focus card in `src/data/stations.ts` so it links only to GardenLayer and Dungeon Tracker.
- Files touched: `src/data/stations.ts`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Seamless overview background on load + loading progress bar in studio CTA button
- Kept the 3D camera at `overview` (`INITIAL_VIEW = 'overview'`) behind the initial About Me tablet (`src/App.tsx`) so the background matches the static poster with zero camera jump once the 3D scene finishes compiling.
- Broadcast boot progress from `LoadProgress` (`src/scene/LivingRoomScene.tsx`) into the About Me sidebar's `"Explore my studio in 3D"` button (`src/components/DetailDrawer.tsx`, `src/components/AboutMe.tsx`, `src/components/about.css`): greyed out with a live progress fill (`Loading 3D studio… %`) while compiling, then lighting up into the glowing sunflower-gold CTA as soon as `sceneReady` flips true.
- Files touched: `src/App.tsx`, `src/scene/LivingRoomScene.tsx`, `src/components/DetailDrawer.tsx`, `src/components/AboutMe.tsx`, `src/components/about.css`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Zoom out to exterior + charging dashboard on car/carport click from inside
- Clicking either the EV car or the solar carport/charger while in the indoor overview (`!isExterior`) in `src/scene/SolarpunkProperty.tsx` now calls `onExitHouse()` to smoothly zoom out to the exterior camera and opens the live charging dashboard.
- Files touched: `src/scene/SolarpunkProperty.tsx`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Keep dog visible by front door and add indoor visits (cat, wood burner, rug)
- Moved the dog's outdoor roaming spots in `src/scene/Dog.tsx` right onto the upper flagstone walkway by the front door (`z = 5.95..6.45`) so he is clearly visible from the starting Studio view.
- Replaced the static indoor standby with an obstacle-free indoor-outdoor routine: the dog trots between the front walkway and indoor stops (Menno's rug, visiting the sleeping orange cat by the 3D printer, and warming by the wood burner), returning to his rug to sleep in the evening.
- Files touched: `src/scene/Dog.tsx`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Load into About Me first + glowing "Explore my studio in 3D" button
- Set `INITIAL_VIEW` to `'me'` on normal visits (`src/App.tsx`), opened `drawerStation` immediately on initial paint (zero camera-glide wait), and hid `.boot-card` behind the open modal (`#boot-loader.is-behind-modal`) while the 3D Studio compiles quietly in the background.
- Renamed the sidebar button to `"Explore my studio in 3D"` (`src/components/AboutMe.tsx`) and styled it with a prominent sunflower-gold surface, breathing glow pulse, and gentle sheen sweep (`src/components/about.css`, respecting `prefers-reduced-motion`).
- Files touched: `src/App.tsx`, `src/components/AboutMe.tsx`, `src/components/about.css`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Literal hamburger menu icon + matching welcome card icon
- Replaced the three-line `menu` icon in `src/components/Icon.tsx` with an actual 24x24 hamburger SVG (domed bun, sage-green wavy lettuce accent, patty, bottom bun) matching the icon set's stroke style.
- Swapped the welcome card's settings bullet icon in `index.html` from a cog to a hamburger emoji to match.
- Files touched: `src/components/Icon.tsx`, `index.html`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Rewrite "Why I built it" in structured, non-quoted story paragraphs
- Replaced the quoted casual blurb in "Why I built it" on GardenLayer and Dungeon Tracker across all 8 Overview slide WebPs (`src/assets/slides/gl-*-1.webp`, `dt-*-1.webp`) and phone decks (`src/data/phoneDecks.ts`, `src/components/PhoneDeck.tsx`) with 3 structured, story-driven paragraphs (problem intro, numbered points, closing).
- Files touched: `src/assets/slides/gl-*-1.webp`, `src/assets/slides/dt-*-1.webp`, `src/data/phoneDecks.ts`, `src/components/PhoneDeck.tsx`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Update Design slides for all projects + GardenLayer pin copy
- Updated all 12 Design slide WebPs (GardenLayer, Dungeon Tracker, EV Shortlist; 16:9 and 4:3, Day and Night) in `src/assets/slides/` with larger, single-line step headings, richer descriptions per step, and no approved date while preserving icons, borders, shadows, and right-side design system panels.
- Updated GardenLayer's pin description in `src/data/stations.ts` to read `"My main product: a permaculture design platform, currently in invite-only beta."`.
- Files touched: `src/assets/slides/gl-*-4.webp`, `src/assets/slides/dt-*-4.webp`, `src/assets/slides/ev-*-3.webp`, `src/data/stations.ts`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Fix About Me active tab CSS cascade clash with .tablet-tab
- Moved `./fonts.css` and `./index.css` imports above `App` in `src/main.tsx` so base styles always precede component stylesheets (`about.css`, `tablet.css`, `phone-deck.css`) in the Vite CSS bundle.
- Removed the conflicting `tablet-tab` class from About Me's pill nav buttons (`src/components/AboutMe.tsx`) and made `.about__tab` self-contained in `src/components/about.css`, fixing the flat-bottom green box with blue text.
- Files touched: `src/main.tsx`, `src/components/AboutMe.tsx`, `src/components/about.css`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Make scene-pin Open project / Open About me button larger and symmetrical
- Changed `.scene-pin` to uniform outer padding (`6px` desktop, `4px` phone) and moved the extra right label padding onto `.scene-pin__row` and `.scene-pin__desc` (`src/index.css`) so `.scene-pin__open` has equal left, right, and bottom margins (`10px` desktop, `8px` phone) with concentric corners.
- Bumped `.scene-pin__open` size (`min-height: 40px`, `font-size: 0.95rem`, `padding: 0 16px` desktop; `min-height: 46px` phone).
- Files touched: `src/index.css`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Remove "Open to roles & freelance" badge from About Me
- Removed the `.about__badge` status tag from the About Me sidebar (`src/components/AboutMe.tsx`, `src/components/about.css`) and vertically centered the remaining `Get in touch` and `Resume` buttons beside the portrait.
- Files touched: `src/components/AboutMe.tsx`, `src/components/about.css`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Mustache shadow + NPC mustache, Timeline last tab, About Me section headings & spacing
- Replaced Menno's drawn mustache in `beardStyle === 'shadow'` with a soft upper-lip shadow (`src/scene/props/paperSprites.ts`), added `hasMustache` to `PaperCharacterLook` / `CharacterProps` (`src/scene/props/Character.tsx`), and gave seated D&D player 1 a mustache (`src/scene/StationDnD.tsx`).
- Moved the `Timeline` tab to the last position on all projects that have it (Dungeon Tracker and GardenLayer) in both desktop decks (`src/data/decks.ts`, `src/components/SlideDeck.tsx` via `fileIndex`) and phone decks (`src/data/phoneDecks.ts`).
- Increased About Me section heading sizes (`.about__section-title`: `1.85rem` desktop, `28px` phone) and whitespace between sections (`.about__section`: `margin-top: 30px; padding-top: 36px; gap: 18px;`) in `src/components/about.css`.
- Files touched: `src/scene/props/paperSprites.ts`, `src/scene/props/Character.tsx`, `src/scene/StationDnD.tsx`, `src/data/decks.ts`, `src/components/SlideDeck.tsx`, `src/data/phoneDecks.ts`, `src/components/about.css`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Pre-expand "Talk to Menno" pin on load (3D Studio visible first)
- Switched load flow to Option 2 per Menno: `INITIAL_VIEW` stays `'overview'` so visitors see the 3D Studio immediately, with only the `"Talk to Menno"` pin pre-expanded (`pinExpand.set('me')` on initial mount in `src/App.tsx`).
- Hovering or focusing any other station pin collapses the pre-expanded pin (`src/scene/StationWrapper.tsx`) so only one pin is ever expanded at a time.
- Enabled `.scene-pin--expanded` and `.scene-pin--hover` to show both the description and the `"Open project ->"` / `"Open About me ->"` button on desktop (`src/index.css`).
- Files touched: `src/App.tsx`, `src/scene/StationWrapper.tsx`, `src/index.css`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Open About Me immediately on load while 3D Studio loads behind it
- Changed `INITIAL_VIEW` in `src/App.tsx` to `'me'` on normal visits (`?poster-capture` still uses `'overview'`), imported `DetailDrawer` eagerly, and skipped the initial camera glide delay so About Me opens on first paint while the 3D Studio compiles quietly in the background.
- Hid `.boot-card` behind the open modal (`#boot-loader.is-behind-modal`) in `index.html` while keeping `.boot-poster` as the backdrop until `sceneReady`.
- Added an `"Explore 3D Studio ->"` button in the About Me sidebar (`src/components/AboutMe.tsx`, `src/components/about.css`) so visitors can step straight into the 3D Studio with one click.
- Files touched: `src/App.tsx`, `src/components/DetailDrawer.tsx`, `src/components/AboutMe.tsx`, `src/components/about.css`, `index.html`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Loading card instructions as emoji bullets
- Replaced the pill chips in the `#boot-loader` welcome card (`index.html`) with a clean bullet list with emoji icons (desktop 2-column grid, touch stacked).
- Files touched: `index.html`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Single-page About Me scroll-spy nav, My AI journey rename, dark-mode DT button
- Combined About Me (`src/components/AboutMe.tsx`, `src/components/about.css`) into one scrollable page (`Current focus`, `My AI journey`, `Past experience`) where the top pill nav indicates the current scroll position and jumps to each section (sticky on phone).
- Renamed the `AI timeline` heading to `My AI journey`.
- Restyled the desktop Dungeon Tracker open-app button (`.brand-btn--dt` in `src/index.css`, gold-foil dark-mode d20 mark in `src/components/DetailDrawer.tsx`) in Dungeon Tracker's "at sea" dark mode palette (`#122030` navy, `#e2b04a` lantern brass, `#ede3cc` parchment ink, `#72b4cf` sea Beta pill).
- Files touched: `src/components/AboutMe.tsx`, `src/components/about.css`, `src/components/DetailDrawer.tsx`, `src/index.css`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Split Early 2026 AI timeline entry into Early 2026 and Mid 2026
- Split the `Early 2026` AI timeline item in `src/data/stations.ts` into `Early 2026` (`Switched to Claude as daily driver, first experiments with Claude Cowork`) and `Mid 2026` (`Markdown file systems, Obsidian second brains, and Claude artifacts`).
- Files touched: `src/data/stations.ts`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Welcome loading card with nav hints + 3D smoothness pass
- Replaced the tiny floating `.hud-hint` pill (`src/components/Hud.tsx`) with a centered welcome loading card in `index.html` (`"You're entering Menno's AI-native building studio"` plus desktop and touch navigation chips).
- Smoothed initial load and runtime performance: halved surrounding forest tree count (`420 -> 210` in `src/scene/SolarpunkProperty.tsx`), deferred outdoor grounds mount by `2.2 s` after first frame (`src/scene/StudioCanvas.tsx`) so initial Studio interactions don't stutter, and halved shadow-map refresh frequency (`shadowStride 3/4 -> 6/8` in `src/scene/PerformanceGovernor.tsx`).
- Files touched: `index.html`, `src/components/Hud.tsx`, `src/scene/SolarpunkProperty.tsx`, `src/scene/StudioCanvas.tsx`, `src/scene/PerformanceGovernor.tsx`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Fix DT slide white flash, center loading card, add desktop pin Open buttons
- Fixed white flash when changing slides (especially Dungeon Tracker dark slides): preloaded and decoded all slides in `src/components/SlideDeck.tsx`, added `decoding="sync"`, added `data-slide-theme` to `.deck__frame`, and matched `.deck__track` backgrounds per brand & theme in `src/index.css`.
- Centered `#boot-loader` (`.boot-card`) in the middle of the viewport on desktop and mobile in `index.html`.
- Enabled `.scene-pin--expanded .scene-pin__open` ("Open project ->" / "Open About me ->") on desktop hover/focus as well as touch in `src/index.css`.
- Files touched: `src/components/SlideDeck.tsx`, `src/index.css`, `index.html`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | About Me: personal first-person voice across all 3 focus cards
- Rewrote all 3 focus cards (`Product building`, `QA & UX Reviewer`, `AI workflow implementation`) in `src/data/stations.ts` in warm, personal first-person "I" voice.
- Files touched: `src/data/stations.ts`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | About Me: rename AI QA & evaluation card to QA & UX Reviewer
- Renamed the middle focus card in `src/data/stations.ts` from `AI QA & evaluation` to `QA & UX Reviewer` and updated its copy to cover real user flows, AI outputs, edge cases, evidence-backed bug reports, and UX feedback.
- Files touched: `src/data/stations.ts`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | About Me: 3 focus cards after paragraph 1 + glide to GardenLayer Build process slide
- Reordered `FocusTab` in `src/components/AboutMe.tsx` so the 3 focus cards sit right after the first intro paragraph, followed by the remaining intro paragraphs and the AI timeline.
- Extended `ProofPart` in `src/data/stations.ts` with in-app `{ station, slideId }` targets and pointed `"The build process behind my apps"` to `{ station: 'garden', slideId: 'build' }` instead of the Dungeon Tracker GitHub URL.
- Wired `navigateToStation` + `targetSlideId` through `src/App.tsx` and `src/components/DetailDrawer.tsx` so clicking the link closes About Me, glides the 3D Studio camera to GardenLayer, and opens its `Build process` slide directly.
- Files touched: `src/data/stations.ts`, `src/App.tsx`, `src/components/DetailDrawer.tsx`, `src/components/AboutMe.tsx`, `src/components/about.css`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | About Me tablet aligned to menno.vg Brand Board
- Applied the `menno.vg` Brand Board palette to `src/components/about.css` in Day (`linen/100` `#F4EFE6` canvas, `linen/50` `#FAF8F4` elevated cards, `linen/200` `#E8E0D2` sidebar, `stone/300` `#DDD3C1` borders, `ink/900` `#2A221C` text, sage `#445E3E` active tabs/dates, lake `#2E5F75` signal links) and Evening (`night/950` `#11161C` canvas, `night/900` `#182028` cards, sprout sage `#A2CC98`, lake `#85B6C8`).
- Replaced the generic underline tabs with `menno.vg` sage pill tabs across desktop, iPad, and phone, and applied self-hosted `DM Mono` to the status pill, job years, and AI timeline dates plus lake-blue timeline nodes (all pairs verified >= 5.49:1 WCAG AA).
- Files touched: `src/components/about.css`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Unified menno.vg close button across all popups and panels
- Added site-level `--close-hover-bg` / `--close-hover-text` tokens on `:root` and `.theme-evening` in `src/index.css` so per-project deck accents never override the `menno.vg` close button.
- Unified `.drawer__close`, `.close-btn` (Settings, Get in touch, prop toasts), `.ev-badge__close` (carport dashboard), and `.pd-lightbox__close` (phone lightbox) to the same 32 px circular `menno.vg` close button (`var(--surface-muted)`, `1px solid var(--border)`, `var(--text)`, 20 px close icon, site-blue hover/focus).
- Files touched: `src/index.css`, `src/components/CloseButton.tsx`, `src/styles/phone-deck.css`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Dungeon Tracker desktop/tablet tab styling
- Styled `.tablet-modal[data-deck-brand='dt'] .deck__tabs .tablet-tab` in `src/index.css` to match Dungeon Tracker's brand design system (`DungeonTracker/src/theme.css`), alongside GardenLayer's existing brand tab styling.
- Uses `PD Alegreya SC` pill tabs with chart-paper Day tokens (`#1e4e68` sea fill, `#fbf7ec` text, `#83580d` brass border, `#f0dfb4` brass-soft hover) and at-sea Night tokens (`#72b4cf` sea fill, `#0c141c` text, `#e2b04a` brass border, `#3a2e16` hover), all passing WCAG 2.2 AA contrast (> 8.5:1).
- Files touched: `src/index.css`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Site-wide WCAG 2.2 AA contrast audit and fixes
- Audited all CSS files (`index.css`, `about.css`, `tablet.css`, `phone-deck.css`, `admin.css`) across Day and Evening modes for text (4.5:1) and UI component (3:1) contrast.
- Fixed `.ev-badge--solar .ev-badge__kw` (`#369464` 3.41:1 -> `#1f7048` 5.48:1) and `.ev-badge--v2h .ev-badge__kw` (`#b86c1e` 3.65:1 -> `#94510e` 5.52:1) in `src/index.css`.
- Fixed Light/Dark slide switch UI contrast in `src/index.css`: darkened Day unchecked `.deck__switch-track` (`22%` -> `48%`, 1.78:1 -> 3.40:1 against `#fffdf8` thumb) and set `.theme-evening .deck__switch[aria-checked='true'] .deck__switch-thumb` to `var(--accent-text)` (1.83-2.17:1 -> 8.0-9.3:1).
- Raised secondary text opacities in `src/index.css` (`.theme-seg__btn` 0.78 -> 0.86, `.settings-keys__label` 0.80 -> 0.88, `.contact-row__detail` 0.72 -> 0.82, `.ev-chart__legend` 0.75 -> 0.85).
- Fixed social hover icon contrast in `src/components/about.css` (Substack Day `#ff6719` -> `#d94f04` 4.14:1; Evening LinkedIn `#6ab2f7` and Substack `#ff8547`) and dark-on-blue admin buttons in `src/admin/admin.css` (`.admin-primary-btn`, `.inline-edit-btn--save` `#1b1612` 2.88:1 -> `#ffffff` 6.22:1).
- Files touched: `src/index.css`, `src/components/about.css`, `src/admin/admin.css`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Tablet header layout: Open CTA top-right, Light/Dark + GitHub below
- Split `ProjectLinks` in `src/components/DetailDrawer.tsx` so only the primary branded open button sits in the top-right corner of `.tablet-titlebar` across all projects (DT, GL, EV).
- Moved secondary links (`View on GitHub` / `View code on GitHub`) into `.deck__tools` in `src/components/SlideDeck.tsx`, positioned to the right of the Light/Dark slide theme switch (directly under the primary CTA).
- Styled `.deck__tools .project-link` in `src/index.css` to match the `.deck__switch` pill height and spacing.
- Files touched: `src/components/DetailDrawer.tsx`, `src/components/SlideDeck.tsx`, `src/index.css`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Naming fix: Dungeon Tracker (two words)
- Updated all user-facing `DungeonTracker` strings to two-word `Dungeon Tracker`, including the tablet header (`src/data/stations.ts`), the branded open button (`Open Dungeon Tracker` in `src/components/DetailDrawer.tsx`), `CodingTv.tsx`, `textures.ts`, `index.html`, `server/index.mjs`, `public/llms.txt`, and `AdminOverlay.tsx` (GitHub repo URLs and asset filenames kept unchanged).
- Updated the Project names rule in `handoff/STATUS.md`.
- Files touched: `src/data/stations.ts`, `src/components/DetailDrawer.tsx`, `src/scene/props/CodingTv.tsx`, `src/scene/textures.ts`, `index.html`, `server/index.mjs`, `public/llms.txt`, `src/admin/AdminOverlay.tsx`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-04 | Claude Opus 5.5 | Favicon on Studio green
- Favicon set, apple-touch-icon and 192/512 icons regenerated: white Pixel sprout on Studio green #2F7A3E (the Get in touch button colour). theme-color and manifest theme_color now #2F7A3E.
- Figma: Studio green added to the logo palette (app icon, favicon, CTA); all sun app-icon tiles on the Logo system board and Brand Board switched to green with a white mark.

## 2026-12-04 | Gemini (Antigravity) | Feedback hub: Design process 4-step copy + Build-only slide ? tooltips
- Restricted slide `?` tooltips in `src/components/SlideDeck.tsx` to `id === 'build'` (Build process slide only) across DT, GL, and EV.
- Updated the 4-step Design process copy across DT, GL, and EV in `src/data/phoneDecks.ts` and `src/data/decks.ts`: (1) Concepts & brand direction, (2) Style iteration with Figma MCP, (3) Brand identity & design system, (4) AI-assisted UX & user flows.
- Added a **Needs Figma** item in `handoff/STATUS.md` to update the baked-in "HOW DESIGN WORKS" cards in Figma and re-export the desktop Design slide WebPs (`{dt,gl}-*-4.webp`, `ev-*-3.webp`).
- Files touched: `src/components/SlideDeck.tsx`, `src/data/phoneDecks.ts`, `src/data/decks.ts`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Feedback hub: warmer, story-driven About Me copy & site copy voice
- Aligned About Me subtitle (`AI-Native Product Builder. LLM Evaluation. QA & UX Review.`) and intro (`STATIONS.me.description`) with Menno's final resume intro (warm, grounded, concrete), plus updated focus cards, pin description, and AI timeline intro in `src/data/stations.ts`.
- Added the site-wide copy voice rule to `AGENTS.md` §3 so future copy stays aligned with Menno's personality.
- Verified `npm test` (8/8) and `npm run build` clean; pushed to `main` and deployed via `AppInfra` PR.
- Files touched: `src/data/stations.ts`, `AGENTS.md`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | Feedback hub: pin fade-out on click, 0G link, focus card spacing
- Removed blue `.scene-pin--active` styling in `src/index.css` and `src/scene/StationWrapper.tsx`; clicking a station now fades its pin out smoothly (380 ms ease-out, none under reduced motion) while zooming in and mutes the other pins while a station is selected.
- Updated the AI QA & evaluation proof link in `src/data/stations.ts` from `https://0g.ai` to `https://app.0g.ai`.
- Added a blank line (`\n\n`) before the last sentence in the Product building and AI QA & evaluation focus cards (`src/data/stations.ts`), rendered via existing `RichText` in `src/components/AboutMe.tsx` with `10px` paragraph spacing in `src/components/about.css`.
- Verified `npm test` (8/8) and `npm run build` (`tsc && vite build`), pushed to `main`, and deployed `dist/*` (without `.br`/`.zst`/`.gz` sidecars) via `AppInfra` PR.
- Files touched: `src/scene/StationWrapper.tsx`, `src/index.css`, `src/data/stations.ts`, `src/components/AboutMe.tsx`, `src/components/about.css`, `handoff/STATUS.md`, `handoff/LOG.md`.

## 2026-12-04 | Gemini (Antigravity) | T-043: Full ponytail audit and fixes
- Full read-only audit saved in `collab/tasks/T-043-ponytail-audit.md`; then applied all Fix now and Next wave fixes (-2,200+ net lines, -1.2 MB unused legacy assets, render-blocking `index.css` trimmed by ~18 KB).
- Fixed `StudioCanvas` / `PerformanceGovernor` frameloop conflict, `soundscape.playSfx()` silence after 2 min in Auto mode, `DetailDrawer` modal focus trap (`useDialogFocusTrap.ts`), `StationWrapper` CMS overrides, `contentStore` save rollback + stale closures, `AdminOverlay` objectURL leak, `SceneErrorBoundary` markdown `**`, and WebGL disposal in `HoverHighlighter` + `Room`.
- Hardened `server/index.mjs` (400 on bad URI encoding, safe cookie decode, bounded `loginAttempts`, unique `.tmp` writes + lock, function replacer for HTML `$` patterns, HTTP URL validation, `nosniff`), consolidated `server/auth.test.mjs` with HTTP integration tests (`npm test` 8/8), and added `npm test` to `.github/workflows/build-image.yml`.
- Removed dead CSS (~961 lines) + split `/admin` CSS (316 lines) into `src/admin/admin.css`, removed unreachable `PhoneBar` / `tablet.css` phone rules, deleted 13 dead texture builders (`textures.ts`, `paperCraft.ts`), `PaperIcon.tsx`, and unused legacy videos/screenshots/GLBs/`printer3d.mp3`.

## 2026-12-04 | Claude Opus 5.5 | Logo: Pixel sprout rolled out (direct to main)
- New logo (Figma PORTFOLIO page, Pixel sprout variations #01 plus two side veins in the natural leaf): `src/components/BrandMark.tsx` (`BrandMark`, `BrandLockup`), cuts are SVG mask holes so it works on any background; colour via `--brand-leaf` (sage day, sprout green evening).
- Top-left HUD logo (`.hud-logo`, click resets the camera), signature lockup at the bottom of the About Me sidebar, loader mark replaced (leaves unfold with the existing `boot-leaf-unfold`).
- Favicons: `public/favicon.svg`, `favicon.ico`, `favicon-32.png`, `apple-touch-icon.png`, `icon-192/512.png`, `site.webmanifest`; links sit before SEO_HEAD_START. An admin-uploaded favicon (server injection) would still override, if one exists.
- Wordmark ".vg" in DM Mono 500 (self-hosted woff2 from @fontsource/dm-mono, OFL kept).

## 2026-12-04 | Gemini (Antigravity) | Merge Desk: Round 4 wave (`T-011`, `T-040`, `T-041`, `T-039`, `T-002`/`T-003`)
- Merged all 5 finished Round 4 branches into `main` one at a time: `t-011-performance-smoothness` (instancing, warmup, twist sign, pin jitter fix, phone pin CTA), `t-040-about-me` (typography, copy, proof links, brand icons, unified leaf-green Get in touch), `t-041-phone-deck-frame` (device frame, per-brand DT/GL/EV tokens, More/Less, back-swipe), `t-039-ev-labels-r4` (EV Prototype/Open-source labels + GL/DT timeline copy), and `t-002-003-docs-tidy` (Studio wording + retired `collab/CONTEXT.md`).
- Compared `origin/t-039-ev-labels-r4` vs `origin/t-039-ev-labels` (`7f12f6b`) and kept Menno's `https://evshortlist.com` primary link (`Visit EV Shortlist` + `Coming soon` desktop tag, `Visit EV Shortlist (coming soon)` phone CTA, GitHub secondary link) alongside the Round 4 Prototype/Open-source labels and GL/DT timeline copy.
- Resolved `PhoneDeck.tsx` logo import conflict in favour of T-041's brand logos/marks, union-merged `collab/INBOX.md` and `handoff/STATUS.md`, and removed the last literal middle dot in `collab/tasks/HUB-round4.md`.
- Verified zero middle dots across `src/`, `collab/`, `handoff/`, and `AGENTS.md`, `npm test` 9/9 pass, and `npm run build` (`tsc && vite build`, `dist/assets/index-CUyolNnq.js`) clean; deploying `dist/*` (without `.br`/`.zst`/`.gz` sidecars) via `AppInfra` PR.
- Files touched: merged branch files + `src/components/DetailDrawer.tsx`, `src/data/{phoneDecks,stations}.ts`, `collab/{BOARD,INBOX}.md`, `collab/tasks/HUB-round4.md`, `handoff/{STATUS,LOG}.md`.

## 2026-12-04 | Gemini (Antigravity) | T-044: Housekeeping (`t-044-housekeeping`)
- Updated `AGENTS.md` §3 pins, HUD/mobile layout (bottom-right phone dock, pin tags under titles), touch controls, poster-first load, and time-of-day defaults to match live.
- Replaced remaining em dashes in `index.html` (title, meta, JSON-LD, SEO fallback), `public/llms.txt`, and `server/index.mjs` fallback SEO defaults.
- Gated `vite.config.ts` `precompress()` behind `PRECOMPRESS=1` (off by default) so default `npm run build` emits 0 `.br`/`.zst`/`.gz` sidecars until `AppInfra` #233 lands; verified both default (0 sidecars) and `PRECOMPRESS=1` (36 sidecars), plus `npm test` 9/9.
- Files touched: `AGENTS.md`, `index.html`, `public/llms.txt`, `server/index.mjs`, `vite.config.ts`, `collab/INBOX.md`, `handoff/STATUS.md`, `handoff/LOG.md`. Not deployed to `AppInfra`.

## 2026-12-04 | Gemini (Antigravity) | T-042: Lighthouse baseline and safe fixes (`6738402`, AppInfra #248)
- Baseline + after Lighthouse runs (3 mobile + 3 desktop each, headless Chrome + ANGLE SwiftShader) saved in `collab/tasks/T-042/lighthouse/{before,after}/`; sorted findings and median scores in `collab/tasks/T-042-lighthouse.md`.
- Gated `/api/content` to `/admin` in `src/data/contentStore.tsx` (matching `/api/admin/me`), eliminating the last 503 console error on normal visits and lifting Best Practices from 96 to 100 (mobile and desktop).
- `src/assets/pins/gardenlayer-mark.png` converted to WebP (`gardenlayer-mark.webp`, landed via PR #4 `ea920ee` during rebase); added `pinBadge.label` to `.scene-pin` `aria-label` and explicit `width`/`height` on `PinIcon` `<img>` in `src/scene/StationWrapper.tsx`.
- Deployed `6738402` (`assets/index-CKkHG628.js`, 9/9 `npm test` + `npm run build` green) via `AppInfra` PR #248 without `.br`/`.zst`/`.gz` sidecars. Verified zero console errors, zero `/api/*` requests, and matching before/after landing screenshots (`collab/tasks/T-042/screenshots/`).
- Files touched: `src/data/contentStore.tsx`, `src/scene/StationWrapper.tsx`, `collab/tasks/T-042-lighthouse.md`, `collab/tasks/T-042/**`, `handoff/STATUS.md`, `handoff/LOG.md`, `collab/BOARD.md`.

## 2026-12-04 | Gemini (Antigravity) | Merge PR #4 (`t-039-ponytail-fixes`) and deploy (`ea920ee`, `AppInfra` #247)
- Merged PR #4 into `main` (`ea920ee`), reconciling parallel overlap with `cfdf5c8`: kept `main`'s event-driven `usePinLayout` + `cameraMotion`, took PR #4's `gardenlayer-mark.webp` + smaller WebP logos, took PR #4's private-address `server/client-ip.mjs` (replacing `TRUST_PROXY`), kept both `server/*.test.mjs` suites (`npm test` 9/9), fixed duplicate `test` key in `package.json`, and updated `README.md`.
- Built `dist/` cleanly (`npm run build`), deployed to `zkMenno/AppInfra` `caddy/mennovg/` via PR #247 (`mennovg-t-039-ponytail-2026-12-04`) without `.br`/`.zst`/`.gz` sidecars; `Deploy infra` passed on PR and `main` (run `47328206260`).
- Live verified on `https://menno.vg` at 1440x900 and 390x844: 0 console errors, 0 `/api/admin/me` requests on `/`, all logos/pins served as `.webp` (or `data:image/webp` / inline `<svg>`, 0 `.png`), pins disjoint and interactive (hover/tap-expand + popup open/close).
- Files: `collab/BOARD.md`, `collab/INBOX.md`, `handoff/STATUS.md`, `handoff/LOG.md`, `README.md`, `package.json`, `server/*`, `src/assets/*`, `src/components/{DetailDrawer,PhoneDeck}.tsx`, `src/data/stations.ts`.

## 2026-12-04 | Claude Opus 5.5 | Lighthouse audit: console, WebP logos, pin layout, admin server hardening
- `contentStore.tsx`: `/api/admin/me` only on `/admin`. `/api/content` left as is (still one 503 console error on live, by brief).
- DT/GL logos and the DT d20 pin converted to lossless WebP (same size, pixel-identical, about half the bytes); PNGs removed, imports updated. `gardenlayer-mark.png` pin was out of scope and stays PNG.
- `usePinLayout`: no rAF loop while idle; a 400 ms settle loop runs on camera motion, resize, pin expand and pin/HUD mutations. Read all rects, then write all translates. Headless: 0 rect reads over 3 s idle (old build read every frame), 0 pin overlaps while orbiting, same pin visibility as before.
- `server/index.mjs`: X-Forwarded-For only trusted with `TRUST_PROXY=1` (documented in README); bad JSON on login/content answers 400. New `server/totp.test.mjs` (`npm test`, 5 pass).
- Deviation: `test` script is `node --test server/*.test.mjs`; `node --test server/` fails on Node 22 (directory read as a file).

## 2026-12-04 | Claude Opus 5.5 | Merge wave: T-030, T-033, T-037, T-038 to `main` (`b6e489d`)
- Merged in order T-033, T-037, T-030, T-038 (incl. round 2 from Menno's phone test: portrait load view close on Menno, pin tags under titles, centred popups with larger text). Collab files union-merged; one code conflict (`DetailDrawer.tsx` imports, T-030 vs T-037) resolved, `ReactNode` import restored.
- Posters re-captured on the merged build. Checked headless at 390x844, 360x780, 844x390: Menno x 0.50 / 0.50 / 0.418, 0 pin overlaps, no console errors, DT phone deck opens full screen.
- **Deployed:** AppInfra PR #242 (merged 4 Dec, `Deploy infra` green), live runs the `5fe4d55` build. The build's `.br` / `.zst` / `.gz` copies were left out: with them `mennovg.caddy` answers 206 instead of 200 (CI check 9). Follow-up owed, see STATUS.

## 2026-12-04 | Claude Opus 5.5 | T-037 phone decks in code (`t-037-phone-decks`)
- Phones get the DT, GL and EV decks as HTML (`PhoneDeck.tsx` + `phoneDecks.ts` + `src/styles/phone-deck.css`): tabs, swipe, inline tooltips, design crops, sticky CTA bar (#95, #96).
- Locked values: DT public beta, open source, 9 weeks, up to six builders; GL invite-only beta, 9 weeks; Now = 4 Dec 2026.
- 56 slide states checked headless (390 and 360, light and dark); screenshots in `collab/tasks/T-037/`.
- Files: new PhoneDeck/phoneDecks/phone-deck.css + 2 fonts, `SlideDeck.tsx` phone branch. Deviation: EV has 4 slides (14, not 15); DT dated beta entry dropped (no new date).

## 2026-12-04 | Claude Opus 5.5 | T-038 mobile UX audit + 3D controls + landing framing + phone sizing (#97-#100)
- Audit first (`collab/tasks/T-038-mobile-audit.md`, `scripts/mobile-audit/audit.mjs`, before/after screenshots at 390x844, 360x780, 430x932, 844x390): 5 blockers, 7 annoying, 6 polish, 3 left for T-037.
- Load view framed on Menno (desktop preset moved 0.8 m toward him; portrait preset FOV 50, whole Studio in the phone width); Menno at x 0.39-0.42 everywhere; posters re-captured, crossfade offset (0, 0).
- Touch: pan / pinch / twist / double-tap, clamp, + / − / reset, one-time hint; phone dock bottom-right, bottom sheets, Step outside row; compact tap-to-expand pins + collision pass; phone toasts 17 px.
- Files: `App.tsx`, `Hud.tsx`, `CameraRig.tsx`, `StudioCanvas.tsx`, `LivingRoomScene.tsx`, `StationWrapper.tsx` (cross-lane), `stations.ts` (presets), `index.css`, `public/poster/*`, new `cameraCommands.ts`, `pinExpand.ts`, `scripts/mobile-audit/`.
## 2026-12-04 | Claude Opus 5.5 | UI icon set from Figma (direct to live)
- New `src/components/Icon.tsx`: 39 line icons from the Figma "menno.vg — Icons" board (36) plus reset, sound-on, sound-off. 24 px grid, 2 px round stroke in currentColor, one accent piece via `--icon-accent` (sage) / `--icon-sun` set in `index.css`.
- Wired in: HUD Reset view, Get in touch (chat), menu, settings sound title, close buttons (CloseButton, contact FAB, tablet, deck sheet), tablet project links (repo / external), contact menu email/GitHub/resume, About Me buttons, socials and tabs (PaperIcon no longer used there).
- Left alone: SceneIcon prop toasts, admin emoji, LinkedIn and X glyphs in the contact menu, PaperIcon file (still used by the `?icons` preview).
- Files: `Icon.tsx` (new), `Hud.tsx`, `ContactMenu.tsx`, `CloseButton.tsx`, `DetailDrawer.tsx`, `SlideDeck.tsx`, `AboutMe.tsx`, `index.css`.
## 2026-12-04 | Claude Opus 5.5 | T-036 first-load speed (`t-036-first-load`, stacked on T-032)
- Shell/scene split: `StudioCanvas` lazy chunk, three-free `qualityTier.ts` + `cameraTiming.ts`; deferred bloom + admin; drei Environment -> `ProceduralEnvironment`.
- Build: vendor chunks by consumer, no HTML modulepreload, `.br` / `.zst` / `.gz` precompress plugin.
- Poster-first loader (`public/poster/*`, `public/boot.js`, `scripts/capture-poster/`), crossfade 300 ms; inside first with grounds on idle; dpr cap; `compileAsync` before first draw.
- Initial JS gzip 408.6 -> 70.9 KB; first frame (SwiftShader) desktop 4990 -> 2806 ms.
- Files: `App.tsx`, `index.html`, `vite.config.ts`, `src/scene/{StudioCanvas,ProceduralEnvironment,DeferredBloom,qualityTier,cameraTiming,LivingRoomScene,SolarpunkProperty,CameraRig,PerformanceGovernor}`, `public/`, `scripts/capture-poster/`. Deviation: edits outside the owned file list (items 5 and 6 need them).

## 2026-12-04 | Claude Opus 5.5 | T-032 HUD + theme + load view
- Loads straight into the Studio overview; exterior hold + glide removed.
- Get in touch is a centred popup sharing the Settings shell (`HudDialog`); bigger rows (18/15 px), one popup at a time.
- Default theme Light, manual picks stored in `mennovg:theme`; Day cycle 120 s, loops forever.
- Files: `App.tsx`, `Hud.tsx`, `ContactMenu.tsx`, `contact.ts` (comment), `timeOfDay.ts`, `LivingRoomScene.tsx` (comment), `index.css` (contact popup block), collab notes.
## 2026-12-04 | Claude Opus 5.5 | `T-033` slides fixes (`t-033-slides-fixes`, ready to merge)
- #82: DT timeline 9 weeks, 28 Oct milestone dropped, Now box = public beta (Figma + 2x re-export + `decks.ts`); 9 weeks also on DT/GL Overview and GL Timeline.
- #86: DT Builders tooltip says up to six. #84: "?" badge opens its tooltip on hover/focus/tap, hoverable tooltip with leave delay, covered badges move to a free corner.
- #85: `text-wrap: pretty` + 74 tooltips trimmed (no last line under 3 words at 1440 or 390). Fixed a render-loop crash when hovering the Design light/dark panels.
- Files: `decks.ts`, `SlideDeck.tsx`, `index.css` (deck blocks), 16 slide WebPs, DT/GL Figma, `collab/tasks/T-033*`.
- Deviation: checks run on the real tablet component in a harness page (SwiftShader can't render the 3D scene with the tablet open).

## 2026-12-04 | Claude Opus 5.5 | T-030b About polish + live feedback batch
- About Me: no Resume sub, bold 2-paragraph intro, portrait photo, one-line tabs + subtitle on phone, subtitle restored.
- Flat Get in touch CTA; DM shadow beard; plants swapped corners; GL verb "Design your garden"; DT marked open source.
- Files: `AboutMe.tsx`, `about.css`, `stations.ts`, `index.css` (CTA block), `StationDnD.tsx`, `Room.tsx`, `WalkingMenno.tsx`, `LivingRoomScene.tsx` (comment).

## 2026-12-04 - `T-025` DT + GL project slides (`t-025-project-slides`, ready to merge)
- Figma: new Overview (4 feature cards with bullets, Live + Beta card with "8 weeks, built part-time", "Why I built it"), new Timeline (horizontal 16:9, two vertical columns 4:3), Design with Light and Dark side by side, Tech stack in 5 layers; Menno badges on the build slides. Each deck in its own brand; old frames deleted, build notes updated.
- Exported 40 frames at 2x WebP (`src/assets/slides/dt-*`, `gl-*`, now 5 slides each); `decks.ts` slides, leads and hotspots re-read from the Day frames' "Tooltip:" annotations; no PR/issue/table counts left.
- `defaultTheme` per deck (DT dark, GL light), honoured in `SlideDeck.tsx` (cross-lane, flagged).
- Files touched: `src/assets/slides/{dt,gl}-*`, `src/data/decks.ts`, `src/components/SlideDeck.tsx`, `collab/*`, `handoff/*`.
- Round 2 (4 Dec): first person on every DT/GL slide and tooltip ("Me" tag and badges), new "Why I built it" endings, 40 frames re-exported, caption line under the slide removed.
- Deviations: feature cards have title + bullets, no separate one-liner (the doc locks only the bullets); DT has no design step on its build slide, so the design-direction badge sits on "Art assets".
## 2026-12-04 | Claude Opus 5.5 | `T-028` HUD + settings popup + sunflower accent + fonts + toast polish (in review)
- Fonts as files (CSP fix for the Fraunces/Bitter buttons); Alegreya replaces Mate as body font (weight 450).
- Sunflower yellow accent replaces terracotta in all UI CSS; AGENTS.md rule added.
- HUD `[Reset view] [Get in touch] [menu]`; settings popup (Theme, Sound, Keyboard shortcuts); Theme Day cycle / Light / Dark / Auto, N same order.
- Toasts: balanced, shrink-wrapped, reusable `CloseButton`.
- Files: `Hud.tsx`, `CloseButton.tsx` (new), `App.tsx`, `index.css`, `fonts.css`, `vite.config.ts`, `src/assets/fonts/`, `AGENTS.md`.
## 2026-12-04 | Claude Opus 5.5 | `T-029` Tablet shell round 2 (`t-029-tablet-round2`, ready for merge chat)
- Slide fills the tablet screen (16 px margins), tablet sizes around it, arrows outside the bezel, caption and Full screen gone.
- Drag/swipe with mouse and touch on the shared WAAPI motion; "?" badges live in the slide layers.
- Phone (< 560 px): full-height sheet, sticky top bar, chips, dots, pinch zoom, tooltip bottom sheet, text list removed.
- Files: `SlideDeck.tsx`, `DetailDrawer.tsx`, new `components/tablet.css`, dead deck rules out of `index.css`. Notes: `collab/tasks/T-029-tablet-round2.md`.
## 2026-12-04 - `T-031` Scene props (`t-031-scene-props`, ready to merge)
- Carport dashboard: X (28 px circle, 40 px hit area) + Esc, no auto-close, one popup at a time with prop toasts (no `App.tsx` edits).
- Carport roof, panels and posts open the dashboard with the charger's hover; car now only talks (4 rotating lines).
- Cat lines shared by click and E key through `src/data/propLines.ts`; dog toast + bark on click, pet animation on arrival without a second toast.
- Sauna line updated. Files: `SolarpunkProperty.tsx`, `Dog.tsx`, `WalkingMenno.tsx`, `Atmosphere.tsx`, `propLines.ts`, EV badge section of `index.css`.
- Deviation: started before T-026/T-027 merged, so the branch stacks on local merges of both.
## 2026-12-04 - `T-022` round 2 live (`AppInfra` #234)
- Light popup (Day cycle / Auto / Day / Evening), phone header (Reset view, light, hamburger) with floating Get in touch, terracotta accent replaced by blue, Get in touch as green textured paper.
- `main` @ `d04f5b6` built and copied to `caddy/mennovg/`; PR check passed, merged, then `Deploy infra` started by hand on `main` (the API merge did not trigger the push run). Live site serves `index-CdULAQaw.css` / `index-DfnySMA6.js`.
## 2026-12-04 | Claude Opus 5.5 | T-030 About Me rebuild (#72-#74)
- New `AboutMe.tsx` + `about.css`: tabs (Current focus / Past experience / AI timeline), fixed contact sidebar, phone stack under 560 px.
- `stations.ts`: approved copy, focus cards, past experience, trimmed timeline, new Resume URL, pin lines for GL + DT.
- Deviation (Menno OK): removed dead About helpers from `DetailDrawer.tsx` so `noUnusedLocals` passes.
- Get in touch uses `--brand-accent` (sunflower fallback) because the tablet remaps `--accent` to blue.

## 2026-12-04 | Claude Opus 5.5 | Fast fallback + loader safety net
- Live menno.vg ran on the Caddy fallback without compression or cache headers. AppInfra PR adds both to `mennovg.caddy`.
- `index.html`: CSS-only "Taking longer than usual? Reload the page" after 15 s (checked headless with JS blocked).

## 2026-12-04 - `T-026` Toast icons + mower lines (`t-026-toast-icons`, ready to merge)
- Prop toasts lose their emoji and show their own paper `SceneIcon` (22 px, centred on the first line).
- `onInspectProp(message, icon?: SceneIconName)` through the scene; `App.tsx` renders the icon.
- Robot mower rotates 5 lines in order; dog lines rotate per state (garden, studio, asleep).
- Files touched: `src/App.tsx`, `src/index.css`, toast strings + prop types in `src/scene/**`, `collab/*`, `handoff/*`.
- Deviations: lamp uses `solar-charger`, wood burner uses `sauna` (no own icon); charger dashboard emoji left (not toasts).

## 2026-12-04 - `T-027` Evals poster + Talk to Menno desk target (`t-027-poster-menno-desk` @ `ef8ffd4`, ready to merge)
- Pegboard replaced by a paper-cutout "This week's evals" bar chart poster (8 plain-type bars, no numbers, no winner).
- Talk to Menno: desk-only hover/click target; Menno and cabinet out of the station group; pin lower-left; 396 px card, 2-line description.
- GardenLayer pin covers nothing in the default view; not moved.
- Files touched: `src/scene/props/EvalsPoster.tsx` (new), `src/scene/{Room,StationMenno,StationWrapper}.tsx`, `src/data/stations.ts`, `src/index.css`, `collab/*`, `handoff/*`.
- Deviations: 2 small cross-lane edits (flagged in INBOX).

## 2026-12-03 - Coordinator: wave 2 merge + waves 1+2 deploy (Claude)
- Merged `T-020`, `T-021`, `T-022`, `T-023` (icons, renumbered from branch `t-019-scene-icons`) to `main` with `--no-ff`; build green after each. Docs conflicts kept both sides; charger hover kept main's empty verb.
- Fixes: last visible em dash (`SceneErrorBoundary.tsx`), hovered pins drew over the tablet (`zIndexRange [29, 21]`).
- Screenshots in `collab/reviews/wave-2/`. Deployed via `AppInfra` #231 (`c86f9c8`).
- Found menno.vg hanging on the loader since `AppInfra` #229 (fallback served as 502); fix in `AppInfra` #232, waiting on Menno.
- Deviation: plan changed mid-task (no cross-model review, deploy now), per Menno.

## 2026-12-03 - `T-021` Character faces + studio layout (`t-021-characters-layout` @ `b241e98`, in review)
- Menno: flat jaw shadow + mustache; DM: solid hair-colour full beard + mustache; stubble dots gone on both (`beardStyle`).
- Green-shirt player: warm blonde, messy swept-up fringe with an off-centre part (`swept-fringe`).
- Cat on a floor cushion under the 3D printer; robot to the back-left corner of the load view with the statement plant (new `tall` variant) and accent plant; GardenLayer pin now covers nothing.
- Files touched: `src/scene/props/{paperSprites.ts,Character.tsx,Plant.tsx}`, `src/scene/{paperCraft.ts,WalkingMenno.tsx,StationDnD.tsx,Atmosphere.tsx,LivingRoomScene.tsx,Room.tsx}`, `collab/*`.
- Deviations: none in strings; cat toast copy still says "felt cabinet pad" (flagged for T-020).
## 2026-12-03 - `T-022` Toast close + loading screen (`t-022-toast-close`, in review)
- Prop toasts: no auto-close, X (44 px) or Esc closes, one at a time, slide + fade (reduced motion: fade), optional `icon` in toast state.
- R "Reset view" added to the shortcuts panel (the T-017 flag).
- Loading screen (Menno's item 7): chip-to-roots seedling mark, new tagline, CSS-only rotating status lines, blue-to-green bar with leaf.
- Files touched: `src/App.tsx`, `src/components/Hud.tsx`, `src/index.css`, `index.html`, `collab/*`.
- Deviation: `#boot-status` visually hidden instead of removed, because the scene lane still writes to it.
## 2026-12-03 - `T-019` Menno feedback batch #1-#9 (Claude, direct on `main`; Gemini out of agent time)
- #1 Charger: no hover pill, only the dashboard card, now with a 24 h mini chart (solar bars, V2H bars, battery line, now marker).
- #2 Doghouse moved to the right side (old IBC spot); 3 IBC tanks along the back wall. #4 2 x 5 solar panels on the front roof slope (lift with the shell).
- #3 Warmer summer daylight (sun, hemi, ambient, fill, fog, sky dome, env lightformers). #5 Generic hover rim on every interactable (`HoverHighlighter.tsx`, all tiers).
- #6 Talk to Menno pin in front of the desk with upward stem; short-pin overflow fixed (`.scene-pin__more` real width); hovered pin on top. #8 Bezel title removed.
- #7 HUD: 👋 Get in touch CTA, hamburger with Sound Auto/On/Off + Shortkeys. #9 Day cycle plays once, then Auto. Also fixed a pre-existing `LineSegments2` raycast crash in `lineOfSight.ts`.
- Verified: `npm run build` + headless Chrome screenshots (pin, menu, exterior roof, charger chart). Not deployed to `AppInfra` (no access this session).

## 2026-12-03 - `T-020` Copy pass (`t-020-copy-pass` @ `88daa0c`, in review)
- Menno's locked pin titles, tags, descriptions, robot/cat/doghouse toasts and 15 dog lines applied exactly.
- Other visible strings cleaned: em dashes out, filler adverbs out, hover verbs in sentence case.
- Files touched: `src/data/stations.ts`, `src/scene/{Dog,Atmosphere,WalkingMenno,SolarpunkProperty,StationDnD,StationMenno}.tsx`, `src/scene/props/{Robot,Printer3D,CodingTv}.tsx`, `src/scene/textures.ts`, `src/admin/AdminOverlay.tsx` (2 strings), `collab/*`.
- Deviations: `SceneErrorBoundary.tsx` still has one em dash (components off limits); `index.html` and `public/llms.txt` not in scope.
## 2026-12-03 - `T-016` Tablet shell polish (`t-016-tablet-shell` @ `fc27f4e`, in review)
- Title row with project + slide name and branded open-app buttons (own mark, colours, font; Beta on DT and GL); tabs moved above the slide; arrows in the side margins; paper mat frame; blue tablet accent (`--tablet-accent`).
- Light/Dark switch, full-screen expand/collapse icons, "?" badges on every hotspot, wider paper tooltips, 4:3 slide with tappable hotspots on phones.
- Interruptible, direction-aware slide transitions and tablet open/close animation; reduced motion = fades only.
- Files touched: `src/components/SlideDeck.tsx`, `src/components/DetailDrawer.tsx`, `src/App.tsx`, `src/index.css`, `src/assets/logos/ev-shortlist-mark.svg`, `src/assets/fonts/*-button.woff2` + OFL files, `collab/*`.
- Deviations: brand fonts/marks are new `src/assets/` files (content lane); EV button points at GitHub until `stations.ts` gets a live URL. Details in `collab/INBOX.md`.
## 2026-12-03 - `T-017` Studio load view + reset camera (`2515cf1`, in review)
- DM to the far end of the D&D table facing the default camera; DT logo on the battlemat enlarged; map-mode tablet on the table (crop of the existing DT slide).
- Coding TV toast counts days since 8 Nov 2026 (day 1), local time.
- Reset camera: HUD "↺ Reset view" button + R key, 0.6 s glide (0.22 s reduced motion).
- Files touched: `src/scene/StationDnD.tsx`, `src/scene/props/TableTablet.tsx` (new), `src/scene/textures.ts`, `src/scene/WalkingMenno.tsx`, `src/scene/props/CodingTv.tsx`, `src/scene/CameraRig.tsx`, `src/scene/LivingRoomScene.tsx`, `src/App.tsx`, `src/components/Hud.tsx`.
- Deviation: R not added to the shortcuts panel (Hud scope limited to the reset button); flagged for `ui`.
## 2026-12-03 - `T-018` Exterior hover: line of sight, one label, garden props (`t-018-exterior-hover`, in review)
- Central line-of-sight + nearest-target-only R3F event filter (`src/scene/lineOfSight.ts`). Hovers no longer pass through walls ("Check Doghouse" over the 3D printer is gone).
- Pins hide when occluded and fade while another target is hovered. The cursor tooltip is hidden while a station's pin card is open (1 line in `App.tsx`, flagged).
- Dog roams the walkway centre and naps on the lawn from 14:00, clear of all path lights. Robot mower and car are clickable with new toasts. Charger sits beside the car and opens a 4-row mini dashboard on click. No panel on the car roof.
- Files touched: `src/scene/lineOfSight.ts` (new), `sceneBus.ts`, `LivingRoomScene.tsx`, `StationWrapper.tsx`, `Dog.tsx`, `SolarpunkProperty.tsx`, `props/RobotMower.tsx`, `src/App.tsx`, `collab/*`.
- Deviations: one line in `App.tsx` (ui lane). Gnome/doghouse from behind not verified headless.
## 2026-12-03 - `T-023` (branch t-019-scene-icons) Paper-cutout scene icons for talking props (`5edd251`, in review)
- Added `SceneIcon` (14 icons, 32 grid, PaperIcon palette, edge and shadow) for future toast speakers; drawing only, no wiring.
- Added dev-only `/?icons` sheet (3 sizes, light and dark toast backgrounds, PaperIcon comparison); stripped from production builds.
- Deviation: 1 small block in `src/main.tsx` for the preview mount (flagged in `collab/INBOX.md`).
- Files touched: `src/components/SceneIcon.tsx`, `src/components/SceneIconPreview.tsx`, `src/main.tsx`, `collab/*`.

## 2026-12-03 - `T-015` Self-hosted `/admin` (TOTP login, inline text editing, favicon/OG resizer, SEO server)
- Built zero-dependency Node 22 server (`server/index.mjs`, `server/totp.mjs`, `server/totp-setup.mjs`) with RFC 6238 6-digit TOTP login, IP rate limiting, signed `HttpOnly` session cookies, atomic JSON content persistence, PNG upload validation, and live server-injected SEO/OG/favicon/JSON-LD + dynamic `/llms.txt`.
- Built frontend `/admin` login modal, Admin Bar, `InlineEditable` edit buttons across About Me, and SEO/Favicon/OG image Canvas resizer (`1200x630` OG, `32x32` + `180x180` favicons).
- Updated `Dockerfile` (non-root Node 22 + `/healthz`) and added `.github/workflows/build-image.yml` for Arm64 GHCR publishing.
- Verified: `npm run build` passed, TOTP/session crypto test passed, and live E2E HTTP server test (`healthz`, 401 guard, TOTP login, `PUT /api/admin/content`, HTML SEO injection, `/llms.txt`) passed.
- Files touched: `server/*`, `src/admin/*`, `src/data/contentStore.tsx`, `src/components/DetailDrawer.tsx`, `src/App.tsx`, `src/main.tsx`, `src/index.css`, `Dockerfile`, `package.json`, `.github/workflows/build-image.yml`.

## 2026-12-03 - `T-006b` + `T-014` Sleeker blue EV + Bot/AI-agent indexing (`e7dbb60`, `AppInfra` PR #228)
- Replaced boxy green `ev.glb` with sculpted sleek blue fastback EV geometry (`ExtrudeGeometry`, -228 KB total bundle).
- Added `public/llms.txt`, `public/robots.txt`, `public/sitemap.xml`, JSON-LD structured data, OG/Twitter tags, and semantic HTML fallback in `index.html`.
- Deployed live to `https://menno.vg` via `AppInfra` PR #228 (`6d08679`).
- Files touched: `src/scene/SolarpunkProperty.tsx`, `index.html`, `public/llms.txt`, `public/robots.txt`, `public/sitemap.xml`, `collab/BOARD.md`, `handoff/STATUS.md`.

## 2026-12-03 - `T-012` Emojis & warm builder vibe in About Me
- Added expressive, on-theme emojis and warmer builder-vibe phrasing across the About Me pane (`tag`, `subtitle`, `status`, `highlights`, `timelineIntro`, `timeline`, and `stack` chips in `src/data/stations.ts`), keeping `PaperIcon`s, links, and link order intact.
- Verified `npm run build` (`tsc && vite build`), zero middle dot characters, pushed to `main`, and deployed live to `https://menno.vg` via `zkMenno/AppInfra`.
- Files touched: `src/data/stations.ts`, `collab/BOARD.md`, `handoff/STATUS.md`, `handoff/LOG.md`.
- Deviations: Scoped strictly to About Me per Claude's inbox note (project popups are now Figma slide decks).

## 2026-12-03 - Live deploy of `T-005`..`T-010` batch + prop toast humor (`1295a76`, `AppInfra` PR #226)
- Applied remaining dry builder-humor prop toasts (`Printer3D.tsx`, `WalkingMenno.tsx`, `SolarpunkProperty.tsx` doghouse & gnome; zero "Easter Egg" / "Secret" copy).
- Built `dist/` cleanly (`tsc && vite build`, zero middots) and deployed `main` @ `1295a76` to `https://menno.vg` via `zkMenno/AppInfra` PR #226.
- Updated `collab/BOARD.md` (narrowed `T-006b` to sleeker blue EV rework only) and `handoff/STATUS.md`.
- Files touched: `src/scene/props/Printer3D.tsx`, `src/scene/WalkingMenno.tsx`, `src/scene/SolarpunkProperty.tsx`, `collab/BOARD.md`, `handoff/STATUS.md`, `handoff/LOG.md`.
- Deviations: None.

## 2026-12-03 - Queued feedback batch (`T-005` through `T-009`)
- Split Menno's 10-point feedback batch into 5 parallel-friendly task briefs (`T-005` contextual toasts, `T-006` exterior layout, `T-007` robot/printer SFX, `T-008` dog sleep/label, `T-009` more office/studio interior).
- Updated `collab/BOARD.md`, `collab/INBOX.md`, and `handoff/STATUS.md` so Builders across models can claim tasks immediately without overlapping lanes.
- Files touched: `collab/tasks/T-005-*.md`..`T-009-*.md`, `collab/BOARD.md`, `collab/INBOX.md`, `handoff/STATUS.md`, `handoff/LOG.md`.
- Deviations: None.

## 2026-12-03 - Coordinator board & status sync (`95071d7` live via `AppInfra` #224)
- Synced `collab/BOARD.md`, `collab/INBOX.md`, `collab/CONTEXT.md`, and `handoff/STATUS.md` with all commits shipped today and verified live deploy at `AppInfra` `401e24a`.
- Queued `T-002` (legacy "cottage"/"living room" doc cleanup), `T-003` (deduplicate `CONTEXT.md` vs `STATUS.md`), and `T-004` (capture any unpicked-up feedback from Menno's other chats).
- Files touched: `collab/BOARD.md`, `collab/INBOX.md`, `collab/CONTEXT.md`, `handoff/STATUS.md`, `handoff/LOG.md`.
- Deviations: Backfilled today's missing commit summaries below so Claude and Gemini have a complete record.

## 2026-12-03 - Scene tweaks, sunflower soil, GardenLayer screenshots, bigger tablet (`58e8ac3`)
- Placed barrel sauna directly on grass (removed z-fighting pad), adjusted pond/dome spacing, added tilled cut-paper sunflower soil texture, and replaced single wind turbine with 3 horizon turbines.
- Replaced GardenLayer Overview gallery with current Map, Plants, and Harvest screenshots from Figma slides.
- Enlarged tablet modal (`1320 x 860` max) across all tabs and scoped Slides fullscreen to the tablet screen.
- Files touched: `src/scene/SolarpunkProperty.tsx`, `src/scene/Atmosphere.tsx`, `src/scene/paperCraft.ts`, `src/components/DetailDrawer.tsx`, `src/components/SlideDeck.tsx`, `src/data/projects.ts`, `src/index.css`, `src/assets/screenshots/gardenlayer-*.webp`, `AGENTS.md`.
- Deviations: None noted.

## 2026-12-03 - Click SFX, Studio rename, middot removal (`1a58e6e`, `89b0946`)
- Added self-hosted CC0 MP3 click SFX (`dog-bark`, `dog-sleepy`, `beehive`, `printer3d`) with `soundEffects.ts` and `SOUNDS.md` attribution.
- Completed Studio rename across HUD/data/textures and removed middle dot characters across UI and `CodingTv.tsx`.
- Files touched: `SOUNDS.md`, `src/assets/sounds/*.mp3`, `src/scene/soundEffects.ts`, `src/scene/Dog.tsx`, `src/scene/SolarpunkProperty.tsx`, `src/scene/props/Printer3D.tsx`, `src/scene/props/CodingTv.tsx`, `src/components/Hud.tsx`, `src/data/*.ts`, `index.html`.
- Deviations: None noted.

## 2026-12-03 - Analog wall clock, AI coding TV, 3D printer walk (`462fd17`)
- Added animated analog wall clock (`WallClock.tsx`) synced to simulated time and an AI coding progress TV (`CodingTv.tsx`) behind the desk.
- Wired clicking the 3D printer to walk Menno over to inspect it.
- Files touched: `src/scene/props/WallClock.tsx`, `src/scene/props/CodingTv.tsx`, `src/scene/Room.tsx`, `src/scene/WalkingMenno.tsx`, `src/scene/LivingRoomScene.tsx`, `src/scene/sceneBus.ts`, `src/scene/props/Printer3D.tsx`.
- Deviations: None noted.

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
