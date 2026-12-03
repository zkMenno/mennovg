# T-008 — Dog Sleep Animation, Sleep SFX Gating, and Remove Status Label

- **Status:** `in-review`
- **Lane:** `scene` (dog)
- **Owner:** `Gemini (Antigravity), 2026-12-03`
- **Branch:** `t-008-dog-sleep-and-label`
- **Files expected to change:** `src/scene/Dog.tsx`, `src/scene/sceneBus.ts`, `src/App.tsx` (1-line check for actual sleeping state)

## Goal
Fix the dog's sleeping behavior so it only switches to the sleeping sprite and sleepy sound when it is actually still and lying down in its bed, and remove the dog status text (like "playing outside").

## Acceptance Criteria
- [x] **Sleep sprite only when still and lying down:** The dog must never move/slide around while showing the curled-up sleeping sprite. When transitioning to night, it walks/trots to its indoor bed in the awake sprite, comes to a full stop, and only *then* switches to the sleeping pose + gentle breathing + `zZz`. When waking up, it switches back to the awake sprite *before* moving.
- [x] **Sleep sound gated on actual sleep state:** Clicking or petting the dog plays `dog-sleepy` **only** when the dog is currently still and lying asleep; otherwise it plays `dog-bark` (check both `src/scene/Dog.tsx` click handler and `src/App.tsx` Spacebar/walk-to-dog handler via `sceneBus.ts`).
- [x] **No dog status text:** Remove any status label/text describing what the dog is doing (e.g. "playing outside", "sleeping", etc.) from hover tooltips, pins, or inspect messages.
- [x] No middle dot characters introduced (`AGENTS.md` §7).
- [x] `npm run build` passes cleanly.

## Context & Constraints
- Currently `src/scene/Dog.tsx` (~line 109, 203, 253) and `src/App.tsx` (~line 203) gate sleep/sound loosely on `isNight(timeState.hours)`, which caused the sleeping sprite to move while walking back indoors.
- Coordinate with `T-005` if both touch `src/App.tsx` (keep `T-008`'s change in `App.tsx` to the single `soundEffects.play(...)` line).

## Handoff Notes (Builder)
- **Commit SHA:** `257be96`
- **What changed:**
  - `src/scene/sceneBus.ts`: added `dogSleeping: boolean` (default `false`), synced by `Dog.tsx`.
  - `src/scene/Dog.tsx`: gated sleeping pose, gentle breathing, `z Z` bubble, and `sceneBus.dogSleeping` on `evening && !shouldBeOut && atIndoorBed && stillAtBedSec >= 0.2` (with `distToBed < 0.08 && path.current.length === 0 && !moving`). On wake-up, switches material map back to `awakeTex` in place before stepping along any path. Gated click SFX and `petDogCallback` response list on `sceneBus.dogSleeping`. Simplified hover label to always `'Pet the Dog'` (removed `'Pet Sleeping Dog'` and `'Pet Dog (Playing Outside)'`).
  - `src/App.tsx`: 1-line change on line 204 to check `sceneBus.dogSleeping` instead of `isNight(timeState.hours)` when petting the dog via Spacebar/E.
- **Verified how:** `npm run build` (`tsc && vite build`) passed cleanly; checked diff for middle dot characters (none). Headless environment, so visual 3D verification should be checked by Reviewer.
- **Caveats / follow-ups:** Did not touch `collab/BOARD.md` or `handoff/STATUS.md` to avoid conflicts with parallel Builders (`T-005`..`T-012`); Coordinator can update board/status on merge.

## Review (Reviewer — prefer different model family)
- **Reviewer:** ``
- **Reviewed SHA:** ``
- **Verdict:** ``
- **Evidence / notes:**
