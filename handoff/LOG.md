# Handoff Log

Append-only task log, newest entry at the top. Keep entries short: date, prompt title, 3-5 bullets, files touched, and any deviations from the prompt.
When this file passes about 40 entries, delete the oldest ones (git history keeps them).


## 2026-12-21 | Antigravity | Data engineering positioning + timeline alignment
- Portrait role updated to `Agent Orchestration | UX, QA & Data` (`AboutMe.tsx`, 35 chars so it stays one line at 320-1440 px).
- Focus cards, EV Shortlist description, Independent experience, 3D pin, `index.html` SEO/JSON-LD, and `public/llms.txt` updated to highlight data engineering & analysis (`Python/PostGIS`, `JSON Schema`, `UX, QA & Data Engineering`, `Implementing AI workflows & shared knowledge bases`).
- Timeline (`about.css`, `stations.ts`): centered bullets/dates with `1.08rem` text (`margin-top: 9px`, rail `top: 14px; bottom: -20px`) and updated Early 2023 to `Daily AI-assistance for copywriting and marketing`.
- Checked: `bash .claude/check.sh`, deployed via `zkMenno/AppInfra` PR.

## 2026-12-21 | Antigravity | Landing page hero subhead copy update
- Updated `HERO_SUBHEAD` in `src/components/AboutMe.tsx` from `UX, design, LLM evaluation and QA.` to `UX, design, data, and QA processes.`
- Checked: `bash .claude/check.sh` (`npm run build`) and `npm run smoke`, deployed via `zkMenno/AppInfra` PR.

## 2026-12-18 | Claude | Repo privacy cleanup
- Deleted `_archive/` (502 files, about 112 MB): old builder logs, briefs, screenshots and Lighthouse reports. Git history keeps them.
- Removed Figma file keys from `src/data/decks.ts` (comment only), `AGENTS.md` §5 and this log; files are named instead.
- `AGENTS.md` §7: archive rule replaced by "delete, git history keeps it", plus keep keys, personal email and private notes out of this public repo. Links to `_archive/` removed from `collab/INBOX.md`, `collab/BOARD.md`, `handoff/STATUS.md` and this log.
- Checked: build green; no site output change (comment only), so no deploy needed.

## 2026-12-17 | Claude | EV deck in first person
- `decks.ts`: EV tooltips and role line say I/me/my instead of Menno.
- Figma EV deck: tag "Me: ..." on all 16 frames, Build process labels (I set the direction, Calls for me, I QA-test every batch, I decide), Design frame label (I pick the look).
- WebPs: Build process (`ev-*-2`) re-exported whole (Figma matched shipped apart from the edits); other 12 patched in the tag area only, because the Figma Design frames lag the shipped ones.
- Checked: pixel diff limited to the edited areas, visual check of 4 slides, build + smoke.

## 2026-12-17 | Claude | Docs cleanup: `_archive/`
- Moved finished task briefs + their screenshots (`collab/tasks/T-*`, `HUB-*`), `collab/reviews/`, the inbox archive, `handoff/PROMPTS.md` (unused since 3 Dec), LOG entries up to 8 Dec and the BOARD Done tables into `_archive/` (same sub-paths, `_archive/README.md` explains).
- `AGENTS.md` §7: PROMPTS rule replaced by the archive rule. `SOUNDS.md`: dropped the deleted `printer3d.mp3` row. `README.md`: "Dungeon Tracker" spelling.
- Checked: every relative link in current and archived docs resolves (task/review folders excluded), build green. Docs only, no deploy needed.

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
- **DT slides:** white text on the dark-gold (`#83580D`) pills on Day frames (Overview `Public beta`, Timeline `Now` milestone, Design `Light`, also Night Design `Light`), about 6.2:1; Character sheet bullet now `8 looks, light and dark, matching dice` (one line), also in `phoneDecks.ts`. Same edits made in Figma.
- **Deviation:** the DT Figma frames are older than the shipped WebPs (Why I built it, subtitle, Design step cards, gold top bar), so only the changed regions were patched into the existing WebPs instead of a full re-export. Slide 3 (Build process) not re-exported. Bring Figma back in sync before the next full DT export.
- Files touched: `src/scene/StudioCanvas.tsx`, `src/index.css`, `src/components/AboutMe.tsx`, `src/data/phoneDecks.ts`, `src/assets/slides/dt-{169,43}-{day,night}-{1,4}.webp`, `dt-{169,43}-day-2.webp`, `handoff/STATUS.md`, `handoff/LOG.md`.

Older entries (up to 8 Dec 2026) are in git history (removed in the 18 Dec 2026 repo cleanup).
