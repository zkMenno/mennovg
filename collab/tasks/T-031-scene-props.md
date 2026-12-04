# T-031 - Scene props: dashboard X, carport opens dashboard, car + cat lines, instant dog toast

- **Status:** `in-review` (ready to merge, no separate review)
- **Lane:** `scene` (+ the "EV Carport Live Battery" section of `src/index.css`, + new `src/data/propLines.ts`)
- **Owner:** Claude Opus 5.5 (Claude Code), 2026-12-04
- **Branch:** `t-031-scene-props`
- **Feedback:** #54, #56, #57, #59 (sauna line), #60, #61

## Base
T-026 and T-027 were pushed but not yet merged when this started. The branch is `main` + local `--no-ff` merges of `t-026-toast-icons` and `t-027-poster-menno-desk` (docs-only conflicts, both sides kept), then the T-031 commit. Merge T-026 and T-027 first; T-031 then merges on top. T-028's `CloseButton` did not exist yet, so the dashboard X matches its spec inline.

## Changes
1. **#54 Dashboard close.** `EvChargeBadge` gets an X (`.ev-badge__close`: 28 px visible circle, 40 px hit area, `aria-label` only). Esc closes it (capture-phase listener with `stopImmediatePropagation`, only while open, so App's Esc does not also fire). The 8 s auto-close is gone (toasts don't auto-close either). One popup at a time: opening the dashboard presses the open toast's own X (exit animation plays); a toast that appears while the dashboard is up closes it (MutationObserver on `.action-toast`, only while open). Done without touching `App.tsx`.
2. **#56 Carport.** Roof, solar panels and the 4 posts share the charger's handlers: empty hover verb, charger glow, click opens the dashboard.
3. **#57 Car.** Car toast rotates the 4 briefed lines in order (no emoji: T-026's `car` SceneIcon). The car no longer opens the dashboard (one popup at a time, and the acceptance check "dashboard, then a prop: only the toast").
4. **#61 Cat.** `src/data/propLines.ts` holds car + cat lists and one shared cursor (`nextPropLine`). `Atmosphere.tsx` (click) and `WalkingMenno.tsx` (E key) both read it; the E-key resolver only advances the cat rotation when the cat is the chosen target.
5. **#60 Dog.** Click: bark + toast in the click handler, wherever the dog is. Menno still walks over; on arrival only the heart/wiggle plays (`petDogCallback` set once on mount, no toast, no sound). A click while Menno is walking or petting refreshes the toast (next line) and does not bump `petDogNonce`. Keyboard E (App bumps the nonce) still gets an immediate toast via a nonce watcher in `Dog.tsx`. Sleep logic untouched.
6. **#59 Sauna.** New line.

## Verification
- `npm run build` passes.
- Headless Chrome (SwiftShader, 1440x900) with a temporary uncommitted debug hook for screen projection:
  - Carport roof click opens the dashboard; X (40x40 box) closes it; reopen + Esc closes it and the view stays on the exterior.
  - Dashboard open, then car click: dashboard gone, car toast shown. Toast open, then roof click: dashboard shown, toast gone.
  - Car x5 and cat x5: lines rotate in order, no immediate repeats.
  - Dog outside: browser delivered the click, bark 3 ms later, toast 8 ms later (the click itself waited ~950 ms on a SwiftShader frame; on a real GPU that is one frame). Second click while walking: toast refreshed, nonce unchanged. Arrival: no second toast or sound, Menno pets the dog.
- Grep: the diff adds no terracotta hex, em dash or middle dot. Note: `grep -riE "b85f41|9f4f34|e8946e|f2a480|c86437" src` still hits pre-existing `index.css` accent vars (T-028's sunflower accent removes those) and the roof palette in `paperCraft.ts` (out of scope).
- Screenshots: [`T-031/`](T-031/).
