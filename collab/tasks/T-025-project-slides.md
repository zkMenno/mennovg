# T-025 — DT + GL project slides rebuilt with locked content

- **Status:** `in-review` (ready to merge, no separate review)
- **Lane:** `content` + Figma (cross-lane: `src/components/SlideDeck.tsx` for `defaultTheme`)
- **Owner:** Claude Opus 5.5 (Claude Code) — 2026-12-03
- **Branch:** `t-025-project-slides`
- **Files expected to change:** `src/assets/slides/dt-*`, `src/assets/slides/gl-*`, `src/data/decks.ts`, `src/components/SlideDeck.tsx`

## Goal
Dungeon Tracker and GardenLayer decks rebuilt in Figma from the locked copy (project doc `claude/slides-content-locked.md`), 5 slides each (Overview, Timeline, Build process, Design, Tech stack), exported and wired. EV Shortlist untouched.

## Acceptance Criteria
- [x] `npm run build` passes
- [x] Screenshots of all 5 slides per deck at 1440 (16:9) and 390 (4:3), DT dark default, GL light default, in `collab/reviews/T-025/`
- [x] Every new card has a working "?" tooltip
- [x] No PR/issue counts left in `decks.ts` (DT, GL)

## Handoff Notes (Builder)
- **Commit SHA:**
- **What changed:**
  - Figma (DT `YW7SgtMdRKfDmxVHpqp2jM` 90:4469, GL `X7HUDVXLlvu6c02vat1cOI` 94:8321): Overview rebuilt (4 feature cards, title + 2 to 3 bullets each, bigger text; right column Live + Beta card with "8 weeks, built part-time", then "Why I built it"; all stats removed). New Timeline (16:9 horizontal with cards alternating above and below; 4:3 two vertical columns). Build process keeps its pipeline plus a "Menno" badge on roadmap, design direction, the risk-lane call, QA on staging and Live. Design shows Light and Dark panels side by side (logo, type, colour, icons per theme). Tech stack in 5 layers (front end, back end, data, infra, AI workflow), 3 cards each. Every new card carries a "Tooltip:" annotation. Old frames deleted; frames renamed without the middle dot; build notes updated (five slides, theme defaults, no counts).
  - 40 WebP exports at 2x (`src/assets/slides/{dt,gl}-{169,43}-{day,night}-{1..5}.webp`).
  - `src/data/decks.ts`: DT and GL slides (5 each), titles, leads, hotspots and tooltips re-read from the Day frames; `defaultTheme` field (DT `dark`, GL `light`). EV untouched.
  - `src/components/SlideDeck.tsx` (ui lane, flagged): the deck opens in `deck.defaultTheme` when set, else follows the scene; the Light/Dark switch still flips it per deck.
- **Verified how:** `npm run build` passes. Headless Chrome (SwiftShader) on `vite preview`: 20 screenshots in [`../reviews/T-025/`](../reviews/T-025/) (5 slides x 2 decks x 1440 and 390). Script checks: DT image src is `night` and GL `day` on every slide at both widths; 1440 uses the 16:9 files, 390 the 4:3 files; all 125 hotspots across both decks have a "?" badge and show their tooltip on hover. Grep: no PR, issue or table counts in the DT/GL part of `decks.ts`, no em dashes, no middle dots.
- **Caveats / follow-ups:**
  - Feature cards carry title + bullets only: the doc locks the bullets, not a separate one-liner, so none was invented.
  - DT's build slide has no design step; its design-direction badge sits on "Art assets".
  - The DM Merge desk tooltip said "batches of at most 5 issues"; reworded to "small batches" (Figma and code) so no issue count remains.
  - DT build tooltips disagree on builder chats ("at most three" on Builders vs "up to six" on Builder chats); copied as is from Figma, Menno to pick.
  - The deck hint still reads "Numbers as of 4 Dec 2026" on DT/GL, which no longer show numbers (ui lane, `SlideDeck.tsx`).
  - Phones: the 5th tab (Tech stack) sits behind the tab row's horizontal scroll.
  - DT tech stack follows the public DungeonTracker README; GL details come from the locked doc and the existing deck tooltips only.
