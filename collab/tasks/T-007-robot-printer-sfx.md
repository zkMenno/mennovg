# T-007 — Sounds: Robot Bliep-Bloop & Gentle 3D Printer Buzzing

- **Status:** `next`
- **Lane:** `scene` (audio & props)
- **Owner:** *(unclaimed)*
- **Branch:** `t-007-robot-printer-sfx`
- **Files expected to change:** `src/scene/soundEffects.ts`, `src/scene/props/Robot.tsx`, `src/scene/props/Printer3D.tsx`, `SOUNDS.md`

## Goal
Give the helper robot a playful "bliep-bloop" sound effect on click/interaction, and change the 3D printer click sound to a soft, gentle buzzing.

## Acceptance Criteria
- [ ] **Robot bliep-bloop:** Clicking (or interacting with) the helper robot (`src/scene/props/Robot.tsx`) plays a friendly two- or three-tone "bliep-bloop" synth sound (Web Audio API in `soundEffects.ts` — 100% CSP-safe, zero external requests, respects mute/volume settings).
- [ ] **3D printer gentle buzzing:** Update the `printer3d` sound so it reads as a soft, gentle buzzing/hum rather than a harsh/loud motor sound (either gentle Web Audio synth hum/buzz or a softly low-passed/attenuated version of the CC0 clip — keep volume gentle and pleasant).
- [ ] **3D printer toast copy:** Change the 3D printer inspect toast in both `src/scene/props/Printer3D.tsx` (~line 69) and `src/scene/WalkingMenno.tsx` (~line 106) to `"🖨️ The 3D printer goes brrr"`.
- [ ] Update `SOUNDS.md` if the audio source or synthesis method changes.
- [ ] No middle dot characters introduced (`AGENTS.md` §7).
- [ ] `npm run build` passes cleanly.

## Context & Constraints
- `src/scene/soundEffects.ts` manages interactive SFX (`dog-bark`, `dog-sleepy`, `beehive`, `printer3d`).
- Strict CSP (`mennovg.caddy`): zero external audio URLs. Use Web Audio API or bundled self-hosted assets in `src/assets/sounds/`.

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
