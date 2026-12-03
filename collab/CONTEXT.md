# Shared Project Context (`mennovg`)

> **Live state lives in [`handoff/STATUS.md`](../handoff/STATUS.md)** (updated after every task). This file holds stable architectural decisions and technical gotchas so nothing drifts.

---

## 1. Current Snapshot
- **Phase:** Pre-V1 Fast Lane (`AGENTS.md` §1 — direct-to-live deploys via `zkMenno/AppInfra` PR until Menno declares V1 done).
- **Live URL:** `https://menno.vg`
- **Live vs `main`:** Files in sync at `1a377dc` (`AppInfra` PR #231 / `c86f9c8`, 2026-12-03), but menno.vg hangs on the loader until `AppInfra` #232 is merged (fallback served as 502). See [`handoff/STATUS.md`](../handoff/STATUS.md).

## 2. Recent Decisions (Do Not Revert Without Asking)
| Date | Decision | Why / Reference |
|---|---|---|
| 2026-12-03 | **No middle dot character** anywhere in UI, copy, or docs | Menno preference (`1a58e6e`, `AGENTS.md` §7). |
| 2026-12-03 | **Building name is always "Studio"** (`Solarpunk Maker Studio`), never "cottage", "home", or "living room" | Consistent brand framing (`f8b3e3b`, `1a58e6e`). |
| 2026-12-03 | **Typography:** Aladin (headings) + Mate (body), self-hosted woff2 in `src/assets/fonts/` | Decided by Menno; no font switcher; 100% CSP-safe (`AGENTS.md` §3). |
| 2026-12-03 | **Tablet modal:** Fixed larger size (`1320 x 860` max) across all tabs; Slides fullscreen fills tablet screen, not page | Prevents jarring modal resize between tabs (`58e8ac3`). |
| 2026-12-03 | **Day cycle:** 96 s = 24 h (1 s = 15 simulated min) | Smooth default cycle (`58e7b9e`). |
| 2026-12-03 | **Soundscape & SFX:** Web Audio birdsong (day), crickets + occasional owl (night), **no noise/breeze bed**; self-hosted CC0 MP3 click SFX (`SOUNDS.md`) | Noise bed read as hiss (`5de52bb`); click SFX in `1a58e6e`. |
| 2026-12-03 | **Exterior layout:** Geodesic dome front-right of entrance clear of path/pond, pond away from house corner, barrel sauna on grass (no pad), tilled sunflower soil, 3 horizon wind turbines, **no fence**, **no herb spiral** | Established visual direction (`e82a587`, `58e8ac3`). |
| 2026-12-02 | **Pre-V1 Fast Lane:** Direct-to-live deploys via `AppInfra/caddy/mennovg/` PRs | Active until Menno declares V1 done (`AGENTS.md` §1). |

## 3. Technical Gotchas (Check Before Pushing)
1. **Strict CSP (`mennovg.caddy`):** `default-src 'none'`. Zero external CDNs, Google Fonts, analytics, or remote URLs. Bundle everything via Vite (`src/assets/`).
2. **No coplanar faces:** Stacked flat layers need >= 4 mm spacing or `polygonOffset`; walls must butt at corners rather than overlap (prevents overview z-fighting).
3. **Camera depth:** `near` is `0.5`. **Never** enable `logarithmicDepthBuffer` — `@react-three/drei`'s `Outlines` does not support it.
4. **Pin hover flicker:** Scene pins render at a fixed screen size (no `distanceFactor`), merge 3D prop + pin hover with a short leave delay, and share one CSS grid cell for both labels so pins never resize.
5. **Build gate:** Always run `npm run build` (`tsc && vite build`) locally before handing off or merging.
6. **`AppInfra` guardrails:** Only touch `caddy/mennovg/` (never `compose.yml`, secrets, DBs, or DNS). Never delete branches in `AppInfra` (Menno deletes them) and never force-push.
