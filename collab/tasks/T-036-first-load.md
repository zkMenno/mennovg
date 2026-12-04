# T-036: First-load speed (feedback #89)

- **Status:** `in-review`
- **Lane:** `ui` + `scene` (perf), plus `index.html` and build config
- **Owner:** Claude Opus 5.5 (claude.ai), 2026-12-04
- **Branch:** `t-036-first-load`, stacked on `t-032-hud-theme` (T-032 was not on `main` yet; both touch `App.tsx`). Merge T-032 first, then this.

## Goal
The Studio is interactive as fast as possible on a mid-range laptop and a phone: a poster of the load view shows at once, the HUD works while the 3D scene streams in, and the canvas crossfades in without a jump.

## What changed
1. **Shell / scene split.** `App.tsx` no longer imports three.js. The Canvas and scene live in `src/scene/StudioCanvas.tsx`, loaded with `import()` the moment the entry runs. Three-free helpers moved out so the shell can use them: `scene/qualityTier.ts` (tier + dpr), `scene/cameraTiming.ts` (`GLIDE_DURATION`); `PerformanceGovernor.tsx` and `CameraRig.tsx` re-export them. `nearestInteractable` is read from the loaded chunk.
2. **Lazy chunks.** Postprocessing (`DeferredBloom.tsx`) mounts after the first frame (high tier only). Admin UI loads only for a signed-in admin or the `/admin` login. DetailDrawer (SlideDeck, decks, AboutMe) was already lazy. Settings and Get in touch stay in the shell: they are a few KB and must work during the poster.
3. **drei `<Environment>` replaced** by `scene/ProceduralEnvironment.tsx`: same one-shot cube-camera bake of the three Lightformers, without drei's EXR / RGBE / gain-map loaders (about 20 KB gzip).
4. **Vite:** `manualChunks` split by who needs the code (`react-vendor` for the shell, `three`, `r3f`, `postprocessing`), no `<link rel="modulepreload">` in `index.html` (the poster gets the bandwidth first), and a build plugin that writes `.br`, `.zst` and `.gz` next to every compressible file (Node zlib, no new dependency; `.zst` needs Node >= 22.15) for Caddy `file_server precompressed` (AppInfra T-035).
5. **First frame.** Canvas starts with `frameloop="never"`; `FirstFrameGate` runs `gl.compileAsync(scene, camera)` (parallel shader compile where the GPU supports it), then renders, then sets `<html data-first-frame>` and fades the poster. dpr: max 1.5, 1 on phones (`isPhone()` in `qualityTier.ts`). User Timing marks `studio:chunk`, `studio:mounted`, `studio:compiled`, `studio:first-frame` show the split in the DevTools Performance panel.
6. **Inside first.** `SolarpunkProperty` takes `showGrounds`: carport, dome, pond, sauna, beds, mower, IBC tanks, beehive, doghouse, gnome, road, forest, lake, polytunnel and sunflowers mount on `requestIdleCallback` after the first frame (fallback `setTimeout`). The meadow, walkway, bollards, bench and orchard (all visible from the load camera, all cheap) stay in the first frame. F or the front door before the grounds are in waits and glides out once they are. `CameraRig` snaps to the first view on mount instead of gliding, so frame 1 matches the poster.
7. **Poster loader.** `public/poster/studio-{light,dark}-{wide,tall}.webp` (wide 2.4:1 for landscape, 1:1 for portrait; light 88 / 47 KB, dark 49 / 32 KB). The camera has a fixed vertical FOV, so the poster is fitted to the screen height and centred: it frames exactly like the canvas. `public/boot.js` (classic script, CSP-safe) picks the Dark poster when the stored theme (T-032 key `mennovg:theme`) is Dark, or Auto after dark. Light posters are preloaded in `index.html`. Crossfade 300 ms, instant with `prefers-reduced-motion`. The loader card (seedling, name, rotating line, bar) shrank and sits bottom-centre (top-left on phones, clear of the menu and the Get in touch button). The loader now sits under the HUD (z-index 16), so Get in touch and the menu work during the poster.
8. **Poster script:** `scripts/capture-poster/capture.mjs` (playwright-core, like `record-demos`). Run after any change to the interior, lighting or overview camera: `npm run build`, `cd scripts/capture-poster && npm install && node capture.mjs`, `npm run build`. `?poster-capture` stops rendering after the first frame for the screenshot.

## Numbers
Measured on the built `dist`, served locally with the live CSP. "Before" = `t-032-hud-theme` build (same entry view) with gzip; "after" serves the precompressed brotli files. Headless Chrome in a container **without a GPU** (SwiftShader software WebGL), 3-run medians. Network and bytes are real; 3D timings are CPU-rendered and pessimistic, the relative change is the signal.

