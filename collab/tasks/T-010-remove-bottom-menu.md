# T-010 — Remove Bottom Menu (Projects & Page Navigation Bar)

- **Status:** `next`
- **Lane:** `ui` (best paired with `T-005` since both clean up the bottom of the viewport)
- **Owner:** *(unclaimed)*
- **Branch:** `t-010-remove-bottom-menu`
- **Files expected to change:** `src/components/Hud.tsx`, `src/index.css` (remove unused bottom-bar styles if any), `src/App.tsx` (if unused props remain)

## Goal
Remove the bottom navigation bar containing the project buttons and page/view toggles so the 3D Studio diorama has an uncluttered full-bleed viewport (visitors interact via the 3D scene pins, doorstep, top HUD controls, and keyboard shortcuts).

## Acceptance Criteria
- [ ] Bottom project/page menu bar in `src/components/Hud.tsx` is removed cleanly on both desktop and mobile viewports.
- [ ] Top HUD controls (brand title, time-of-day toggle, soundscape toggle, "Get in touch" menu, keyboard help if top-anchored) continue to work normally without layout regressions.
- [ ] No dead props, unused CSS rules left breaking layout, or TypeScript warnings.
- [ ] No middle dot characters introduced (`AGENTS.md` §7).
- [ ] `npm run build` passes cleanly.

## Context & Constraints
- Both `T-005` (contextual toasts off the bottom of the screen) and `T-010` (remove bottom menu) live in the `ui` lane (`Hud.tsx`, `App.tsx`, `index.css`). One UI Builder can claim both sequentially or together to avoid CSS merge conflicts.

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
