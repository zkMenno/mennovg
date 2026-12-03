# T-010 — Remove Bottom Menu (Projects & Page Navigation Bar)

- **Status:** `in-review`
- **Lane:** `ui` (paired with `T-005` on `t-005-ui-cleanup`)
- **Owner:** Gemini (Antigravity), 2026-12-03
- **Branch:** `t-005-ui-cleanup`
- **Files expected to change:** `src/components/Hud.tsx`, `src/index.css` (remove unused bottom-bar styles if any), `src/App.tsx` (if unused props remain)

## Goal
Remove the bottom navigation bar containing the project buttons and page/view toggles so the 3D Studio diorama has an uncluttered full-bleed viewport (visitors interact via the 3D scene pins, doorstep, top HUD controls, and keyboard shortcuts).

## Acceptance Criteria
- [x] Bottom project/page menu bar in `src/components/Hud.tsx` is removed cleanly on both desktop and mobile viewports.
- [x] Top HUD controls (brand title, time-of-day toggle, soundscape toggle, "Get in touch" menu, keyboard help if top-anchored) continue to work normally without layout regressions.
- [x] No dead props, unused CSS rules left breaking layout, or TypeScript warnings.
- [x] No middle dot characters introduced (`AGENTS.md` §7).
- [x] `npm run build` passes cleanly.

## Context & Constraints
- Both `T-005` (contextual toasts off the bottom of the screen) and `T-010` (remove bottom menu) live in the `ui` lane (`Hud.tsx`, `App.tsx`, `index.css`). One UI Builder can claim both sequentially or together to avoid CSS merge conflicts.

## Handoff Notes (Builder)
- **Commit SHA:** `8b84f18`
- **What changed:** Removed `<nav className="hud-nav">` and unused `STATION_ORDER`/`STATIONS` imports and `onSelectView` prop from `src/components/Hud.tsx` and `src/App.tsx`. Removed unused `.hud-nav` / `.hud-nav__*` rules (desktop + mobile media query) from `src/index.css` and updated `.tablet-backdrop` padding from `16px 16px 80px` to `16px` so the tablet centers cleanly without the bottom bar offset.
- **Verified how:** `npm run build` (`tsc && vite build`) passed cleanly; grepped modified files to confirm zero middle dot characters; headless environment (not visually inspected in browser — Reviewer should visually verify desktop + mobile viewport).
- **Caveats / follow-ups:** Paired with `T-005` on branch `t-005-ui-cleanup`.

## Review (Reviewer — prefer different model family)
- **Reviewer:** ``
- **Reviewed SHA:** ``
- **Verdict:** ``
- **Evidence / notes:**
