# T-027 - Evals poster + Talk to Menno desk target

- **Status:** `in-review` (no separate review; Coordinator sanity look + merge)
- **Lane:** `scene` (cross-lane: 1 line in `src/data/stations.ts`, 1 CSS block in `src/index.css`)
- **Owner:** `Claude Opus 5.5 (Claude Code)`, 2026-12-04
- **Branch:** `t-027-poster-menno-desk`

## Goal
A relevant wall piece in the studio and a "Talk to Menno" target that behaves.

## Acceptance Criteria
- [x] Pegboard (shapes, hammer, ring) replaced by a paper-cutout bar chart poster: hand-lettered "This week's evals", 8 plain-type bars (OpenAI, Claude, Gemini, Ergo, DeepSeek, GLM, Mistral, Kimi), no numbers or scores, heights 0.72 to 0.80 of max, paper palette (no terracotta), soft paper shadow, layers 4 mm+ apart
- [x] Desk is the click/hover target; Menno (who walks to other stations) and the cabinet are outside the zone; the rim outlines only desk, monitor and chair
- [x] Pin lower (below the window line), clear of the dog and the GardenLayer pin; card 396 px wide so the description is 2 lines (264 px under 640 px viewports)
- [x] GardenLayer pin in the default view covers only bare wall: no nudge needed
- [x] `npm run build` passes; no external assets; no em dashes in strings

## Handoff Notes (Builder)
- **Commit SHA:** `ef185fc`
- **What ebfc927 already did:** pin moved in front of the desk with an upward stem. Still missing (done here): desk-only target, pin clear of the dog, wider card.
- **Files:** `src/scene/props/EvalsPoster.tsx` (new), `src/scene/Room.tsx`, `src/scene/StationMenno.tsx`, `src/scene/StationWrapper.tsx` (`scene-pin--wide` class for `me`), `src/data/stations.ts` (`me.labelPosition` only), `src/index.css` (`.scene-pin--wide` block only).
- **Verified how:** headless Chrome (SwiftShader) at 1440 x 900: default load, hover desk, hover cat. Screenshots in [`T-027/`](T-027/).
- **Caveats:** pointing at Menno while he stands at his desk still opens Talk to Menno (the desk box is behind him); away from the desk he is no longer a target. Not checked on a real GPU or at 390 px.
