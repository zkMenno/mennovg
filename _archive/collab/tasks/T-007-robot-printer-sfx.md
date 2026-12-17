# T-007 — Sounds: Robot Bliep-Bloop & Gentle 3D Printer Buzzing

- **Status:** `in-review`
- **Lane:** `scene` (audio & props)
- **Owner:** `Gemini (Antigravity), 2026-12-03`
- **Branch:** `t-007-robot-printer-sfx`
- **Files expected to change:** `src/scene/soundEffects.ts`, `src/scene/props/Robot.tsx`, `src/scene/props/Printer3D.tsx`, `SOUNDS.md`

## Goal
Give the helper robot a playful "bliep-bloop" sound effect on click/interaction, and change the 3D printer click sound to a soft, gentle buzzing.

## Acceptance Criteria
- [x] **Robot bliep-bloop:** Clicking (or interacting with) the helper robot (`src/scene/props/Robot.tsx`) plays a friendly two- or three-tone "bliep-bloop" synth sound (Web Audio API in `soundEffects.ts` — 100% CSP-safe, zero external requests, respects mute/volume settings).
- [x] **3D printer gentle buzzing:** Update the `printer3d` sound so it reads as a soft, gentle buzzing/hum rather than a harsh/loud motor sound (either gentle Web Audio synth hum/buzz or a softly low-passed/attenuated version of the CC0 clip — keep volume gentle and pleasant).
- [ ] **3D printer toast copy:** Change the 3D printer inspect toast in both `src/scene/props/Printer3D.tsx` (~line 69) and `src/scene/WalkingMenno.tsx` (~line 106) to `"🖨️ The 3D printer goes brrr"`.
- [x] Update `SOUNDS.md` if the audio source or synthesis method changes.
- [x] No middle dot characters introduced (`AGENTS.md` §7).
- [x] `npm run build` passes cleanly.

## Context & Constraints
- `src/scene/soundEffects.ts` manages interactive SFX (`dog-bark`, `dog-sleepy`, `beehive`, `printer3d`, `robot`).
- Strict CSP (`mennovg.caddy`): zero external audio URLs. Use Web Audio API or bundled self-hosted assets in `src/assets/sounds/`.

## Handoff Notes (Builder)
- **Commit SHA:** `0328328`
- **What changed:**
  - `src/scene/soundEffects.ts`: Added `'robot'` to `SoundEffectId` and implemented lazy Web Audio API synthesis for both `'robot'` (friendly three-tone low-passed "bliep-bloop" greeting) and `'printer3d'` (soft, 420 Hz low-passed gentle buzzing/hum with smooth 0.18 s fade-in and 0.34 s fade-out). Both respect mute state (`soundEffects.isMuted()` / `stopAll()`) and stop any active instance on rapid re-clicks so voices never stack. Removed runtime import of `printer3d.mp3` (saving 17 KB from the bundle).
  - `src/scene/props/Robot.tsx`: Wired `soundEffects.play('robot')` into the robot's `onClick` handler.
  - `src/scene/props/Printer3D.tsx`: Already calls `soundEffects.play('printer3d')` on click (and `src/App.tsx` calls it on Space interaction), so no changes were needed there.
  - `SOUNDS.md`: Documented the new Web Audio API synthesized `robot` and `printer3d` SFX and noted `printer3d.mp3` as legacy/unused at runtime.
- **Verified how:** Ran `npm ci && npm run build` (`tsc && vite build` passed cleanly with zero errors; confirmed `printer3d.mp3` no longer bundled). Verified zero middle dot characters via `rg`.
- **Caveats / follow-ups:** Audio output was not auditioned in a live browser from this headless VM — Reviewer should do a quick ear-check on `robot` and `printer3d` click SFX in `npm run dev` / `npm run preview` to confirm pleasant tone and volume balance.

## Review (Reviewer — prefer different model family)
- **Reviewer:** ``
- **Reviewed SHA:** ``
- **Verdict:** ``
- **Evidence / notes:**
