# T-043: Full Ponytail Audit (`zkMenno/mennovg`)

**Date:** 2026-12-04
**Scope:** Read-only whole-repo audit (`src/`, `server/`, `public/`, `scripts/`, `vite.config.ts`, `index.html`, `package.json`, `Dockerfile`, `.github/workflows/build-image.yml`, CSS). No code modified.
**Base commit:** `main` @ `6738402` (live on `https://menno.vg` via `AppInfra` #248).

## What this repo does

`zkMenno/mennovg` is Menno van Ginkel's personal portfolio site (`https://menno.vg`): a static React 18 + Three.js / React Three Fiber 3D diorama of his studio with interactive project slide decks (DungeonTracker, GardenLayer, EV Shortlist) and an About Me tablet, built with Vite under a strict self-hosted CSP (`script-src 'self'`, `connect-src 'self'`, zero third-party hosts). An optional Node HTTP server in `server/` adds a TOTP-protected `/admin` inline text/SEO/image CMS (not yet running on live).

**Assumed load:** Low-to-moderate personal portfolio traffic (hundreds to low thousands of visits/day, bursty on social/HN links), served statically by Caddy on a shared Hetzner Arm VPS, plus occasional single-user admin edits once the `mennovg` container is enabled. Public endpoints still face constant automated internet scanners.

---

## Ranked Findings

### Fix now

#### 1. `PerformanceGovernor` overrides `StudioCanvas` `frameloop` (breaks compile gate and `low`-tier 30 fps fallback)
- **What this is:** [`src/scene/PerformanceGovernor.tsx`](../../src/scene/PerformanceGovernor.tsx) (lines 37-42) and [`src/scene/StudioCanvas.tsx`](../../src/scene/StudioCanvas.tsx) (lines 98, 128).
- **Problem:** `StudioCanvas` holds `<Canvas frameloop="never">` in React state until `FirstFrameGate` finishes `compileAsync`. On mount, `PerformanceGovernor` immediately runs `setFrameloop('always')` for `high`/`medium` tier, bypassing the shader-compile gate. Worse, when a slow GPU downgrades to `low` tier and `PerformanceGovernor` calls `setFrameloop('demand')` via `useThree()`, `StudioCanvas`'s React state stays `'always'`, so the very next React re-render (hover, theme flip, station open) silently resets `frameloop` back to `'always'`, defeating the 30 fps fallback.
- **Fix:** Own `frameloop` (`'never' | 'always' | 'demand'`) in `StudioCanvas` state and pass a setter or derive `'demand'` from `qualityTier === 'low'` once `firstFrameDone` is true.
- **If we skip it:** First frames can render before `compileAsync` finishes, and weak GPUs / phones that drop to `low` tier get stuck running an uncapped loop again on the first interaction. *(Complements `T-011` without duplicating it.)*

#### 2. `server/index.mjs` throws unhandled 500s on malformed percent-encoding in URLs or Cookies
- **What this is:** [`server/index.mjs`](../../server/index.mjs) (lines 80, 300).
- **Problem:** `decodeURIComponent(url.pathname)` (line 300) and `decodeURIComponent(v)` in `parseCookies` (line 80) throw `URIError` on any invalid `%` sequence (such as `/%E0%A4%A` or `Cookie: a=%ZZ`). Routine internet scanners send these constantly, producing 500 responses and error stack traces in container logs.
- **Fix:** Wrap `decodeURIComponent(url.pathname)` in `try/catch` and return `400 Bad Request`; in `parseCookies`, decode each value inside `try/catch` and fall back to the raw string on `URIError`.
- **If we skip it:** Any malformed URL or cookie triggers 500 errors and log spam as soon as the Node container is enabled.

#### 3. `server/index.mjs` HTML replacement `$` pattern bug and unvalidated `seo.canonical` / `seo.ogImageUrl`
- **What this is:** [`server/index.mjs`](../../server/index.mjs) (lines 180, 183, 269-272).
- **Problem:** `template.replace(/<!-- SEO_HEAD_START -->[\s\S]*?<!-- SEO_HEAD_END -->/, headLines.join('\n'))` interprets `$&`, `$'`, `` $` ``, and `$$` as regex replacement patterns. Any title, description, or JSON-LD string containing `$&` or `$$` corrupts the rendered `index.html`. In addition, `seo.canonical` and `seo.ogImageUrl` are emitted without checking that they start with `https://` or `http://`.
- **Fix:** Pass a function `() => headLines.join('\n')` as the second argument to `.replace()`, and validate `canonical` / `ogImageUrl` against `/^https?:\/\//i` before emitting.
- **If we skip it:** Saving copy with a dollar-sign pattern in `/admin` can break the live HTML `<head>`.

#### 4. `server/index.mjs` has an unbounded `loginAttempts` Map and a fixed `.tmp` filename race on writes
- **What this is:** [`server/index.mjs`](../../server/index.mjs) (lines 24, 62-70, 141-146, 405-413).
- **Problem:** (a) `loginAttempts` only deletes an IP if that same IP retries after 15 minutes; a botnet probing `/api/admin/login` from rotating IPs grows the Map without bound. (b) `writeContent` writes to a fixed `content.json.tmp` and `/api/admin/upload` writes to a fixed `<file>.tmp`, so overlapping saves or an upload racing a content save can fail with `ENOENT` on `fs.rename` or overwrite `content.json` with stale data.
- **Fix:** Prune expired entries in `recordLoginFail` whenever `loginAttempts.size > 1000` (with a hard cap), write temp files with `crypto.randomUUID()` suffixes, and serialize `content.json` read-modify-write operations through a small promise chain.
- **If we skip it:** Sustained credential-stuffing scans leak memory in the container, and rapid edits/uploads in `/admin` can race and lose changes.

#### 5. `soundscape.playSfx()` goes silent in `Auto` mode after one 2-minute day cycle
- **What this is:** [`src/scene/soundscape.ts`](../../src/scene/soundscape.ts) (lines 67-77, 177-179) and [`src/App.tsx`](../../src/App.tsx) (lines 465-488).
- **Problem:** `App.tsx` intends for SFX to follow `On`/`Auto` while ambience stops after one cycle (`CYCLE_SECONDS = 120`). When `autoSoundDone` flips true, `App.tsx` calls `soundscape.setEnabled(false)`, which sets `this.enabled = false` and ramps `masterGain` to `0.0001`. Because `soundscape.playSfx()` guards on `if (!this.enabled) return;` and routes through `masterGain`, station clicks, lamp switches, dog chimes, and dice clatter all stop working after 2 minutes, while `soundEffects.ts` clips (dog bark, beehive, robot, 3D printer) keep playing.
- **Fix:** Split ambience enablement from SFX mute in `soundscape.ts` (give SFX its own gain node connected to `ctx.destination` and gate `playSfx` on `!this.sfxMuted` synced to `soundMode === 'off'`).
- **If we skip it:** Half of the scene's click sound effects silently die 2 minutes into every default visit.

#### 6. `DetailDrawer` (`role="dialog" aria-modal="true"`) has no focus trap or focus restoration
- **What this is:** [`src/components/DetailDrawer.tsx`](../../src/components/DetailDrawer.tsx) (lines 58-122).
- **Problem:** Unlike `HudDialog` in `src/components/Hud.tsx` (lines 154-202), opening a project tablet or About Me never moves keyboard focus into the modal, never traps `Tab` inside it, and never returns focus to the opener on close. Keyboard users tabbing after opening a station walk behind the backdrop into hidden scene pins and HUD controls.
- **Fix:** Extract `HudDialog`'s focus-trap + restore logic into a tiny shared hook (around 35 lines) and wire it into `DetailDrawer`.
- **If we skip it:** Keyboard navigation breaks inside the main portfolio popups despite `aria-modal="true"`.

---

### Next wave

#### 7. No HTTP-level tests for `server/index.mjs`, while `auth.test.mjs` and `totp.test.mjs` duplicate each other
- **What this is:** [`server/auth.test.mjs`](../../server/auth.test.mjs) (lines 1-42), [`server/totp.test.mjs`](../../server/totp.test.mjs) (lines 1-40), [`server/index.mjs`](../../server/index.mjs), and [`.github/workflows/build-image.yml`](../../.github/workflows/build-image.yml) (lines 16-33).
- **Problem:** Both test files cover the same TOTP and session token cases (5 overlapping tests), while none of `server/index.mjs`'s HTTP handlers (login rate limit, bad JSON 400, malformed URI 400, `/api/admin/content` auth + PUT, `/api/admin/upload` PNG magic-byte check, `renderIndexHtml`) are tested. Also `build-image.yml` builds and pushes the Docker image without running `npm test`.
- **Fix:** Merge `totp.test.mjs` into `auth.test.mjs`, export a `createApp()` factory from `server/index.mjs` (only calling `listen()` when run directly), add ~6 `node:test` HTTP tests, and run `npm test` in `build-image.yml`.
- **If we skip it:** Regressions in auth, uploads, or SEO HTML injection can ship straight to GHCR untested.

#### 8. Over 1,050 lines of dead legacy CSS in `src/index.css` (plus 316 lines of `/admin` CSS loaded on every visit)
- **What this is:** [`src/index.css`](../../src/index.css) (4,553 lines total; dead blocks at lines 396-481, 1222-2003, 2062-2210, 2942-2979; admin-only block at lines 3340-3655).
- **Problem:** `src/index.css` is render-blocking on initial load. More than 1,050 lines belong to removed UI (old Light popup L396-481, Hero Carousel L1222-1371, old Process/Design/Tech tabs L1372-1685, old About sidebar L1686-2003, old Visual Overview Strip / drawer stats L2062-2210, old About CTA L2942-2979). Another 316 lines (L3340-3655) style `/admin` only, yet ship in the main CSS bundle even though `AdminOverlay` is lazy-loaded. *(Expands on the `T-042` "later" item for `unused-css-rules`.)*
- **Fix:** Delete the verified dead blocks (~1,050 lines) and move L3340-3655 to `src/admin/admin.css` imported inside `AdminOverlay.tsx` and `InlineEditable.tsx`.
- **If we skip it:** Every visitor downloads and parses ~1,400 unnecessary lines of render-blocking CSS on landing, and agents editing `index.css` keep colliding with dead selectors.

#### 9. Unreachable phone-deck branch in `SlideDeck.tsx`, `DetailDrawer.tsx`, and `tablet.css` (plus brittle DOM scraping in `PhoneDeck.tsx`)
- **What this is:** [`src/components/SlideDeck.tsx`](../../src/components/SlideDeck.tsx) (lines 97-108, 210-225), [`src/components/DetailDrawer.tsx`](../../src/components/DetailDrawer.tsx) (lines 108-110, 132-157), [`src/components/tablet.css`](../../src/components/tablet.css) (lines 230-379), and [`src/components/PhoneDeck.tsx`](../../src/components/PhoneDeck.tsx) (lines 112-125).
- **Problem:** `SlideDeck` renders `PhoneDeck` whenever `(max-width: 640px)` or portrait touch matches, and `PHONE_DECKS` covers all 3 projects (`dt`, `gl`, `ev`). That makes `DeckBody`'s `win.w < 560` phone mode, `DetailDrawer`'s `PhoneBar`, and ~150 lines of `.deck-phonebar`/`.deck--phone` CSS completely unreachable. Meanwhile, `PhoneDeck` watches `.tablet-backdrop` via a `MutationObserver` and calls `.querySelector('.drawer__close').click()` to close itself instead of taking `open` and `onClose` props.
- **Fix:** After `T-041` lands (which owns these files in Round 4), delete `PhoneBar`, the `phone` branch in `DeckBody`, and `.deck-phonebar`/`.deck--phone` rules, and pass `open`/`onClose` directly to `PhoneDeck`.
- **If we skip it:** ~350 lines of dead UI code and a fragile DOM-query close path stay behind.

#### 10. ~1.2 MB of unused legacy assets in `src/assets/` and production-unused `PaperIcon.tsx`
- **What this is:** `src/assets/videos/*` (6 files, 610 KB), `src/assets/screenshots/*` (5 files, 273 KB), `src/assets/models/{dog,ev}.glb` (284 KB), `src/assets/sounds/printer3d.mp3` (17 KB), and [`src/components/PaperIcon.tsx`](../../src/components/PaperIcon.tsx) (154 lines).
- **Problem:** None of these assets are imported anywhere in `src/` (videos/screenshots were superseded by Figma slide decks, GLB models by procedural geometry, and `printer3d.mp3` by Web Audio synthesis in `soundEffects.ts`). `PaperIcon.tsx` is only imported by the dev-only `SceneIconPreview.tsx`. Also note for `T-041`: `src/assets/logos/GardenLayer_brandmark_{dark,light}-mode.png` (104 KB + 73 KB = 177 KB) are still PNGs and should be converted to WebP when `T-041` wires them into the phone CTAs.
- **Fix:** Delete the unused asset files (and `scripts/record-demos/` if demo videos are retired) and remove `PaperIcon.tsx` plus its 3 comparison cells in `SceneIconPreview.tsx`.
- **If we skip it:** Repo stays ~1.2 MB heavier and agents can accidentally import stale assets or old icons.

#### 11. ~800 lines of dead procedural texture builders in `textures.ts` and `paperCraft.ts`
- **What this is:** [`src/scene/textures.ts`](../../src/scene/textures.ts) (9 unused exports: lines 148, 514, 613, 894, 965, 1014, 1068, 1130, 1285; ~440 lines) and [`src/scene/paperCraft.ts`](../../src/scene/paperCraft.ts) (4 unused exports: lines 290-596, 1966; ~360 lines).
- **Problem:** `createBohoRugTexture`, `createEVMonitorTexture`, `createBotanicalArtTexture`, `createShiplapTexture`, `createTerracottaRoofTexture`, `createMeadowGrassTexture`, `createFoliageTexture`, `createFlagstoneTexture`, `createBrickChimneyTexture`, `createPaperOrchardTextures`, `createPaperConiferTextures`, `createPaperBroadleafTextures`, and `createPaperBarrelTexture` have zero callers across the entire repo.
- **Fix:** Delete all 13 dead functions.
- **If we skip it:** Two already-large scene files (1,309 and 2,441 lines) keep ~800 lines of dead code.

#### 12. WebGL geometry and texture disposal gaps (`HoverHighlighter.tsx`, `Room.tsx`)
- **What this is:** [`src/scene/HoverHighlighter.tsx`](../../src/scene/HoverHighlighter.tsx) (lines 21-34) and [`src/scene/Room.tsx`](../../src/scene/Room.tsx) (lines 171-175).
- **Problem:** `HoverHighlighter` caches GPU-uploaded hull geometries in a module-level `WeakMap` and never calls `.dispose()` on them (and never disposes the temporary `pos` `BufferGeometry` on line 27). `Room.tsx` creates 5 `CanvasTexture`s in `useMemo` without a cleanup `useEffect` calling `.dispose()`.
- **Fix:** Call `pos.dispose()` right after `mergeVertices(pos, 1e-3)`, track cached hull geometries for disposal on unmount, and add a cleanup `useEffect` in `Room.tsx` disposing its 5 textures.
- **If we skip it:** Minor GPU memory leak on HMR, WebGL context loss, or error-boundary remounts.

#### 13. `StationWrapper` ignores `/admin` CMS overrides, and `contentStore` has optimistic-save and stale-closure bugs
- **What this is:** [`src/scene/StationWrapper.tsx`](../../src/scene/StationWrapper.tsx) (line 47), [`src/data/contentStore.tsx`](../../src/data/contentStore.tsx) (lines 134-164, 201-238), and [`src/admin/AdminOverlay.tsx`](../../src/admin/AdminOverlay.tsx) (lines 136-143).
- **Problem:** (a) `StationWrapper` reads static `STATIONS[id]` instead of `useContent().stations[id]`, so `/admin` overrides to `hoverVerb` or `pinDescription` never appear on the 3D pins. (b) `persistOverrides` commits `setOverrides(next)` before the `PUT` succeeds and never rolls back on 401/500/network error. (c) `updateHud`, `updateStation`, and `updateSeo` close over `overrides` state, so two quick edits can clobber each other. (d) `AdminOverlay.handleFaviconPick` never calls `URL.revokeObjectURL()` on `r32.previewUrl` or previous `favPreview` URLs.
- **Fix:** Use `useContent().stations[id]` in `StationWrapper`; keep an `overridesRef` and roll back on non-OK responses in `contentStore.tsx`; revoke unused/previous object URLs in `AdminOverlay.tsx`.
- **If we skip it:** Once `/admin` goes live (`T-015`), pin text overrides silently fail and failed saves look saved until reload.

#### 14. 2D WebGL fallback (`SceneErrorBoundary.tsx`) renders raw `**markdown**` asterisks
- **What this is:** [`src/components/SceneErrorBoundary.tsx`](../../src/components/SceneErrorBoundary.tsx) (line 44).
- **Problem:** `STATIONS.me.description` uses `**bold**` markers (parsed by `RichText` in `AboutMe.tsx`), so visitors on devices without WebGL see literal `**` around phrases in the fallback card.
- **Fix:** Strip `**` (`s.description.replace(/\*\*/g, '')`) or reuse `RichText`.
- **If we skip it:** Broken formatting for the small slice of visitors hitting the 2D fallback.

---

### Leave / Won't fix

#### 15. Unused legacy `StationData` fields and `vite-plugin-singlefile` devDependency
- **What this is:** [`src/data/stations.ts`](../../src/data/stations.ts) (lines 19-22, `highlights`, `stack`, `stats`, `navLabel`), [`package.json`](../../package.json) (lines 9, 31), [`vite.config.ts`](../../vite.config.ts) (lines 3, 8).
- **Problem:** `highlights`, `stack`, `stats`, and `navLabel` (~75 lines across the 4 stations) have zero readers in `src/` (keep `logo` because `T-041` will use it). `vite-plugin-singlefile` (`npm run build:single`) has no callers in docs, scripts, or CI.
- **Fix:** Prune unused `StationData` fields the next time `stations.ts` is edited, and drop `vite-plugin-singlefile` if single-file offline builds are no longer needed.
- **If we skip it:** Minor noise only; negligible impact on runtime or bundle size.

#### 16. Small duplicated helpers (`prefersReducedMotion`, `useMediaQuery`)
- **What this is:** `prefersReducedMotion` / `reducedMotion` is defined in 5 places (`src/scene/paperCraft.ts:27`, `src/scene/CameraRig.tsx:45`, `src/components/SlideDeck.tsx:49`, `src/components/PhoneDeck.tsx:58`, `src/App.tsx:410`), and `matchMedia` subscription hooks exist in both `src/components/Hud.tsx:55` and `src/components/PhoneDeck.tsx:32`.
- **Problem:** Minor duplication; low risk of drift.
- **Fix:** Leave as-is unless already refactoring utilities; not worth a dedicated PR.
- **If we skip it:** No user-facing impact.

#### 17. Oversized files (`SolarpunkProperty.tsx`, `paperCraft.ts`, `SlideDeck.tsx`, `App.tsx`)
- **What this is:** `src/scene/SolarpunkProperty.tsx` (2,525 lines), `src/scene/paperCraft.ts` (2,441 lines), `src/components/SlideDeck.tsx` (1,011 lines), `src/App.tsx` (830 lines).
- **Problem:** Larger blast radius and higher merge-conflict risk when multiple builders work in parallel.
- **Fix:** Split opportunistically when a task already owns the file (for example, deleting dead builders in `paperCraft.ts` and the dead phone branch in `SlideDeck.tsx`, and extracting `usePinLayout` from `App.tsx` during `T-011`).
- **If we skip it:** Works fine at runtime; only slows down edits slightly.

---

## Overlaps with `HUB-round4.md` (not duplicated above)

- **`T-011` (3D smoothness + phone pin jitter + twist sign):** `usePinLayout` in `src/App.tsx` (lines 183-189, 206-222) observes `.scene-pin-anchor` class/style mutations while `layout()` itself writes `anchor.style.translate` and `.scene-pin-anchor--bumped`, which re-triggers `schedule()` and extends `settleUntil` by 400 ms whenever a pin nudges. Guarding the observer during the write phase is a quick win to fold into `T-011` #117.
- **`T-041` (phone project frames + brand look):** touches `PhoneDeck.tsx`, `SlideDeck.tsx`, and `phone-deck.css` (coordinate finding #9 after `T-041` merges), and plans to wire up `src/assets/logos/GardenLayer_brandmark_{dark,light}-mode.png` (convert those two 177 KB PNGs to WebP first).
- **`T-039`, `T-040`, `T-002`/`T-003`:** copy, About Me layout, and docs tidy; no new overlap flagged here.

---

## Server / AppInfra items for Menno (not changed here)

- **Precompressed sidecars vs Caddy `206` (`vite.config.ts:15-56`, `AppInfra` #241):** Until `mennovg.caddy` is updated (or `precompress()` is disabled in `vite.config.ts`), every deploy has to strip `.br`/`.zst`/`.gz` manually.
- **Admin container activation (`T-015`, `AppInfra` #229 & #232):** Once `MENNOVG_ADMIN_TOTP_SECRET` and `MENNOVG_ADMIN_SESSION_SECRET` are added and the container is running, fix findings #2, #3, #4, and #13 before relying on `/admin`, and update the fallback default SEO copy in `server/index.mjs:174-177` (still contains em dashes and old tagline).
- **Static response headers in `server/index.mjs:469`:** Node does not add `X-Content-Type-Options: nosniff` on `/uploads/*` or static files; safe as long as Caddy sets it in front of the container, worth adding if the container is ever hit directly.

---

## Summary

- **Verdict:** Healthy static site with clean CSP discipline and good recent perf work (`T-036`, `T-039`, `T-042`), but 6 concrete bugs/risks should be fixed now: `PerformanceGovernor` vs `StudioCanvas` frameloop conflict (#1), `server/index.mjs` URI/cookie 500s, `$` HTML replace bug, and rate-limit/write races (#2-#4), `Auto` mode silencing half the SFX after 2 minutes (#5), and missing focus trap in `DetailDrawer` (#6).
- **Lean:** `-2,500+ lines`, `-1.2 MB unused assets`, `-1 devDependency` (`vite-plugin-singlefile`, if unused) possible.
- **Not checked:** Runtime GPU profiling / draw-call counts (covered by `T-011`), live Hetzner VPS / Caddy config in `zkMenno/AppInfra`, and Figma source files.
