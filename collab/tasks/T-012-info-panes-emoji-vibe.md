# T-012 — Add More Emojis and Vibe Throughout the Info Panes

- **Status:** `next`
- **Lane:** `content`
- **Owner:** *(unclaimed)*
- **Branch:** `t-012-info-panes-emoji-vibe`
- **Files expected to change:** `src/data/stations.ts`, `src/data/projects.ts`, `src/data/decks.ts` (and `src/components/DetailDrawer.tsx` only if needed for icon/emoji alignment)

## Goal
Give the tablet info panes (About Me, GardenLayer, DungeonTracker, EV Shortlist) more warmth, personality, and visual scannability by weaving tasteful emojis and lively builder-vibe phrasing throughout headings, feature pills, highlights, stats, and tab/section labels.

## Acceptance Criteria
- [ ] All four station info panes (`me`, `garden`, `dnd`, `ev`) have expressive, on-theme emojis and warm human personality across pills, highlights, key facts, and section labels (matching Menno's Solarpunk / maker / builder vibe — playful and sharp, never cringe or cluttered).
- [ ] Keep copy crisp and scannable (preserve the show-don't-tell Overview structure: 1-line pitch, screenshot strip, scannable pills).
- [ ] Preserve all factual details, links, status badges, and About Me sidebar link order (`Resume`, `LinkedIn`, `GitHub`, `AGENTS.md` §3).
- [ ] No middle dot characters introduced (`AGENTS.md` §7).
- [ ] `npm run build` passes cleanly.

## Context & Constraints
- Single source of truth for station copy lives in `src/data/stations.ts` and `src/data/projects.ts`.
- Runs cleanly in parallel with `T-005`..`T-010` (`content` lane does not overlap `scene` or `ui` files).

## Handoff Notes (Builder)
- **Commit SHA:** ``
- **What changed:**
- **Verified how:**
- **Caveats / follow-ups:**

## Review (Reviewer — prefer different model family)
- **Reviewer:** ``
- **Reviewed SHA:** ``
- **Verdict:** ``
- **Evidence / notes:**
