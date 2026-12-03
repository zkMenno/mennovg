# Shared Project Context (`mennovg`)

Living snapshot so any agent or model can orient in 60 seconds without reading git history. Coordinator keeps this file current.

---

## 1. Current State
- **Phase:** Pre-V1 Fast Lane (`AGENTS.md` §1 — may deploy directly to live `https://menno.vg` via `zkMenno/AppInfra` PR until Menno declares V1 done).
- **Live URL:** `https://menno.vg`
- **Repo `main` HEAD (as of 2026-12-03):** `e82a587` (*Scene: dome + pond front right, barrel sauna, helper robot, robot mower*)
- **Live `AppInfra` deploy (as of 2026-12-03):** `58e7b9e` (*96 s day cycle*, `AppInfra` PR #219). Three commits on `main` are queued for deploy (`T-001`):
  - `5e340b0` — interactive project slide decks + About Me "Get in touch" button
  - `5de52bb` — soundscape: drop noise breeze, add night owl
  - `e82a587` — dome + pond front right, barrel sauna, helper robot, robot mower

## 2. Active Focus
- Multi-agent / multi-model collaboration workflow established (`collab/`).
- Ready for Menno's next wave of Pre-V1 polish tasks.

## 3. Recent Decisions (Do Not Revert Without Asking)
| Date | Decision | Why / Reference |
|---|---|---|
| 2026-12-03 | **Typography:** Aladin (headings) + Mate (body), self-hosted woff2 in `src/assets/fonts/` | Decided by Menno; no font switcher; 100% CSP-safe (`AGENTS.md` §3). |
| 2026-12-03 | **Day cycle:** 96 s = 24 h (1 s = 15 simulated min) | Smooth default cycle (`58e7b9e`). |
| 2026-12-03 | **Soundscape:** Web Audio birdsong (day), crickets + occasional owl (night); **no noise/breeze bed** | Noise bed read as hiss (`5de52bb`). |
| 2026-12-03 | **Exterior layout:** Geodesic dome front-right of entrance with pond behind it, barrel sauna right of studio, helper robot back-left behind island, robot mower on back lawn, **no fence**, **no herb spiral** | Established visual direction (`e82a587`, `AGENTS.md` §3). |
| 2026-12-03 | **Slides tab:** Figma-exported SVGs (`16:9` & `4:3`, Day & Night) minified with `svgo`, WebP screenshots, focusable tooltip hotspots | Keeps bundle small and CSP-safe (`5e340b0`). |
| 2026-12-02 | **Pre-V1 Fast Lane:** Direct-to-live deploys via `AppInfra/caddy/mennovg/` PRs | Active until Menno declares V1 done (`AGENTS.md` §1). |

## 4. Technical Gotchas (Check Before Pushing)
1. **Strict CSP (`mennovg.caddy`):** `default-src 'none'`. Zero external CDNs, Google Fonts, analytics, or remote URLs. Bundle everything via Vite (`src/assets/`).
2. **No coplanar faces:** Stacked flat layers need ≥ 4 mm spacing or `polygonOffset`; walls must butt at corners rather than overlap (prevents overview z-fighting).
3. **Camera depth:** `near` is `0.5`. **Never** enable `logarithmicDepthBuffer` — `@react-three/drei`'s `Outlines` does not support it.
4. **Pin hover flicker:** Scene pins render at a fixed screen size (no `distanceFactor`), merge 3D prop + pin hover with a short leave delay, and share one CSS grid cell for both labels so pins never resize.
5. **Build gate:** Always run `npm run build` (`tsc && vite build`) locally before handing off or merging.
6. **`AppInfra` guardrails:** Only touch `caddy/mennovg/` (never `compose.yml`, secrets, DBs, or DNS). Never delete branches in `AppInfra` (Menno deletes them) and never force-push.