**JS (gzip, Vite report)**

| | Before | After | Change |
|---|---|---|---|
| Initial JS (shell: entry + vendor, before poster and HUD work) | 408.6 KB | 70.9 KB | **-83%** |
| JS needed for the first Studio frame | 408.6 KB | 370.9 KB | -9% |
| Same, as transferred (before gzip -6, after brotli 11) | 399.6 KB | 304.4 KB | -24% |

Per chunk (gzip): before `index` 90.8, `three` 176.3, `r3f-drei` 125.1, `postprocessing` 16.4 (all preloaded up front). After: shell `index` 23.3 + `react-vendor` 47.6; streamed `StudioCanvas` 66.1, `r3f` 57.1, `three` 176.8; after first frame `postprocessing` 16.4, `DetailDrawer` 24.3; admin only 3.0.

**Timings (ms after navigation)**

| Profile | Poster painted (element timing) | First Studio frame before | First Studio frame after |
|---|---|---|---|
| Desktop (40 ms, 10 Mbps, 1x CPU) | 320 | 4990 | **2806** (-44%) |
| DevTools Fast 4G (60 ms, 9 Mbps, 4x CPU, 412 px) | 316 | 9204 | **6011** (-35%) |
| Lighthouse mobile throttle (150 ms, 1.6 Mbps, 4x CPU) | 956 | 11087 | **8239** (-26%) |

**Main-thread split, after (desktop):** scene chunk evaluated at 0.57 s, scene mounted at 1.14 s (build +0.57 s), shaders compiled at 3.27 s (+2.1 s), first frame drawn +12 ms later. Fast 4G: build +1.7 s, compile +3.8 s. Shader compile is the biggest block; SwiftShader inflates it heavily, a real GPU with `KHR_parallel_shader_compile` does it in a fraction and off the main thread.

**Lighthouse** (same container, scores dragged down by SwiftShader: TBT ~160 s mobile is the software render loop, not real):

| | Mobile before | Mobile after | Desktop before | Desktop after |
|---|---|---|---|---|
| FCP | 3.5 s | 1.7 s | 0.7 s | 0.5 s |
| Speed Index | 11.6 s | 6.5 s | 6.8 s | 2.5 s |
| LCP | 3.5 s | 5.0 s* | 0.7 s | 0.8 s |

*Chrome never counts a full-viewport background image as LCP, so the poster is not the LCP element; Lighthouse picks a later text node (scene pin or HUD hint). Before, the big loader title was the LCP. The element-timing column above is the poster's real paint time.

**Targets:** poster < 1 s on Fast 4G: met (316 ms; 956 ms even on the slower Lighthouse throttle). First interactive frame < 2.5 s on Fast 4G and < 1.5 s on desktop: cannot be verified here without a GPU. The JS for the first frame is in by 0.7 s on Fast 4G and 0.54 s on desktop, so the rest is scene build plus shader compile on the device. Menno: run Lighthouse / a Performance trace in your own Chrome on the laptop and phone (look for the `studio:*` marks).

## Verified
- `npm run build` passes (tsc + vite), no new warnings besides the existing >500 KB `three` chunk.
- No console or CSP errors with the live CSP header (desktop, phone, Dark, all flows).
- Poster vs first canvas frame overlay: no offset at 1350x940, 412x823 and in Dark (only pins, HUD and the later grounds differ).
- Screenshots in `collab/tasks/T-036/`: loader on desktop and phone, F pressed right after the first frame (waits, no broken view), exterior after the grounds mount, Settings, Get in touch, GardenLayer slides, About Me.
- Bloom chunk loads 4 ms after the first frame on the high tier.

## Caveats / follow-ups
- After the crossfade the forest ring and lake at the top edge fill in on idle (the price of item 6). The bloom glow also starts after the first frame on the high tier.
- Lighthouse mobile LCP: see the note above. If the score matters more than the meaning, a non-full-viewport poster would count, but that is gaming the metric.
- Stored "Day cycle" or "Light" both show the Light poster (15:00); Day cycle starts at 08:30, so its first frame is slightly warmer under the crossfade. Auto picks Light or Dark by local time.
- A returning Dark visitor still downloads the preloaded Light poster (static preload; ~47-88 KB).
- Shader compile is the next big win (T-011): fewer unique materials means fewer programs.
- `AGENTS.md` / `README.md` (Coordinator): entry-flow line (T-032 already flags it), the poster script, and the precompressed files for Caddy.
- I edited lines outside the owned files because items 5 and 6 need them: `index.html`, `SolarpunkProperty.tsx` (`showGrounds` gates only), `CameraRig.tsx` (snap on mount), `PerformanceGovernor.tsx` (re-exports), `LivingRoomScene.tsx` (environment, deferred bloom, `groundsReady`).
