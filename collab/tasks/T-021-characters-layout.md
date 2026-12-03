# T-021 — Cleaner character faces + better-balanced studio

- **Status:** `in-review`
- **Lane:** `scene`
- **Owner:** `Claude Opus 5.5 (Claude Code)` — `2026-12-03`
- **Branch:** `t-021-characters-layout`
- **Files changed:** `src/scene/props/paperSprites.ts`, `src/scene/props/Character.tsx`, `src/scene/props/Plant.tsx`, `src/scene/paperCraft.ts`, `src/scene/WalkingMenno.tsx`, `src/scene/StationDnD.tsx`, `src/scene/Atmosphere.tsx`, `src/scene/LivingRoomScene.tsx`, `src/scene/Room.tsx`

## Goal
Cleaner faces (no stubble dots on Menno or the DM, new blonde player look) and a better-balanced Studio (cat under the printer, robot and plant grouped in the back-left corner of the load view). No string literals touched (T-020 owns copy in the same files).

## Acceptance Criteria
- [x] Menno: stubble dots gone; one flat low-opacity jaw shadow + clean mustache in his hair colour; glasses, hair, outline unchanged
- [x] DM: stubble dots gone; one solid hair-colour beard + mustache; reads clearly different from Menno
- [x] Green-shirt player: warm blonde `#e2b85c` (darker shade for strands), messy swept-up fringe with an off-centre part; face and shirt unchanged
- [x] Cat on a floor cushion under the 3D printer; click target + "Purr~ ♡" bubble kept, bubble clear of the printer; out of the "Talk to Menno" hit zone
- [x] Robot in the back-left corner of the load view, plant beside it; plant taller (same pot, same leaf size, longer stem + 2 leaf tiers, no scaling)
- [x] GardenLayer pin (default view) checked after the move
- [x] `npm run build` passes; no coplanar faces added; CSP untouched

## Handoff Notes (Builder)
- **Commit SHA:** `5d673bd`
- **What changed:**
  - `beardStyle` on `PaperCharacterLook` / `Character`: `stubble` (default, unchanged for the blue-shirt player), `shadow` (Menno), `full` (DM, drawn in his hair colour). New `swept-fringe` hairstyle.
  - Cat now sits on a sage felt cushion at `[4.82, 0, -2.6]` (screen-below the printer stand); the cushion is sunk 1 cm into the floor so nothing is coplanar. Bubble offset to the right of the cat.
  - Robot `[-4.95, 0, 3.2]`, turned to the load camera. Statement fiddle-leaf moved into the corner `[-5.12, 0, 4.05]` with `tall` (new `fiddle-tall` texture: 112 px more card at the same metres-per-pixel, 4 extra leaves in 2 tiers below the original six). Accent plant stays in the group at `[-4.4, 0, 4.18]`.
  - `WalkingMenno.tsx`: walk blockers and the Space-interact point for the cat follow the moves (numbers only).
- **Verified how:** `npm run build`; headless SwiftShader screenshots at 1440x860 (load view before/after, zoomed close-ups, hover robot, hover cat, cat click with bubble) in [`T-021/`](T-021/).
- **Caveats / follow-ups:**
  - "Back-left corner as seen from the load camera" read as the left end of the left wall (front-left in world space). The old spot was the far corner, hidden behind the GardenLayer pin.
  - The fiddle-leaf plant was never interactive, so it has no hover or click; adding one needs a new hover label (copy, T-020).
  - Copy for T-020: both cat toasts still say "felt cabinet pad" (`Atmosphere.tsx`, `WalkingMenno.tsx`).

## Review (Reviewer — prefer different model family)
- **Reviewer:** ``
- **Reviewed SHA:** ``
- **Verdict:** ``
- **Evidence / notes:**
