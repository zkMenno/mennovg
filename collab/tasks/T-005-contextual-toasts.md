# T-005 — Contextual Toasts Next to Cursor / Interactive Element

- **Status:** `in-review`
- **Lane:** `ui`
- **Owner:** Gemini (Antigravity), 2026-12-03
- **Branch:** `t-005-ui-cleanup`
- **Files expected to change:** `src/App.tsx`, `src/index.css`

## Goal
Move interactive prop/action toast messages off the bottom of the screen so they appear right next to where the user clicked (cursor position) or near the interactive element's label, clamped inside the viewport.

## Acceptance Criteria
- [x] Clicking any interactive 3D prop (dog, beehive, 3D printer, sauna, gnome, wood burner, lamp, etc.) displays `.action-toast--message` near the click cursor position (or anchored near the interactive element label for keyboard `Space` interactions).
- [x] Toast stays fully visible inside the viewport (clamped with safe padding on top/right/bottom/left edges, including on mobile/narrow viewports).
- [x] Toast still auto-dismisses cleanly after ~3.5-4s and does not block pointer events (`pointer-events: none`) on the 3D canvas.
- [x] No middle dot characters introduced anywhere (`AGENTS.md` §7).
- [x] `npm run build` passes cleanly.

## Context & Constraints
- Currently `.action-toast--message` is fixed near the bottom center in `src/index.css` (~line 603-630) and rendered in `src/App.tsx` (~line 363).
- For keyboard-triggered interactions (`Space` via `WalkingMenno`), fall back gracefully to a neat offset near the center/bottom-center or projected element position if no pointer event triggered it.

## Handoff Notes (Builder)
- **Commit SHA:** `8b84f18`
- **What changed:** Tracked pointerdown/pointerup coordinates (mouse + touch) in `src/App.tsx`, anchored `.action-toast--message` just below the click point (so it never overlaps `.cursor-tooltip` above the cursor) and flipped above when near the bottom edge, clamped to all four viewport edges with `12px` padding and window resize handling. Keyboard `Space`/`E` interactions anchor to a focused `.scene-pin` if present or fall back to `.action-toast--centered` (`bottom: 28px`, centered). Allowed multi-line wrapping (`max-width: min(380px, calc(100vw - 24px))`) so mobile/narrow screens never truncate messages, and cleared the dismiss timer on unmount.
- **Verified how:** `npm run build` (`tsc && vite build`) passed cleanly; grepped modified files to confirm zero middle dot characters; headless environment (not visually inspected in browser — Reviewer should visually verify click + narrow viewport clamping).
- **Caveats / follow-ups:** Paired with `T-010` on branch `t-005-ui-cleanup`.

## Review (Reviewer — prefer different model family)
- **Reviewer:** ``
- **Reviewed SHA:** ``
- **Verdict:** ``
- **Evidence / notes:**
