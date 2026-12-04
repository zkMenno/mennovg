# T-042: Lighthouse Baseline and Safe Fixes

**Date:** 2026-12-04
**Target:** Live `https://menno.vg`
- Before: `assets/index-ChjcAsZD.js` (with `gardenlayer-mark.webp` from PR #4 / AppInfra `45e09c6`, on top of `cfdf5c8` / AppInfra #244)
- After: `assets/index-CKkHG628.js` (`zkMenno/mennovg` @ `6738402`, deployed via `AppInfra` PR #248 / `97c7ab1`)
**Method:** 3 runs each for mobile (default Lighthouse emulation) and desktop (`--preset=desktop`) via `npx lighthouse` against live `https://menno.vg` using headless Chrome with ANGLE SwiftShader (`--headless=new --no-sandbox --disable-dev-shm-usage --use-gl=angle --use-angle=swiftshader --enable-unsafe-swiftshader`). Medians reported to dampen headless WebGL noise.
**Reports:**
- Before: `collab/tasks/T-042/lighthouse/before/{mobile,desktop}-{1,2,3}.report.{json,html}`
- After: `collab/tasks/T-042/lighthouse/after/{mobile,desktop}-{1,2,3}.report.{json,html}`
- Screenshots: `collab/tasks/T-042/screenshots/{before,after}-{desktop,mobile}-{light,dark}.png`

## Median Scores (Before / After)

| Metric | Mobile Before (3 runs) | Mobile After (3 runs) | Desktop Before (3 runs) | Desktop After (3 runs) |
|---|---|---|---|---|
| Performance | **60** (60, 60, 60) | **61** (61, 61, 61) | **59** (59, 59, 59) | **61** (60, 61, 61) |
| Accessibility | **100** (100, 100, 100) | **100** (100, 100, 100) | **100** (100, 100, 100) | **100** (100, 100, 100) |
| Best Practices | **96** (96, 96, 96) | **100** (100, 100, 100) | **96** (96, 96, 96) | **100** (100, 100, 100) |
| SEO | **100** (100, 100, 100) | **100** (100, 100, 100) | **100** (100, 100, 100) | **100** (100, 100, 100) |
| LCP | **1,198 ms** (1198, 1175, 1236) | **1,255 ms** (1196, 1260, 1255) | **848 ms** (848, 850, 844) | **848 ms** (846, 848, 851) |
| TBT | **39,003 ms** (38965, 39473, 39003) | **26,849 ms** (27412, 26026, 26849) | **21,162 ms** (21162, 20848, 21319) | **13,297 ms** (13335, 12749, 13297) |
| CLS | **0.0001** (0.0001, 0.0001, 0.0000) | **0.0000** (0.0001, 0.0000, 0.0000) | **0.0000** (0.0000, 0.0000, 0.0000) | **0.0000** (0.0000, 0.0000, 0.0000) |
| Total transfer size | **813.9 KB** (813.9, 813.9, 813.9) | **773.3 KB** (773.3, 773.3, 773.4) | **852.0 KB** (852.0, 852.0, 852.0) | **811.4 KB** (811.4, 811.4, 811.4) |

## Sorted Findings

| Finding | Category | Estimated Saving | Verdict | Reason |
|---|---|---|---|---|
| `errors-in-console`: 503 on `/api/content` | Best Practices | +4 Best Practices pts (96 -> 100), 0 console errors | **fix now** (done, gone in after) | Gated `/api/content` to `/admin` in `src/data/contentStore.tsx` (same as `/api/admin/me`) until the admin server runs. |
| `src/assets/pins/gardenlayer-mark.png` still PNG | Performance / Assets | 7,238 B -> 3,506 B WebP | **fix now** (done, gone in after) | Converted to `gardenlayer-mark.webp` (landed in PR #4 `ea920ee`, deployed in `AppInfra` #248); "Improve image delivery" / modern formats lists 0 items from `src/assets`. |
| `label-content-name-mismatch` on `.scene-pin` buttons | Accessibility | Informative (Accessibility already 100) | **fix now** (partial, see note below) | Added `station.pinBadge.label` to `aria-label` in `src/scene/StationWrapper.tsx`. Still flagged in after report because adjacent JSX `<span>` elements concatenate without whitespace in DOM `textContent` (`Design your gardenINVITE-ONLY BETA`) while `aria-label` separates them with spaces and a colon. Removing `aria-label` in favor of native DOM text (or adding a separator span) can clear this diagnostic later without touching layout. |
| Missing `width`/`height` attributes on `PinIcon` `<img>` | Performance / CLS | Intrinsic aspect ratio before load | **fix now** (done, `unsized-images` 1/1) | Added explicit `width`/`height` (25 or 34) on the pin icon `<img>` in `src/scene/StationWrapper.tsx` (no visual change). |
| `unused-css-rules` (`assets/index-*.css`, ~87-91% unused at landing) | Performance | ~14 KiB | **later** | Modal, slide-deck, phone-deck, About Me and admin styles live in the main CSS bundle; safe to code-split in a dedicated CSS pass. |
| `mainthread-work-breakdown` / `bootup-time` / `total-blocking-time` / `speed-index` / `interactive` | Performance | 13-27 s TBT in headless SwiftShader | **won't fix** | Comes with the continuous R3F/three.js 3D scene running under software WebGL in headless Chrome; real-GPU 60 fps work lives in `T-011`. |
| `unused-javascript` (`assets/three-*.js`) | Performance | ~79 KiB | **won't fix** | Comes with the three.js 3D engine; already deferred behind the lazy `StudioCanvas` chunk in `T-036`. |
| `render-blocking-insight` (`assets/index-*.css` 16.4 KB, `/boot.js` 501 B) | Performance | ~40-50 ms | **won't fix** | Strict CSP (`script-src 'self'`) forbids inlining `boot.js`, which must run before paint to avoid a Light/Dark poster flash; deferring `index.css` risks HUD FOUC. |
| `lcp-breakdown-insight` (element render delay on desktop `p.hud-hint`) | Performance | 0 ms LCP impact (LCP is 848 ms) | **won't fix** | LCP is already well under 1.2 s; render delay is inherent to React + 3D canvas startup. |
| `network-dependency-tree-insight` (`/` -> `index.js` -> `StudioCanvas.js` -> `three`/`r3f`) | Performance | 0 ms | **won't fix** | Intentional lazy split from `T-036` so the poster and HUD paint first before streaming the 3D scene. |
| `valid-source-maps` (`assets/three-*.js` missing source map) | Best Practices | 0 score pts (informative) | **won't fix** | Shipping multi-MB `.map` files for `three.js` into `AppInfra/caddy/mennovg/` bloats static deploys for no user benefit. |

## Items Needing Menno / AppInfra (Not Changed Here)
- **Precompressed `.br` / `.zst` / `.gz` sidecars (`AppInfra` #241 / handoff issue):** Caddy's `encode` + `file_server precompressed` answers `206` instead of `200` when sidecars are deployed, so deploys omit them and Caddy compresses on the fly. Fix belongs in `AppInfra/caddy/sites/mennovg.caddy` or disabling the precompress plugin.
- **Admin server container (`T-015` / `AppInfra` #229 & #232):** `/api/*` and `/admin*` return `503` until Menno adds `MENNOVG_ADMIN_TOTP_SECRET` + `MENNOVG_ADMIN_SESSION_SECRET` and activates the compose profile. Once running, `/api/content` can be re-enabled on normal visits if live CMS overrides are desired.
