# T-008 — Dog Sleep Animation, Sleep SFX Gating, and Remove Status Label

- **Status:** `next`
- **Lane:** `scene` (dog)
- **Owner:** *(unclaimed)*
- **Branch:** `t-008-dog-sleep-and-label`
- **Files expected to change:** `src/scene/Dog.tsx`, `src/scene/sceneBus.ts`, `src/App.tsx` (1-line check for actual sleeping state)

## Goal
Fix the dog's sleeping behavior so it only switches to the sleeping sprite and sleepy sound when it is actually still and lying down in its bed, and remove the dog status text (like "playing outside").

## Acceptance Criteria
- [ ] **Sleep sprite only when still and lying down:** The dog must never move/slide around while showing the curled-up sleeping sprite. When transitioning to night, it walks/trots to its indoor bed in the awake sprite, comes to a full stop, and only *then* switches to the sleeping pose + gentle breathing + `zZz`. When waking up, it switches back to the awake sprite *before* moving.
- [ ] **Sleep sound gated on actual sleep state:** Clicking or petting the dog plays `dog-sleepy` **only** when the dog is currently still and lying asleep; otherwise it plays `dog-bark` (check both `src/scene/Dog.tsx` click handler and `src/App.tsx` Spacebar/walk-to-dog handler via `sceneBus.ts`).
- [ ] **No dog status text:** Remove any status label/text describing what the dog is doing (e.g. "playing outside", "sleeping", etc.) from hover tooltips, pins, or inspect messages.
- [ ] No middle dot characters introduced (`AGENTS.md` §7).
- [ ] `npm run build` passes cleanly.

## Context & Constraints
- Currently `src/scene/Dog.tsx` (~line 109, 203, 253) and `src/App.tsx` (~line 203) gate sleep/sound loosely on `isNight(timeState.hours)`, which caused the sleeping sprite to move while walking back indoors.
- Coordinate with `T-005` if both touch `src/App.tsx` (keep `T-008`'s change in `App.tsx` to the single `soundEffects.play(...)` line).

## Handoff Notes (Builder)
- **Commit SHA:** ``
- **What changed:**
- **Verified how:**
- **Caveats / follow-ups:**

## Review (Reviewer — prefer different model family)
- **Reviewer:** ``
- **Reviewed SHA:** ``
- **Verdict:** ``
- **Evidence / notes:**
