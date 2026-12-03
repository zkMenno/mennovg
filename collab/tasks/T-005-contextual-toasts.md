# T-005 — Contextual Toasts Next to Cursor / Interactive Element

- **Status:** `next`
- **Lane:** `ui`
- **Owner:** *(unclaimed)*
- **Branch:** `t-005-contextual-toasts`
- **Files expected to change:** `src/App.tsx`, `src/index.css`

## Goal
Move interactive prop/action toast messages off the bottom of the screen so they appear right next to where the user clicked (cursor position) or near the interactive element's label, clamped inside the viewport.

## Acceptance Criteria
- [ ] Clicking any interactive 3D prop (dog, beehive, 3D printer, sauna, gnome, wood burner, lamp, etc.) displays `.action-toast--message` near the click cursor position (or anchored near the interactive element label for keyboard `Space` interactions).
- [ ] Toast stays fully visible inside the viewport (clamped with safe padding on top/right/bottom/left edges, including on mobile/narrow viewports).
- [ ] Toast still auto-dismisses cleanly after ~3.5-4s and does not block pointer events (`pointer-events: none`) on the 3D canvas.
- [ ] No middle dot characters introduced anywhere (`AGENTS.md` §7).
- [ ] `npm run build` passes cleanly.

## Context & Constraints
- Currently `.action-toast--message` is fixed near the bottom center in `src/index.css` (~line 603-630) and rendered in `src/App.tsx` (~line 363).
- For keyboard-triggered interactions (`Space` via `WalkingMenno`), fall back gracefully to a neat offset near the center/bottom-center or projected element position if no pointer event triggered it.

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
