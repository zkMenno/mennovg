# T-038 Mobile UX audit (feedback #97, #98, #99, #100)

- **Branch:** `t-038-mobile-ux` from `main` @ `593e738` (includes `5cc0665`).
- **Build audited ("before"):** `main` @ `593e738`, built locally. Same code as live menno.vg (`AppInfra` #240); the shell here cannot reach menno.vg, so the local build stands in for it.
- **How:** `scripts/mobile-audit/audit.mjs` drives the built site in headless Chrome (SwiftShader, no GPU) with touch emulation (`isMobile`, `hasTouch`) at 390x844, 360x780, 430x932 (portrait) and 844x390 (landscape), plus 1440x900 for the desktop framing. It saves screenshots and `before-metrics.json` / `after-metrics.json` (element rects, overlaps, off-screen items, tap targets under 44 px, `touch-action`, computed font sizes, camera state through the `?cam-probe` hook).
- **Screenshots:** [`T-038/`](T-038/). `before-<viewport>-<step>.webp` and `after-<viewport>-<step>.webp` (converted from PNG to keep the repo light). Steps: 01 poster, 02 first view, 03 after a one-finger drag, 04 prop toast, 05 settings, 06 Get in touch, 07 project (expanded pin, open, closed), 08 About Me (expanded, open, closed).
- **Severity:** blocker (a phone visitor can't do the thing), annoying (works, but badly), polish.

## Findings

| # | Viewport | Finding | Severity | Status | Fix / note |
|---|---|---|---|---|---|
| 1 | all portrait | Load view shows a narrow slice of the Studio; Menno is off-screen (projected x = -8% of the width), most of the room cut away. `before-390x844-02-first-view.webp` | blocker | fixed | #99: portrait preset (`OVERVIEW_CAMERA_PORTRAIT`, FOV 50, further back and higher): whole interior fits the width, Menno at x = 0.40 on all three phones. |
| 2 | all touch | `touch-action: auto` on the canvas stage, canvas and body: a pinch zooms the page and browser gestures fight the scene. | blocker | fixed | `.canvas-stage` + canvas `touch-action: none`, `overscroll-behavior: none` on html/body. |
| 3 | all touch | One-finger drag orbits, which swings the room out of a 390 px frame (`before-390x844-03-after-drag.webp`); no double-tap, no twist, no target clamp, no on-screen zoom. | blocker | fixed | #98, see "3D controls" below. |
| 4 | all portrait | "Talk to Menno" pin is off-screen at 390, 360 and 430 (the audit tap failed: "outside of the viewport"); Garden and EV pins clipped at the edges. | blocker | fixed | New framing, plus a pin layout pass (App.tsx) that keeps pins on screen and off each other and the HUD. |
| 5 | 844x390 | Landscape phone gets the desktop HUD; 6 overlaps: Garden x EV pin (156x54 px), both pins under Reset view / Get in touch, both under the WASD hint. `before-844x390-02-first-view.webp` | blocker | fixed | Phone layout now also applies to short touch screens (`(pointer: coarse) and (max-height: 520px)`); compact pins; collision pass. 0 overlaps after. |
| 6 | all touch | Hint reads "WASD to walk, Space to interact, ? for settings" on phones; Settings lists keyboard shortcuts on landscape phones. | annoying | fixed | Touch screens get no keyboard hint or shortcuts list; a one-time "Drag to look around, pinch to zoom" hint instead (gone on the first gesture, `mennovg:touch-hint` in localStorage, try/catch). |
| 7 | portrait | Hamburger sits top-right, out of one-handed reach; its popup opens centred. | annoying | fixed | Menu stacked above Get in touch, bottom-right with safe-area insets; Settings and Get in touch open as bottom sheets (thumb zone). |
| 8 | all touch | Keyboard-only features with no touch equivalent: F (go outside), R (reset, only inside Settings), WASD walk, Space/E interact. | annoying | fixed (F, R) / wontfix (WASD, E) | Reset is now an on-screen button; Settings has "Step outside" / "Back into the Studio" on touch screens. WASD and E: tapping a station or prop already walks Menno there and triggers it, so no extra control. |
| 9 | all phones | Pins at desktop size on phones (17 px title, badge, 58 px tall), crowding a small view. | annoying | fixed | #100 compact pins, see below. |
| 10 | all phones | Prop toasts: 13.4 px text (0.84rem), 22 px icon, 28 px close X, anchored at the tap point so they can land on pins or the HUD. | annoying | fixed | #100: 17 px / 1.4 text, 26 px icon, 44 px X, max-width `calc(100vw - 32px)`, docked above the Get in touch / menu column. The pin pass treats the toast as an obstacle. |
| 11 | all touch | After tapping a prop, the other pins stay faded out until the next tap (touch never sends a "pointer left the target"). `after-390x844-04-toast.webp` showed it during the fix. | annoying | fixed | Touch `pointerup` clears the line-of-sight hover flag (`LivingRoomScene.tsx`). |
| 12 | 844x390 | Settings popup taller than the screen (scrollHeight 549 vs 358 px), centred over the scene. | annoying | fixed | Shortcuts hidden on touch, bottom sheet: 384 vs 366 px, a short scroll for the last row. |
| 13 | all | Safe areas: header ignored `safe-area-inset-*`, FAB only had the bottom inset, `.app-shell` was `100%` instead of `100dvh`. | polish | fixed | Insets on header, dock, view controls, touch hint, bottom sheets and toasts; `.app-shell { height: 100dvh }`. Note: `index.html` has no `viewport-fit=cover`, so iOS keeps the page out of the notch itself and the insets read 0. Safe to add later. |
| 14 | 1440x900 | Desktop load view: Menno at x = 0.33 at 16:10, on the edge of the middle third. | polish | fixed | Target moved 0.8 m toward Menno: 0.39 at 1440x900, 0.42 at 844x390. |
| 15 | 1440x900 | Desktop Reset view (39 px) and menu (40 px) are under 44 px. | polish | wontfix | Mouse-only layout; phones and touch screens use the 44-52 px dock. |
| 16 | phones | Compact pin chips are 40 px tall (the #100 spec), under the 44 px guideline. | polish | fixed | Invisible 44 px tap area (`.scene-pin::before`). |
| 17 | portrait | The outdoor grounds (lake, road, dome) mount on idle after the first frame (T-036 inside-first), so they pop in after the poster crossfade. The wide portrait view shows more lawn, so it is easier to notice than on desktop. | polish | wontfix | Kept T-036's first-frame speed. Poster and first frame match exactly (below); the pop-in comes after. |
| 18 | portrait | Fitting the whole Studio into 390 px makes it small: Menno is about 30 px tall and the 4 compact pins cover part of the room. | polish | open (for Menno) | Done as briefed. Alternative: frame the Studio a bit tighter and let the far corners crop. |
| 19 | 390x844 | Tablet tab row cut off (Design / Tech stack behind a horizontal scroll). `after-390x844-07-project-open.webp` | annoying | left for T-037 | Deck content. |
| 20 | 844x390 | Landscape phone deck: slide cut off below the fold, tab row and Light/Dark switch cramped. `after-844x390-07-project-open.webp` | annoying | left for T-037 | Deck/tablet layout. |
| 21 | 390x844 | Slide "?" hotspot badges are dense at phone width. | polish | left for T-037 | Deck content. |
| 22 | all | About Me opens and closes fine on phones; Get in touch popup fine. | none | ok | `after-*-08-about-*.webp`, `after-*-06-contact.webp`. |

## 3D controls (#98)

- **Phones:** one-finger drag = **pan** (over the floor, not the screen plane). Why pan and not orbit: it is the map convention (Google/Apple Maps: drag pans, pinch zooms, twist rotates, double-tap zooms in), and in a 390 px portrait frame an orbit swings the Studio out of view after a short drag (before screenshot 03). Rotation is still one gesture away (twist).
- Pinch = zoom (OrbitControls dolly, limits per lens), two-finger twist = rotate around the target (custom handler in `CameraRig.tsx`), double-tap = glide to focus the tapped spot (raycast, distance x 0.55).
- Target clamped to the Studio interior inside and the property outside; camera and target shift together, so the clamp never orbits.
- On-screen + / − / reset: 44 px paper buttons bottom-left (touch screens only), clear of Get in touch.
- Desktop unchanged: drag orbits, wheel/trackpad zooms within limits, Space + drag pans in the screen plane.

Measured in touch emulation (`after-metrics.json`, `gestures`):

| Gesture | 390x844 | 360x780 | 430x932 | 844x390 |
|---|---|---|---|---|
| One-finger drag | target x -0.30 -> -3.49, distance same | -0.30 -> -3.51 | -0.30 -> -3.39 | -0.47 -> -3.68 |
| Pinch out | distance 39.0 -> 14.5 | 39.0 -> 14.5 | 39.0 -> 14.5 | 14.7 -> 5.5 |
| Twist 0.7 rad | azimuth 0.436 -> -0.264 | same | same | 0.769 -> 0.069 |
| + then − | 14.5 -> 10.9 -> 14.1 | 14.5 -> 10.6 -> 14.3 | 14.5 -> 10.9 -> 14.1 | 5.5 -> 4.0 -> 5.4 |
| Double-tap floor | target -> (3.62, 0.4, 3.39), distance 39.0 -> 21.4 | same | same | 14.7 -> 8.1 |
| Reset | back to preset exactly | same | same | same |
| Touch hint | stored as seen after the first gesture | same | same | same |

Double-tap note: under SwiftShader a frame takes ~0.5 s, so CDP touches arrive with long-press timing. The audit sends the two taps as synthetic touch pointer events created 80 ms apart instead; the drag, pinch and twist are real CDP touches.

## Landing framing (#99)

- Menno's projected position (`?cam-probe`, `mennoFraction` = x / width): **390x844 0.40, 360x780 0.40, 430x932 0.40, 844x390 0.418, 1440x900 0.39**. Middle third = 0.333 to 0.667.
- Portrait = width <= height, the same rule as the tall poster (`max-aspect-ratio: 1/1`). Rotating the phone swaps lens and framing.
- Reset (R / button / on-screen reset) returns to this framing.
- Posters re-captured (`scripts/capture-poster`, wide + tall, Light + Dark). Crossfade check (`scripts/mobile-audit/poster-match.mjs`, [`T-038/poster-match.json`](T-038/poster-match.json)): best alignment offset (0, 0) at all 5 viewports, so nothing jumps; mean pixel difference ~4/255 (WebP compression).

## Phone sizing (#100), computed values

| Viewport | Compact pin title | Pin height | Badges (collapsed) | Expanded pin | Toast text | Toast icon | Toast X | Overlaps |
|---|---|---|---|---|---|---|---|---|
| 390x844 | 15px | 40 px (44 px hit) | hidden | badge + description, no overlap | 17px / 23.8px | 26 px | 44x44 | 0 |
| 360x780 | 15px | 40 px | hidden | same | 17px / 23.8px | 26 px | 44x44 | 0 |
| 430x932 | 15px | 40 px | hidden | same | 17px / 23.8px | 26 px | 44x44 | 0 |
| 844x390 | 15px | 40 px | hidden | same | 17px / 23.8px | 26 px | 44x44 | 0 |
| 1440x900 (desktop) | 17px | 58 px | shown | n/a | unchanged | 22 px | 28 px | 0 |

- First tap on a phone pin expands it (description + badge, card capped at `min(396px, 100vw - 24px)`), second tap opens it; one expanded at a time; tapping the scene collapses it.
- Titles stay the locked hover verbs ("Talk to Menno", "Design your garden", "Join the Campaign", "Next on the board"); they already fit one line at 15 px.
- `after-390x844-02-first-view.webp`: all 4 pins readable, no overlaps, scene visible between them.

## Performance

- No new per-frame 3D work: the twist/double-tap handlers run on pointer events only; the target clamp is a box clamp. The pin layout pass reads ~10 rects per animation frame (DOM only).
- dpr cap from T-036 unchanged (1 on phones). The portrait view sits 39 m back: inside the fog start (44 m) and the shadow camera range, no extra draw distance.
- Not measured on a real mid-range phone here (no GPU): Menno, please check 60 fps on your phone.
