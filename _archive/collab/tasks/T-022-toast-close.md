# T-022: Prop toasts readable at leisure + loading screen mark

- **Status:** `in-review`
- **Lane:** `ui` (plus `index.html` boot loader, also `ui`)
- **Owner:** `Claude Opus 5.5 (Claude Code)`, `2026-12-03`
- **Branch:** `t-022-toast-close` @ `9baa2ed`
- **Files changed:** `src/App.tsx`, `src/components/Hud.tsx`, `src/index.css`, `index.html`

## Goal
Long scene toasts stay open until the visitor closes them. Item 7 (added by Menno mid-task): new loading screen mark and copy.

## Acceptance Criteria
- [x] `npm run build` passes
- [x] A toast stays open 60+ s until X or Esc (headless: still open after 62 s)
- [x] X is tappable at 390 px (44 x 44 px button, inside the 366 px toast)
- [x] Prop A then prop B shows only B's toast (one `.action-toast` in the DOM)
- [x] Clicking empty scene space does not close the toast
- [x] R appears in the shortcuts panel ("Reset view")
- [x] Loading screen: no house, chip-to-roots seedling mark, tagline, 5 rotating status lines (1.5 s each), blue-to-green bar with leaf, no artificial delay, no em dashes in new text
- [x] CSP: no inline script, no external assets (rotation is CSS only)

## Handoff Notes (Builder)
- **Toasts:** auto-close removed. X button top-right (44 px target, focus ring `#8ab6e8`, the evening `--tablet-accent`, because the toast is dark in both themes). Esc closes an open toast first and does not also change the view. A new prop replaces the current toast. Enter 200 ms ease-out slide + fade, exit 150 ms; reduced motion = fade only. The slide uses the CSS `translate` property so it does not fight the inline positioning `transform`. `icon?: ReactNode` added to the toast state (not rendered); `.action-toast__icon` CSS slot (24 px) is ready.
- **Extra (small):** opening a station drops the hidden toast, so a stale one does not reappear when the tablet closes.
- **Loading screen:** inline SVG mark in `index.html`: leaves unfold once (2.4 s), a light pulse runs down the traces into the roots (loop). Reduced motion: static mark, no pulse, status lines swap without movement. Bar creeps 4% to 36% visually until real progress arrives (does not delay the hide).
- **Scene-lane note:** `LivingRoomScene.tsx` still writes "Loading projects…" into `#boot-status`. That element is now visually hidden (screen readers only); the visible rotating line is separate. The `scene` lane can drop that write later.
- **Not touched:** `src/scene/**`, `src/data/**`.
- **Seen in passing (not fixed, `src/scene`/`src/data` copy):** some prop toasts still contain em dashes, e.g. the robot and greenhouse messages.
- **Screenshots:** `T-022/toast-1440.webp`, `T-022/toast-focus-390.webp`, `T-022/shortcuts-390.webp`, `T-022/loader-1440.webp`, `T-022/loader-390.webp` (headless SwiftShader).
- **Light popup + accent (Menno, 23:39):** the Day cycle button is now a popup (like Get in touch) with 4 options: Day cycle, Auto, Day, Evening (radio rows with hints; N still cycles). Phone header: Reset view, Light popup (icon + clock), hamburger (Sound). Terracotta accent replaced site-wide by deep blue `#2f62a0` (evening `#8ab6e8` with navy text), incl. `--pin-accent`, featured pin glow and EV chart marker. Get in touch: bigger, cream rim + blue halo; 54 px floating button on phones. Admin bar colours untouched. Screenshots `T-022/light-popup-*.webp`, `T-022/evening-cta-390.webp`.
- **Get in touch colour (Menno, 23:48):** blue stays the site accent; only the Get in touch button is leaf green (`#2f7a3e`, evening `#3a8a49`) with white text and a dark green ink rim, paper texture (inline SVG noise data URI, laid lines, top sheen), a 4 px ink bottom edge and a press-down state. Yellow was tried and dropped (23:57). Screenshot `T-022/cta-green.webp`.
