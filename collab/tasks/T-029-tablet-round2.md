# T-029 Tablet shell round 2

- **Status:** `in-review` (self-checked, ready for the merge chat)
- **Lane:** `ui`
- **Owner:** Claude Opus 5.5 (Claude Code), 2026-12-04
- **Branch:** `t-029-tablet-round2`
- **Files changed:** `src/components/SlideDeck.tsx`, `src/components/DetailDrawer.tsx`, new `src/components/tablet.css` (imported from SlideDeck), dead rules removed from the "Project slide deck" and "T-016 Tablet shell" sections of `src/index.css`.

## Goal
Feedback #62-#64 and #66-#68: no caption, slide fills the tablet screen, arrows outside the bezel, drag/swipe, "?" badges move with the slide, no Full screen, phone sheet.

## What changed
1. **#62** Caption under the slide removed (all decks). `deck.snapshot` is no longer shown anywhere.
2. **#63** The tablet sizes itself around the slide: SlideDeck measures the chrome (bezel, title row, tabs, paddings) and sets `--deck-w` and `--slide-h` on `.tablet-modal`. Slide = full screen width minus 16 px each side, tablet max 1320 px, max height `100dvh - 32px`. 16:9 when the room is wider than 1.5 : 1, else 4:3. Equal 16 px gaps: title row, tabs + Light/Dark row, slide. The cream paper mat is gone in decks (thin edge + small shadow) so the slide edge sits at the margin. Prev/next are portalled into the modal and sit 12 px outside the bezel, centred on the slide (cream paper buttons on the backdrop, dark in evening).
3. **#67** Full screen toggle, its state, icons, Esc branch and `.deck--full` CSS removed.
4. **#64** Pointer-event drag on the slide (mouse + touch): 1:1 follow, neighbours mounted while held, change on release past 20% width or a flick (> 0.45 px/ms), else spring back. Under 8 px = tap. Edge resistance on the first and last slide. A drag can catch a running transition. The release reuses the existing WAAPI transition (same 280 ms curve as arrows/keys). `touch-action: pan-y` on the slide; a mostly vertical move is left to the page. Reduced motion: the slide does not follow the pointer; a drag past the threshold crossfades.
5. **#66** Hotspots render inside each slide layer (`.deck__layer > .deck__zoom`), so they move with arrows, keys, drags and mid-flight reversals, and crossfade with it under reduced motion. Non-current layers are `inert` + `aria-hidden`.
6. **#68** Phones (< 560 px window): full-height sheet, no bezel, title row hidden. Sticky top bar (rendered by DetailDrawer via SlideDeck's `phoneHeader` prop): project name, compact Light/Dark switch, small open-app icon button (brand mark), X. Tabs are scrolling chips, slide fills the width (12 px gutter, 4:3), swipe, dots, pinch to zoom (own pinch, 1x to 3x, pan when zoomed, snaps back under 1.05x). Tapping a "?" opens a bottom sheet with an X. The text list under the slide is gone (slide lead stays as `sr-only`).

## Verified
- `npm run build` passes.
- Headless Chrome (SwiftShader) screenshots in `collab/tasks/T-029/`: GL Build process at 1280 and 1920 (edge to edge, arrows outside, no caption, no Full screen), mid-drag, tooltip, phone 390 sheet with chips/dots, tooltip bottom sheet, pinch zoom.
- Measured at 1280 x 800: screen 990 px wide, slide 956 px, 17 px each side (16 + 1 px border); tablet 768 px tall = viewport - 32.
- In-page checks (mouse at 1280, CDP touch at 390): during a drag the slide layer moved -143 px while the "?" offset to its layer stayed identical; tap on "?" opens; 30% drag changes slide (both directions); 10% drag springs back; ArrowRight and the outside arrows work; phone swipe, short swipe springs back, dot tap, pinch gives 3x around the fingers.
- No external URLs, no em dashes or middle dots in changed files.

## Caveats / follow-ups
- Terracotta grep still finds hits, all outside this task: `:root --accent` (T-028 sunflower accent), `--pin-accent`, carport chart, admin bar (`index.css`), and `src/scene/paperCraft.ts`. None in T-029 code.
- `AGENTS.md` section 3 still says "Full screen fills the tablet screen only": Coordinator to drop that line.
- Pinch and swipe were checked with synthetic CDP touch only; a quick real-phone check is worth it (iOS Safari especially).
- T-025 changes the `night` initial state line in `SlideDeck` (deck `defaultTheme`): on rebase keep T-025's line, nothing else overlaps.
