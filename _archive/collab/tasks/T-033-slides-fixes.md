# T-033 - Slides fixes (#82, #84, #85, #86)

- **Status:** `in-review`
- **Lane:** `content` + `ui` (deck only) + Figma
- **Owner:** Claude Opus 5.5 (Claude Code), 2026-12-04
- **Branch:** `t-033-slides-fixes` from `main` @ `c22b427`
- **Files changed:** `src/data/decks.ts`, `src/components/SlideDeck.tsx`, deck blocks in `src/index.css`, 16 WebP exports in `src/assets/slides/`, DT + GL Figma decks.

## What changed
- **Step 0:** T-025 round 2 (`2a9cc7b`, `3377acf`) was already on `main`. Nothing to bring over.
- **#82 DT timeline:** Figma headline "9 weeks, built part-time"; 28 Oct card removed and the track re-spaced (16:9) / rows rebalanced 5 + 4 (4:3); Now box "Public beta, 8 looks, 1,300+ art assets, still shipping". `decks.ts` timeline lead and hotspot rects re-read. The 9 weeks also landed on the DT Overview card, GL Overview card, GL Timeline headline and both build-notes frames (all said 8). GL says invite-only beta everywhere (checked texts and annotations).
- **#86:** DT Builders tooltip "Up to six at once" (`decks.ts` + Figma annotation). Slides already said "Max 6 at once" / "Up to six chats in parallel".
- **#84 badge hover:** the "?" badge had `pointer-events: none` and sits half outside its card, so only the card behind it reacted. Now the badge is live (hover, focus, tap open the tooltip). The tooltip is hoverable too, with a 140 ms leave delay shared by card, badge and tooltip, so moving from badge to tooltip doesn't flicker. Badges no longer sit inside the card's stacking layer (a later card's body covered earlier badges), and when a badge would be hidden under another badge (nested cards, tight chip rows on a phone) it moves to the first free corner or top centre (`badgeCorners` in `SlideDeck.tsx`). Badge stays in the slide layer and drags with the slide (T-029).
- **Crash fixed (pre-existing on `main` and live):** hovering a tall card (DT and GL Design light/dark panels) forced the tooltip below the card and past the slide edge; that changed the measured tablet height, the slide resized, the tooltip moved, and React gave up ("Maximum update depth exceeded"), unmounting the whole tablet. The tooltip now goes below when there is room, else above, else over the card's top, and never past the slide edge.
- **#85 orphans:** `text-wrap: pretty` on `.deck__tip-text`. 74 tooltips still ended on a 1 or 2 word line at 1440 or 390 px; all trimmed (first person kept for DT/GL, EV stays third person). Full old -> new list in the INBOX handoff. Figma "Tooltip:" annotations updated in the DT and GL files (EV Figma is outside this task, so its annotations still carry the old copy).

## Verified
- `npm run build` passes.
- `tools/t033_check.py` (Chrome, real component in `tools/harness.html`, no 3D): every hotspot on every DT, GL and EV slide at 1440 and 390 px, 366 checks. Each badge is the top element at its centre, belongs to its own hotspot, and opens its own tooltip (mouse at 1440, tap at 390); badge to tooltip keeps it open; no tooltip past the slide edge; no last line under 3 words. Result: 0 failures. `results.json` has the per-check data.
- `tools/t033_measure.py`: all 183 tips poured into the real tooltip (302 px text) and phone sheet (354 px): 0 offenders.
- Grep: no "28 Oct", "8 weeks" or "at most three" in DT data; no em dashes or middle dots added.
- Screenshots: every slide at 1440 and 390 (`dt-1440-1.png` ...), DT timeline with Now open (`dt-timeline-now-1440.png`, `dt-timeline-now-390.png`).
- Why a harness: headless SwiftShader can't render the 3D scene with the tablet open (the page goes white), so the checks render `DetailDrawer` on its own. Same component, CSS and data.
