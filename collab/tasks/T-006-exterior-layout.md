# T-006 — Exterior Layout: Carport Alignment, IBC Water Tank, Sauna Closer, Remove Green Wall

- **Status:** `next`
- **Lane:** `scene` (exterior)
- **Owner:** *(unclaimed)*
- **Branch:** `t-006-exterior-layout`
- **Files expected to change:** `src/scene/SolarpunkProperty.tsx`, `src/scene/paperCraft.ts` (if adding IBC texture), `AGENTS.md` (if updating exterior notes)

## Goal
Refine four exterior props on the Solarpunk property: align the EV + carport in front of the terrace parallel to the road, remove the secret wall plants behind the Studio, replace the rainwater barrel with a 1 m3 square IBC water tank, and bring the barrel sauna slightly closer to the Studio.

## Acceptance Criteria
- [ ] **EV + Solar Carport:** Positioned in front of the terrace and aligned with the road (not angled). Charging cable and live solar/V2H hover indicator still connect cleanly to the EV and carport.
- [ ] **Rework the EV car (less boxy, blue body color):** Replace the current green brick-and-box EV shape with a sleeker, less boxy modern EV silhouette (raked/sloped windshield, gently sloped hood, tapered fastback/hatchback roofline, recessed wheel wells) painted in a clean **blue** body color.
- [ ] **No secret wall plants:** Remove the secret green wall (`greenwall`) prop and its hover/click handler behind the Studio.
- [ ] **Square IBC water tank (1 m3):** Replace the round rainwater harvesting barrel with a recognizable square 1 m3 IBC tote (translucent white/cream plastic cube tank, galvanized metal grid cage, pallet base, top cap, and bottom tap/valve) in the paper-craft style.
- [ ] **Barrel sauna closer:** Move the barrel sauna slightly closer to the Studio on the right side, still sitting cleanly on the grass with no z-fighting or clipping into the wall/eaves.
- [ ] **Fix "View Exterior" doorstep glitch/clipping:** Fix the front doorstep mesh (`SolarpunkProperty.tsx` ~line 1926) which currently z-fights/clips on its right vertical face and base against the cobblestone walkway / Studio floor edge. Ensure `>= 4 mm` clearance or clean non-overlapping geometry so the doorstep renders crisply from both interior and exterior angles.
- [ ] **Drop "Easter Egg found" / "Secret" copy everywhere & sharpen prop toast humor:** Never say "Easter Egg", "Easter Egg found!", or "Secret" in any hover label or inspect toast (`SolarpunkProperty.tsx` ~lines 1490, 1624, 1676, 1681, etc.). Make all exterior interactive prop toasts (gnome, doghouse, IBC tank, sauna, beehive, etc.) **builder-focused or a dry little joke** — e.g. gnome: `"🧙‍♂️ The garden gnome is building something. Nobody knows what, and nobody dares to ask."` (hover label: `"Check on Garden Gnome"`), doghouse: `"🐶 Over-engineered cedar doghouse. Still loses to the studio floor."` (hover label: `"Check Doghouse"`).
- [ ] No coplanar faces / z-fighting (`>= 4 mm` spacing or `polygonOffset`); no middle dot characters (`AGENTS.md` §7).
- [ ] `npm run build` passes cleanly.

## Context & Constraints
- All six items live in `src/scene/SolarpunkProperty.tsx` (carport, `greenwall`, rainwater barrel around line 1510, barrel sauna around line 265 / 802 / 1490, backyard gnome/doghouse copy around lines 1624/1676/1681, front doorstep around line 1926).
- Remember `AGENTS.md` §3: keep the geodesic dome + pond clear of the path/house, no fence, no herb spiral.
- Check `WalkingMenno.tsx` or tree placement exclusion zones in `SolarpunkProperty.tsx` (around line 202) so no trees or bushes clip into the moved carport or sauna!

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
