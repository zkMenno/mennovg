# T-028 HUD + settings popup + sunflower accent + fonts + toast polish

Feedback #47-#53, #55, #58, #71. Lane `ui`. Branch `t-028-hud-settings`. Builder: Claude Opus 5.5 (Claude Code), 2026-12-04.

## What changed
| # | Change | Where |
|---|---|---|
| 47 | `build.assetsInlineLimit` returns `false` for `.woff2/.woff/.ttf/.otf`, so every font is a file under `font-src 'self'`. Other assets keep the 4 KB default. | `vite.config.ts` |
| 71 | Alegreya variable (wght 400 to 900, Latin subset, from `@fontsource-variable/alegreya` 5.3.0) replaces Mate. Body weight `--font-body-weight: 450`. Mate files and licence removed; `OFL-Alegreya.txt` added. | `src/fonts.css`, `src/index.css`, `src/assets/fonts/` |
| 52 | `--accent` #E3A92B / #F2C14E, hover a touch darker / lighter, `--accent-text` #1b1612 in both themes, `--pin-accent` yellow. Terracotta hexes and their rgba tints removed from UI CSS (CTA glow, pin hover, EV chart "now" marker, admin primary + inline edit). | `src/index.css` |
| 53 | HUD `[Reset view] [Get in touch] [menu]`; Reset view is a regular-weight pill. | `Hud.tsx` |
| 49, 50 | Day cycle pill removed. Hamburger opens a paper settings popup: X top-right, Esc, click-outside and `?` close, focus trapped, focus returns to the hamburger. Sections: Theme, Sound, Keyboard shortcuts (phone: Reset view row on top, no shortcuts). Scene keys are held while it is open, except N. | `Hud.tsx`, `App.tsx`, `index.css` |
| 51 | Theme segmented toggle Day cycle / Light / Dark / Auto (internal modes `cycle` / `day` / `evening` / `auto`); the active Day cycle segment shows its clock. N cycles the same order (`THEME_ORDER`). One Day cycle on load then Auto unchanged; a manual pick cancels it. | `Hud.tsx`, `App.tsx` |
| 48 | Standalone shortcuts panel removed; the list lives in settings. | `Hud.tsx`, `index.css` |
| 55 | Toast text `text-wrap: balance`, `max-width: 30ch`; box `width: fit-content` (85vw on phones). A layout effect measures the balanced lines and pins the text width so the box hugs its text. | `App.tsx`, `index.css` |
| 58 | `CloseButton` (28 px hover circle, 40 px hit area via `::before`, no title, `aria-label`). Toast X 10 px from top and right, centred on the first line. | `src/components/CloseButton.tsx`, `index.css` |

## Verification
- `npm run build` green; `dist` has no `data:` fonts.
- `dist` served with the live CSP, headless Chrome (SwiftShader): GL Fraunces and EV Bitter `loaded`, zero CSP console messages.
- Keyboard: Tab x20 stays inside the popup; Esc closes and focus is back on the hamburger; `?` opens; click-outside closes; N: Day cycle, Light, Dark, Auto, Day cycle.
- Toasts: 1-line 221 px box for 157 px text, 2-line 259 px for 195 px text (padding only). X inset 10 px top, 10 px right.
- Screenshots in [`T-028/`](T-028/): HUD row, settings on each of the 4 modes, toasts and X hover, 1280 and 390, day and evening; tablet buttons in their own fonts.

## Caveats
- `grep -riE "b85f41|9f4f34|e8946e|f2a480|c86437" src` still hits `src/scene/paperCraft.ts` (roof tile palette, scene lane, kept per the brief).
- 390 px toasts: opened at 1280 and resized, since no prop toast is reachable by click in the phone view.
