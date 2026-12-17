# T-023 (branch t-019-scene-icons, renumbered from T-019): Scene icons for talking props

- **Status:** `in-review`
- **Lane:** `ui` (new files only, plus a flagged 1-block edit in `src/main.tsx`)
- **Owner:** `Claude Opus 5.5 (Claude Code)`, `2026-12-03`
- **Branch:** `t-019-scene-icons`
- **Files changed:** `src/components/SceneIcon.tsx` (new), `src/components/SceneIconPreview.tsx` (new), `src/main.tsx`

## Goal
A paper-cutout icon for every talking prop, matching `PaperIcon`, ready to replace the typed emoji at the start of scene toasts. Drawing only; toast wiring is a follow-up.

## Acceptance Criteria
- [x] `SceneIcon({ name, size })` + `SceneIconName` (+ `SCENE_ICON_NAMES`) exported
- [x] 14 icons: dog, doghouse, cat, gnome, robot-mower, car, solar-charger, humanoid-robot, tv, printer-3d, d20, beehive, greenhouse, sauna (viewBox 32, max ~6 layers)
- [x] Dev-only `/?icons` sheet: 20, 28, 48 px on light (`#fffaf0`) and dark (`#3f5a45`) toast backgrounds, names under each, 3 PaperIcons alongside
- [x] `npm run build` passes; preview chunk absent from `dist`
- [ ] Reviewer names all 14 at 20 px blind (pending)

## Handoff Notes (Builder)
- **What changed:** Palette `P` copied from `PaperIcon.tsx` (not exported there; `PaperIcon.tsx` untouched), plus two scene-only accents for the EV (`#2f6ea8` body, `#263849` glass, same as the 3D fastback). Edge stroke and drop shadow scaled from the 48 grid to the 32 grid so both sets render identically at equal size. Shadow filter uses `filterUnits="userSpaceOnUse"` because bare line layers (antennas, stripes) have a zero-width bounding box and vanish with the default objectBoundingBox filter region.
- **Lane flag:** the `?icons` mount needed one hook outside `src/components/**`. `src/main.tsx` was not on the do-not-touch list, so the edit lives there: a lazy import gated on `import.meta.env.DEV && ?icons`. Production drops it (verified: no preview code in `dist`). The preview also removes the HTML boot splash, which `App` normally clears.
- **Verified how:** `npm run build`; headless Chromium on `npm run dev` at `/?icons`: 84 SceneIcons + 18 PaperIcons rendered, zero console errors. Screenshot: [`T-023/icons-preview.png`](T-023/icons-preview.png). Redrew sauna, robot-mower and printer-3d after a 3x zoom check at 20 px (they read as robot, car and picture frame on the first pass).
- **Caveats / follow-ups:** Weakest at 20 px are robot-mower (still close to a small car, saved by grass tufts and sensor mast) and greenhouse (dome struts merge at 20 px; the silhouette carries it). Wiring into toasts is a separate task (touches `src/scene/**` or `App.tsx`).

## Review (Reviewer, prefer different model family)
- **Reviewer:**
- **Reviewed SHA:**
- **Verdict:**
