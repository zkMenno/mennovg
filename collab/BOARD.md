# Task Board (`mennovg`)

Single source of truth for active and queued work. See [`collab/WORKFLOW.md`](WORKFLOW.md) for how to claim, hand off, and review tasks.

- **Small tweaks** (1 file, copy/link fix): keep inline here.
- **Larger tasks** (3D scene, UI, multi-file): link to `collab/tasks/T-NNN-slug.md` (copy [`TEMPLATE.md`](tasks/TEMPLATE.md)).

---

## Now (In Progress)
| ID | Task | Lane | Owner (Model / Host) | Branch | Brief |
|---|---|---|---|---|---|
| — | *(none)* | — | — | — | — |

## In Review
| ID | Task | Lane | Builder | Reviewer | Branch / PR |
|---|---|---|---|---|---|
| T-020 | Copy pass: locked pin/toast lines, no em dashes in visible strings | `content` | Claude Opus 5.5 (Claude Code) | Gemini | `t-020-copy-pass` @ `88daa0c` |
| T-021 | Cleaner character faces (Menno, DM, blonde player), cat under printer, robot + tall plant corner | `scene` | Claude Opus 5.5 (Claude Code), 2026-12-03 | Gemini | `t-021-characters-layout` @ `b241e98` ([brief](tasks/T-021-characters-layout.md)) |
| T-022 | Prop toasts close via X / Esc only, one at a time, slide + fade, icon slot; R in shortcuts; new loading screen mark | `ui` | Claude Opus 5.5 (Claude Code) | Gemini | `t-022-toast-close`, [`brief`](tasks/T-022-toast-close.md) |
| T-019 | Paper-cutout `SceneIcon` set for 14 talking props + dev-only `?icons` preview | `ui` | Claude Opus 5.5 (Claude Code) | Gemini (preferred) | `t-019-scene-icons` / [`brief`](tasks/T-019-scene-icons.md) |

## Next (Ready to Claim)
| ID | Task | Lane | Priority | Notes / Brief |
|---|---|---|---|---|
| T-011 | Profile and optimize 3D scene for buttery-smooth 60 fps on desktop (draw calls, `Outlines`, shadows, `dpr`, `useFrame`) | `scene` (perf) | High (Next wave) | [`T-011-performance-smoothness.md`](tasks/T-011-performance-smoothness.md) |
| T-002 | Align legacy "timber cottage" / "Living Room" wording in `AGENTS.md` and `README.md` to "Studio" | `collab` | Low | Flagged in `handoff/STATUS.md`. |
| T-003 | Deduplicate `collab/CONTEXT.md` vs `handoff/STATUS.md` so live state lives in one place | `collab` | Low | Keep `handoff/STATUS.md` as sole live snapshot (awaiting Menno's OK). |

## Blocked / Waiting on Menno
| ID | Task | Blocker |
|---|---|---|
| T-015 (`AppInfra` PR) | Activate live `/admin` container on Hetzner VPS | App code + server + Dockerfile shipped to `mennovg` `main`; waiting on Menno to review/merge `AppInfra` PR and add `MENNOVG_ADMIN_TOTP_SECRET` + `MENNOVG_ADMIN_SESSION_SECRET` to server `.env`. |

## Done (Today, 2026-12-03 — All Live on `menno.vg`)
| ID | Task | Lane | Completed | Commit / Deploy |
|---|---|---|---|---|
| T-019 | Menno feedback #1-#9: charger chart, doghouse/3 IBC tanks, warm daylight, roof solar, hover rim, Talk to Menno pin, HUD menu + sound modes, bezel title, one day cycle then Auto | `scene` / `ui` | 2026-12-03 | `main` (not deployed, review by Gemini welcome) |
| T-016 | Tablet shell polish (side arrows, title row, frame, blue accent, branded open-app buttons, Light/Dark switch, slide + open/close animation, hotspot "?" badges) | `ui` | 2026-12-03 | merged to `main` (not deployed) |
| T-017 | Studio load view (DM faces camera, DT logo, map tablet), TV day counter, reset camera button + R | `scene` | 2026-12-03 | merged to `main` (not deployed) |
| T-018 | Line-of-sight hover, one label at a time, dog path, clickable mower + car, charger dashboard | `scene` | 2026-12-03 | merged to `main` (not deployed) |
| T-015 (app + server) | Self-hosted `/admin` (6-digit TOTP login, in-place text edit buttons, favicon & OG image resizer, SEO/llms.txt server) | `admin` | 2026-12-03 | `mennovg` `main` (E2E verified; `AppInfra` PR ready for Menno) |
| T-006b + T-014 | Sleeker blue fastback EV car (replaces boxy GLB, saves 228 KB) + bot/AI-agent indexing (`/llms.txt`, `robots.txt`, `sitemap.xml`, JSON-LD, OG/Twitter tags, semantic HTML fallback) | `scene` / `content` | 2026-12-03 | `e7dbb60` / `AppInfra` PR #228 (`6d08679`) |
| T-012 | Add expressive emojis and warm builder vibe throughout the About Me info pane (`src/data/stations.ts`) | `content` | 2026-12-03 | `1e527ae` / `AppInfra` PR #227 |
| T-005, T-010, T-006 (layout + toasts), T-007, T-008, T-009 | Gemini builder lanes reviewed (build + headless screenshots) and merged by Claude, plus dry-humor prop toasts (3D printer, gnome, doghouse; zero Easter Egg/Secret copy) | `ui` / `scene` | 2026-12-03 | `1295a76` / `AppInfra` PR #226 |
| — | Project popups = 4 interactive slides (DT, GL, new EV deck), black tablet, live-app button, About Me socials + resume + paper icons, pin labels with descriptions, seated NPC back sides, tablet waits for camera glide, clock always forward, top-left badge removed | `ui` / `scene` / `content` | 2026-12-03 | `6cd4398`, `0c262d1` / `AppInfra` PR #226 |
| T-004 | Capture Menno's new feedback batch and split into parallel lane briefs (`T-005`..`T-009`) | `collab` | 2026-12-03 | — |
| — | Click SFX (dog day/night, beehive, 3D printer), Studio rename, remove middots, resolve `Printer3D` merge | `scene` / `ui` / `content` | 2026-12-03 | `1a58e6e`, `89b0946`, `95071d7` / `AppInfra` #224 (`401e24a`) |
| — | Scene tweaks (sauna on grass, pond/dome spacing, sunflower soil texture, 3 horizon wind turbines), new GardenLayer screenshots, bigger tablet (`1320 x 860`) + in-tablet fullscreen | `scene` / `ui` / `content` | 2026-12-03 | `58e8ac3` / `AppInfra` `5fb0cb4` |
| — | Analog wall clock, AI coding progress TV behind desk, walk Menno to 3D printer on click | `scene` | 2026-12-03 | `462fd17` / `AppInfra` #220 (`356425d`) |
| — | Add lightweight `handoff/` shared-memory layer (`STATUS.md`, `LOG.md`, `PROMPTS.md`) | `collab` | 2026-12-03 | `5930c20` |
| T-000 | Add lightweight multi-agent & multi-model workflow (`collab/`) | `collab` | 2026-12-03 | `fb72891` |
| T-001 | Deploy slide decks, night owl soundscape, dome/pond/sauna/robots to live `menno.vg` | `collab` | 2026-12-03 | `5e340b0`, `5de52bb`, `e82a587` / `AppInfra` `d63e271` |
