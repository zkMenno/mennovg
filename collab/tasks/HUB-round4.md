# Feedback hub round 4 (4 Dec 2026): builder briefs

Hub chat: https://claude.ai/code/session_01JuyZEUAhM3ffSKiXuWARMr
Base: latest `main` (live = `ad9a2a8`, AppInfra #243). Each builder: read `AGENTS.md` and `collab/WORKFLOW.md`, branch from latest `main`, touch only the files you own, push your branch, append one handoff to `collab/INBOX.md`. Don't merge or deploy (the hub merges).

Rules for every builder: no em dashes, no middle dots, plain hyphens; no terracotta (`#b85f41 #e8946e #c86437 #9f4f34 #f2a480`); copy exactly as written here; `npm run build` green; screenshots in `collab/reviews/<task>/`.

Figma: if you can't reach Figma (Gemini), skip the Figma step, leave the code ready for the asset, and list it under "Needs Figma" in your handoff. The hub fills it in at merge.

---

## T-039: EV labels + timeline copy (#103, #128, #129)
**Branch:** `t-039-ev-labels`
**Owns:** `src/data/decks.ts`, `src/data/phoneDecks.ts`, `src/components/DetailDrawer.tsx` (EV button only), the `.brand-btn*` rules in `src/index.css`.

1. #103 `phoneDecks.ts` EV status card: badges `['On staging']` -> `['Prototype', 'Open source']`; EV deck `code: true` (shows "Open source code ↗"). Status `more` starts with "The code is open source; the app isn't public yet." then the rest.
2. #103 `decks.ts` EV "Working prototype" hotspot: "Not public yet." -> "The code is open source; the app isn't public yet."
3. #103 `DetailDrawer.tsx` EV open button: label "View code on GitHub", keep EV mark + brand style, add a "Prototype" tag styled like the DT/GL "Beta" tag. Href stays the GitHub link.
4. #128 GL timeline 20 Oct: `phoneDecks.ts` and `decks.ts` hotspot "The first commit of the GardenLayer app." -> "Server and domain names set up, and the first commits." GL timeline lead in `decks.ts`: "the first commit on 20 Oct" -> "server, domains and first commits on 20 Oct".
5. #129 DT timeline 22 Oct: `decks.ts` hotspot "Web app live: 3D dice, dice sets, auto deploys." -> "First commits and live the same day: 3D dice, dice sets, auto deploys. Server and domain set up the day before." `phoneDecks.ts` "The web app went live with 3D dice, dice sets and automatic deploys." -> "First commits, and the web app went live the same day with 3D dice, dice sets and automatic deploys. The server and domain were set up the day before."
6. Figma: if the desktop GL/DT timeline slide images (`src/assets/slides`) have the old 20/22 Oct text baked in, update those frames in the GL/DT Figma decks and re-export light + dark; else list under "Needs Figma".

**Acceptance:** EV phone deck at 390 px shows both badges + code link; desktop EV button reads "View code on GitHub" with a Prototype tag; grep shows the new timeline strings.

---

## T-040: About Me + Get in touch (#102, #104-#115)
**Branch:** `t-040-about-me`
**Owns:** `src/components/AboutMe.tsx`, `src/components/about.css`, the `me` entry in `src/data/stations.ts` (nothing else there), new `src/assets/icons/about/`, `src/components/Hud.tsx`, `src/components/ContactMenu.tsx`, the Get in touch rules in `src/index.css`.

1. #104 Type one to two steps up. Phone: body 17 -> 19 px, card body 18 px, card titles 22 -> 24 px, proof/link lines 16 px, nothing under 15 px. Desktop: intro and card body about 1rem -> 1.125rem. No horizontal scroll at 390 x 844.
2. #105 One icon per focus card (Product building, AI QA & evaluation, AI workflow implementation) from Figma "Menno – La Poterie and Portfolio", PORTFOLIO page (ready-made paper-cutout icons), SVG in `src/assets/icons/about/`, about 32 px phone / 36 px desktop, left of the title, `aria-hidden`. (Figma rule above.)
3. #106 No "e-mobility" anywhere: intro ends "...in climate tech, the electric vehicle sector and web3."; role "Data analyst, e-mobility" -> "Data analyst, electric vehicles".
4. #107 + #102 Intro, exactly (blank line = new paragraph, `**` = bold):
   > I design **workflows that let AI agents ship real software**, and I'm **the quality gate**. Nothing counts as done until tests and screenshots pass.
   >
   > Each build runs as a small agent team: a coordinator, up to six builders in parallel and a merge desk. Every missed bug becomes a new review rule.
   >
   > Before this: **data analysis, front-end and content marketing** in climate tech, the electric vehicle sector and web3.
5. #108 Focus card lines, exactly:
   - Product building: "Specs, UX flows and working apps, shipped with AI agents from first sketch to live beta. I make the product calls; the agents write the code."
   - AI QA & evaluation: "Testing AI output and LLM answers, with bug reports backed by evidence. Anything touching stored data, sign-in or privacy waits for my sign-off."
   - AI workflow implementation: "Agent roles, risk lanes and review rules for teams, plus agentic knowledge bases in Markdown and Obsidian that agents read and keep up to date."
6. #109 Proof lines become links (new tab, external-link icon like Resume, screen-reader "opens in new tab", 44 px tap area on phone, accent blue `#2f62a0`):
   - Product building: GardenLayer -> https://app.gardenlayer.com, Dungeon Tracker -> https://dungeontracker.com, EV Shortlist -> https://github.com/zkMenno/EV-Shortlist
   - AI QA & evaluation: "QA tester at 0G.ai, 50+ issues", "0G.ai" -> https://0g.ai
   - AI workflow implementation: "The build process behind my apps" -> https://github.com/zkMenno/DungeonTracker
7. #110 Divider above the AI timeline section: 1 px line, same colour as the dashed card divider, full content width, 32 px above, 24 px below, light + dark.
8. #111 Experience "Content & growth marketing" (Edge City, dClimate, 2023 to 2026), line exactly: "Wrote the newsletters and blog posts, ran social, and grew Edge City's X account from 4k to 10k followers."
9. #112 Experience EF2 (2011 to 2013): role "Front-end developer & graphic designer", line exactly: "Drupal websites, UI reviews and UX testing, plus graphic design for print and web."
10. #113 Social buttons use the real brand marks, inlined as SVG files (no runtime dependency): GitHub + Substack from the `simple-icons` npm package (CC0); LinkedIn "in" from `@tabler/icons` brand-linkedin (MIT) or LinkedIn's official asset. Shapes unaltered. Single colour in the site ink at about 26 px; on hover/focus the brand colour (LinkedIn `#0A66C2`, Substack `#FF6719`, GitHub stays ink); light ink in dark theme. Labels under the mark, 44 px taps.
11. #114 Status pill "Open to roles & freelance jobs" only if it stays on one line at 360, 390 and 1440 px with the #104 sizes; else keep "Open to roles & freelance". Don't shrink it to fit. Say which in the handoff.
12. #115 One Get in touch button everywhere (About Me CTA, HUD desktop, floating phone button, the popup's button if any), defined once: leaf green (locked) with white text and icons; About Me shape (rounded rectangle, envelope left, label, arrow right). The About Me yellow goes. Hover/focus: slightly darker green + arrow 3 px right (150 ms ease-out, none under reduced motion). 44 px min height on phone, AA contrast light + dark.

**Acceptance:** grep finds no "e-mobility" or "up to three" in `src`; screenshots at 390 x 844 and 1440 x 900 (About Me both tabs, HUD, phone floating button) show all of the above.

---

## T-041: Phone project screens in the device frame, brand look (#119-#127)
**Branch:** `t-041-phone-deck-frame`
**Owns:** `src/components/PhoneDeck.tsx`, `src/styles/phone-deck.css`, `src/components/SlideDeck.tsx`, the T-016 tablet section of `src/index.css` (except `.brand-btn*`, which T-039 owns). Reference only: About Me frame (`about.css`, `DetailDrawer.tsx` tablet shell). Read-only clone for brand: `GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 https://github.com/zkMenno/dungeontracker`.

1. #121 Phone project screens (DT, GL, EV) sit inside the same device frame as About Me: dark rounded bezel, camera dot top-left, round close button top-right, content in the inner rounded screen, 100dvh minus safe areas (nothing under the browser toolbars). Header, tabs and bottom CTA stay inside the frame. Same open/close animation as About Me. One world with the About Me popup.
2. #119 + #125 DT matches Dungeon Tracker's real look, values copied from the DT repo: `web/home.css` ~lines 200-216 (doubloon foil: `--logo`, `--logo-hi`, `--logo-lo`, `#foil` stops; lantern gold on dark, copper on light), the foil gradient in `src/landing.html`, buttons `.btn` / `.btn.primary` (pill, 1 px line, `--sea` primary, 44 px), themes in `DESIGN.md` (Day = chart paper, Night = at sea). Foil on the header d20 and on the CTA mark. CTA and "Open source code" follow DT's button shapes and colours. Copy values, not their JS. Name source lines in the handoff.
3. #126 Header shows the real logos instead of pin mark + typed name: DT `src/assets/logos/DungeonTracker_logo_horizontal_{light,dark}-mode.webp`, GL `src/assets/logos/GardenLayer_logo_{light,dark}-mode.webp`, EV keeps `ev-shortlist-mark.svg` + name. Swap with the theme toggle, about 32 px high, alt = project name, drop the duplicate text name.
4. #120 Phone CTAs get their brandmark left of the label: DT `DungeonTracker_logo_d20-mark_*`, GL `GardenLayer_brandmark_*`, EV `ev-shortlist-mark.svg`. Arrow stays right.
5. #127 Inside a project only its own brand design language, on phone AND the desktop/tablet slide deck pages: replace the site accent (`--tablet-accent` / `#2f62a0`) with per-brand tokens for active tab, tab outlines, links, focus rings, "More" toggles, arrows, badges, hotspot "?" badges, tooltips and the tab fade. DT: DT repo tokens. GL: tokens in `.pd--gl` and the GL brand button (sun-yellow, ink outline + offset shadow, forest green, Fraunces), active tab styled like GardenLayer's own tabs. EV: its brand blue (`.brand-btn--ev`, EV Figma). Site blue stays only outside project screens. Light + dark, AA.
6. #122 "More ⌄" toggles on every card: label + chevron centred, the whole full-width bottom row is the button (44 px min, `aria-expanded`), chevron rotates 180° when open (150 ms, none under reduced motion), label "Less" when open; bottom padding equals top.
7. #123 Every card on every tab is full content width (Build process and Tech stack are narrower now), same margins as the Design tab, DT/GL/EV; step arrows centred under the cards.
8. #124 Tabs: swipe left = next, swipe right = previous (fix back-swipe), only for clearly horizontal gestures (> 30° from vertical, > 50 px); active chip scrolls into view. Tab bar shows it scrolls: soft edge fade where tabs are hidden plus a small chevron button on that edge (44 px) that scrolls about one tab; both disappear at the end reached. Theme colours.

**Acceptance:** screenshots at 390 x 844 light + dark for DT, GL, EV (overview, build process, tech stack, a card open) plus one About Me for frame comparison; 1440 px tablet deck per project; grep shows no `#2f62a0` / `--tablet-accent` inside `.pd--*` or deck bodies; handoff notes back-swipe works.

---

## T-011: Desktop smoothness + pin labels on phone (#116-#118)
**Branch:** `t-011-performance-smoothness`
**Owns:** `src/scene/**` (code only; leave user-visible strings as they are), `src/App.tsx` pin label code + its CSS (the "Pin collision nudges" rules in `src/index.css`), the handoff section of `collab/tasks/T-011-performance-smoothness.md` (read that brief first; its ordering note is satisfied).

1. Performance, time-boxed, safe wins only, in order: (a) `useFrame`: no per-frame allocations or setState, cache temp vectors; (b) canvas textures (`paperCraft.ts`, `textures.ts`, CodingTv) cached or throttled, never redrawn per frame; (c) instancing for repeated props (trees, sunflowers, tufts, rocks) where the look doesn't change, drop invisible duplicate Outlines; (d) shadow map size and dpr cap (PerformanceGovernor, StudioCanvas) sized for high-DPI without blur. Zero visible change to the paper-cutout look. Camera `near = 0.5`, no `logarithmicDepthBuffer`.
2. #116 Two-finger twist turns the wrong way. Match Google Maps: the scene turns with the fingers (twist clockwise -> map turns clockwise on screen). Flip the sign of the twist delta in `CameraRig.tsx` (atan2 code ~line 225). Leave pan and pinch unless they also differ from Google Maps (then note it, don't change).
3. #117 On phones the "Join the Campaign" pin label (DT) jitters while the camera is still. Diagnose and write the cause: likely collision nudge oscillating (fix with hysteresis: re-nudge only when overlap changes > 4 px, settle when idle) or sub-pixel positions (round to whole device pixels, skip updates when the camera hasn't moved).
4. #118 Phones: an expanded pin label needs a visible way in. Add a button row at the bottom of the expanded label (touch only): "Open project →" for DT, GL, EV and "Open About me →" for Menno, opening the same thing the second tap opens (second tap still works). Accent blue `#2f62a0`, 44 px, arrow right.

**Acceptance:** before/after `renderer.info` (draw calls, triangles, textures, programs) at the Studio load view and the exterior view in the brief; side-by-side before/after screenshots showing no visual change; twist test with two synthetic pointers (before/after azimuth); DT label screen position identical over 120 idle frames at 390 x 844; screenshots of expanded DT and Menno labels with the button.

---

## T-002 + T-003: Repo notes tidy
**Branch:** `t-002-003-docs-tidy`
**Owns:** `AGENTS.md`, `README.md`, `CLAUDE.md`, `GEMINI.md`, `collab/WORKFLOW.md`, `collab/CONTEXT.md`, `handoff/STATUS.md`, `collab/tasks/TEMPLATE.md`. No `src/**`.

1. T-002: replace legacy "timber cottage" / "Living Room" wording with "Studio" in `AGENTS.md` and `README.md` (title + intro too). Describe the current site accurately: paper-cutout studio scene, project slide decks (DT, GL, EV), About Me. No new claims.
2. T-002: `AGENTS.md` "the big orange button right of the tabs" -> "a branded button (project mark, colours, font) in the title row, next to the GitHub link."
3. T-003 (Menno approved): `handoff/STATUS.md` is the single live snapshot. Move anything in `collab/CONTEXT.md` it lacks into it, delete `collab/CONTEXT.md`, fix every link (`CLAUDE.md`, `GEMINI.md`, `AGENTS.md`, `collab/WORKFLOW.md`, `collab/tasks/TEMPLATE.md`). Leave BOARD/INBOX/LOG history alone.
4. `AGENTS.md` deploy section: deploys copy `dist` into AppInfra `caddy/mennovg/` without `.br/.zst/.gz` until AppInfra #241 is fixed.

**Acceptance:** grep finds no "timber cottage", "Living Room" or "CONTEXT.md" outside BOARD/INBOX/LOG history; all relative links resolve; build green.

---

## Merge order (hub)
T-002/003, T-039, T-011, T-041, T-040 last (its About Me intro wins). Then Figma leftovers, build, deploy via AppInfra.
