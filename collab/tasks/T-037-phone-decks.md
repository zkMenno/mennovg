# T-037 Phone decks in code (feedback #95, #96)

- **Lane:** `ui` + `content` (new files only) | **Builder:** Claude Opus 5.5 (claude.ai), 2026-12-04 | **Branch:** `t-037-phone-decks` from `main` @ `593e738`
- **Screenshots + checks:** [`T-037/`](T-037/) (`checks.json` = computed checks per slide, theme and width)

## What it does
On phones (`max-width: 640px`, or `pointer: coarse` + portrait) `SlideDeck` renders `PhoneDeck` instead of the image deck:
full-screen sheet (portal to `<body>`, z 60) with a top bar (mark, deck name, light/dark switch, close X, 44 px), sticky
scrolling tabs, one vertical scroll per slide, 1:1 swipe (20% or flick, rubber band at the ends, catches a running
transition), and a sticky CTA bar ("Open <deck> ↗", 52 px, white on the deck colour; DT also "Open source code ↗").
Tooltips are inline text or a native `<details>` "More". No "?" badges. Design slides reuse the existing 16:9 exports as
CSS crops (tap = full-screen view, Esc closes the image first). Per-deck default theme kept (DT dark, GL light).

## Files
- NEW `src/data/phoneDecks.ts`, `src/components/PhoneDeck.tsx`, `src/styles/phone-deck.css`
- NEW fonts `src/assets/fonts/fraunces-800-latin.woff2` (16 KB, subset from `zkMenno/GardenLayer` print fonts, OFL file already in the repo) and `alegreya-sc-700-latin.woff2` (31 KB, from `zkMenno/DungeonTracker/web/fonts`). Only fetched when a phone deck renders that deck.
- `src/components/SlideDeck.tsx`: imports + the phone branch in `SlideDeck()` only.

## Checks (all 56 slide states pass: 14 slides x light/dark x 390x844 and 360x780)
No horizontal scroll; every visible tap target >= 44 px; body text >= 16 px computed; headings 22-28 px; CTA fully on
screen on every slide. Swipe left/right and tabs both change slides (touch via CDP); mid-drag offset is exactly the
finger travel. Esc closes the deck; X closes the deck. Desktop 1280 still shows the image deck. `npm run build` passes.
Grep `phoneDecks.ts` for `28 Oct`, `8 weeks`, `at most three`, em dash, middle dot: none.

## Caveats
1. **EV has 4 slides** (no Timeline in decks.ts), so 14 phone slides, not 15.
2. **DT public-beta date:** the brief retires "28 Oct" but gives no new date, so the dated "Public beta" timeline entry is gone and "Public beta" sits in the Now entry and the Live card. Menno: give the date if you want the entry back.
3. **Close wiring:** PhoneDeck can't get `onClose` without touching DetailDrawer, so its X clicks the tablet's own `.drawer__close` and it follows `.tablet-backdrop--closing` for the exit fade. Cleaner later: pass `onClose` through SlideDeck.
4. **Fonts:** the shipped Fraunces/Bitter/Alegreya SC files are button-label subsets (27 glyphs). Headings use the two full files above; EV headings fall back to Rockwell/Roboto Slab/Georgia (no full Bitter available) and EV/GL body text uses the system sans (the decks use Figtree/Atkinson). The deck name and CTA use the shipped subsets.
5. **EV CTA** opens the station's primary link, which is still the GitHub repo (same as desktop). Swap in `stations.ts` if the staging URL should be public.
6. Not checked on a real phone; headless Chrome with touch emulation only. No focus trap inside the sheet (aria-modal only).
