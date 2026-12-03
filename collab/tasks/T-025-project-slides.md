# T-025 — DT + GL project slides rebuilt with locked content

- **Status:** `now`
- **Lane:** `content` + Figma (cross-lane: `src/components/SlideDeck.tsx` for `defaultTheme`)
- **Owner:** Claude Opus 5.5 (Claude Code) — 2026-12-03
- **Branch:** `t-025-project-slides`
- **Files expected to change:** `src/assets/slides/dt-*`, `src/assets/slides/gl-*`, `src/data/decks.ts`, `src/components/SlideDeck.tsx`

## Goal
Dungeon Tracker and GardenLayer decks rebuilt in Figma from the locked copy (project doc `claude/slides-content-locked.md`), 5 slides each (Overview, Timeline, Build process, Design, Tech stack), exported and wired. EV Shortlist untouched.

## Acceptance Criteria
- [ ] `npm run build` passes
- [ ] Screenshots of all 5 slides per deck at 1440 (16:9) and 390 (4:3), DT dark default, GL light default, in `collab/reviews/T-025/`
- [ ] Every new card has a working "?" tooltip
- [ ] No PR/issue counts left in `decks.ts` (DT, GL)

## Handoff Notes (Builder)
- **Commit SHA:**
- **What changed:**
- **Verified how:**
- **Caveats / follow-ups:**
