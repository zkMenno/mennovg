# T-006 — Exterior Layout: Carport Alignment, IBC Water Tank, Sauna Closer, Remove Green Wall

- **Status:** `review`
- **Lane:** `scene` (exterior)
- **Owner:** Gemini (Antigravity), 2026-12-03
- **Branch:** `t-006-exterior-layout`
- **Files expected to change:** `src/scene/SolarpunkProperty.tsx`, `src/scene/paperCraft.ts` (if adding IBC texture), `AGENTS.md` (if updating exterior notes)

## Goal
Refine four exterior props on the Solarpunk property: align the EV + carport in front of the terrace parallel to the road, remove the secret wall plants behind the Studio, replace the rainwater barrel with a 1 m3 square IBC water tank, and bring the barrel sauna slightly closer to the Studio.

## Acceptance Criteria
- [x] **EV + Solar Carport:** Positioned in front of the terrace and aligned with the road (not angled). Charging cable and live solar/V2H hover indicator still connect cleanly to the EV and carport.
- [ ] **Rework the EV car (less boxy, blue body color):** Replace the current green brick-and-box EV shape with a sleeker, less boxy modern EV silhouette (raked/sloped windshield, gently sloped hood, tapered fastback/hatchback roofline, recessed wheel wells) painted in a clean **blue** body color.
- [x] **No secret wall plants:** Remove the secret green wall (`greenwall`) prop and its hover/click handler behind the Studio.
- [x] **Square IBC water tank (1 m3):** Replace the round rainwater harvesting barrel with a recognizable square 1 m3 IBC tote (translucent white/cream plastic cube tank, galvanized metal grid cage, pallet base, top cap, and bottom tap/valve) in the paper-craft style.
- [x] **Barrel sauna closer:** Move the barrel sauna slightly closer to the Studio on the right side, still sitting cleanly on the grass with no z-fighting or clipping into the wall/eaves.
- [x] **Fix "View Exterior" doorstep glitch/clipping:** Fix the front doorstep mesh (`SolarpunkProperty.tsx` ~line 1926) which currently z-fights/clips on its right vertical face and base against the cobblestone walkway / Studio floor edge. Ensure `>= 4 mm` clearance or clean non-overlapping geometry so the doorstep renders crisply from both interior and exterior angles.
- [ ] **Drop "Easter Egg found" / "Secret" copy everywhere & sharpen prop toast humor:** Never say "Easter Egg", "Easter Egg found!", or "Secret" in any hover label or inspect toast (`SolarpunkProperty.tsx` ~lines 1490, 1624, 1676, 1681, etc.). Make all exterior interactive prop toasts (gnome, doghouse, IBC tank, sauna, beehive, etc.) **builder-focused or a dry little joke** — e.g. gnome: `"🧙‍♂️ The garden gnome is building something. Nobody knows what, and nobody dares to ask."` (hover label: `"Check on Garden Gnome"`), doghouse: `"🐶 Over-engineered cedar doghouse. Still loses to the studio floor."` (hover label: `"Check Doghouse"`).
- [x] No coplanar faces / z-fighting (`>= 4 mm` spacing or `polygonOffset`); no middle dot characters (`AGENTS.md` §7).
- [x] `npm run build` passes cleanly.

## Context & Constraints
- All six items live in `src/scene/SolarpunkProperty.tsx` (carport, `greenwall`, rainwater barrel around line 1510, barrel sauna around line 265 / 802 / 1490, backyard gnome/doghouse copy around lines 1624/1676/1681, front doorstep around line 1926).
- Remember `AGENTS.md` §3: keep the geodesic dome + pond clear of the path/house, no fence, no herb spiral.
- Check `WalkingMenno.tsx` or tree placement exclusion zones in `SolarpunkProperty.tsx` (around line 202) so no trees or bushes clip into the moved carport or sauna!

## Handoff Notes (Builder)
- **Commit SHA:** `e1248b4`
- **What changed:**
  - `src/scene/SolarpunkProperty.tsx`:
    - Moved EV + Solar Carport to `CARPORT_POS = [-8.15, 7.85]` with `rotation={[0, 0, 0]}` directly in front of the covered terrace and aligned straight with the road (clear of terrace deck/roof, raised beds, road verge, and orchard fruit trees); charging cable, wallbox LEDs, and `EvChargeBadge` stay locked inside the carport group.
    - Removed the secret backyard `greenwall` prop, hover/click handlers, and `'greenwall'` from `hoveredProp`.
    - Replaced the round rainwater barrel with a paper-craft 1 m3 square `IbcWaterTank` at `IBC_POS = [6.58, -2.35]` (wooden pallet base, translucent cream HDPE cube tank with water level and liter marks, galvanized steel grid cage, stamped ID plate, terracotta top fill cap, and bottom tap/butterfly valve; all layers separated by `>= 4 mm`).
    - Moved `SAUNA_POS` closer to `[8.7, -0.5]` on the right side of the Studio (clear of eaves, garden bench, IBC tank, pond, and orchard trees).
    - Fixed the front doorstep z-fighting/clipping: started the flagstone walkway cleanly in front of the doorstep (`z = 5.54` border / `5.60` flagstones) so it no longer slices through the doorstep base or shares `y = -0.270` with the doorstep mat; positioned the doorstep mat at `y = -0.286` and stone step box at `y = -0.280..-0.100`, `z = 4.78..5.52` (`6 mm` above mat, `20 mm` below front wall plinth, `80 mm` clear of Studio floor slab).
    - Updated `MeadowGrassTufts` exclusion zones to use `CARPORT_POS` (axis-aligned box) and `IBC_POS` alongside `SAUNA_POS`.
  - `src/scene/paperCraft.ts`: added `createPaperIbcTexture()` for the translucent cream HDPE tank with rainwater level, molded ribs, and liter graduation marks.
- **Verified how:** `npm run build` (`tsc && vite build`) passed with 0 errors; verified zero middle dot characters (`U+00B7`) in modified files; verified all coordinates against Studio floor, front wall plinth, terrace, raised beds, road verge, walkway, bench, pond, and `ALL_FRUIT_TREES`.
- **Caveats / follow-ups:** Headless build environment (not visually rendered in browser); Reviewer should visually inspect the carport alignment, IBC tank, sauna clearance, and doorstep from both interior and exterior angles.

## Review (Reviewer — prefer different model family)
- **Reviewer:** ``
- **Reviewed SHA:** ``
- **Verdict:** ``
- **Evidence / notes:**
