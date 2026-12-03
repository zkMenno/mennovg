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
| — | *(none)* | — | — | — | — |

## Next (Ready to Claim)
| ID | Task | Lane | Priority | Notes / Brief |
|---|---|---|---|---|
| T-006b | Rework the EV car under the carport to a sleeker blue body (less boxy) | `scene` (exterior) | High | [`T-006-exterior-layout.md`](tasks/T-006-exterior-layout.md) (remaining unticked item) |
| T-014 | Bot & AI-agent indexing: `/llms.txt`, JSON-LD structured data, semantic HTML fallback, `robots.txt`, `sitemap.xml`, OG/favicon meta tags | `content` / `ui` | High | [`T-014-seo-agent-indexing.md`](tasks/T-014-seo-agent-indexing.md) (ships static immediately) |
| T-015 | Self-hosted `/admin` (6-digit TOTP authenticator login, in-place text edit buttons, favicon & OG image resizing, SEO editor + `AppInfra` container) | `admin` | High | [`T-015-admin-inline-cms.md`](tasks/T-015-admin-inline-cms.md) (after `T-014`; `AppInfra` PR needs Tier 1 review + Menno merge) |
| T-011 | **After `T-006b` ships:** Profile and optimize 3D scene for buttery-smooth 60 fps on desktop (draw calls, `Outlines`, shadows, `dpr`, `useFrame`) | `scene` (perf) | High (Next wave) | [`T-011-performance-smoothness.md`](tasks/T-011-performance-smoothness.md) — wait until `T-006b` is live |
| T-002 | Align legacy "timber cottage" / "Living Room" wording in `AGENTS.md` and `README.md` to "Studio" | `collab` | Low | Flagged in `handoff/STATUS.md`. |
| T-003 | Deduplicate `collab/CONTEXT.md` vs `handoff/STATUS.md` so live state lives in one place | `collab` | Low | Keep `handoff/STATUS.md` as sole live snapshot (awaiting Menno's OK). |

## Blocked / Waiting on Menno
| ID | Task | Blocker |
|---|---|---|
| — | *(none)* | — |

## Done (Today, 2026-12-03 — All Live on `menno.vg`)
| ID | Task | Lane | Completed | Commit / Deploy |
|---|---|---|---|---|
| T-012 | Add expressive emojis and warm builder vibe throughout the About Me info pane (`src/data/stations.ts`) | `content` | 2026-12-03 | `main` + `AppInfra` deploy |
| T-005, T-010, T-006 (layout + toasts), T-007, T-008, T-009 | Gemini builder lanes reviewed (build + headless screenshots) and merged by Claude, plus dry-humor prop toasts (3D printer, gnome, doghouse; zero Easter Egg/Secret copy) | `ui` / `scene` | 2026-12-03 | `1295a76` / `AppInfra` PR #226 |
| — | Project popups = 4 interactive slides (DT, GL, new EV deck), black tablet, live-app button, About Me socials + resume + paper icons, pin labels with descriptions, seated NPC back sides, tablet waits for camera glide, clock always forward, top-left badge removed | `ui` / `scene` / `content` | 2026-12-03 | `6cd4398`, `0c262d1` / `AppInfra` PR #226 |
| T-004 | Capture Menno's new feedback batch and split into parallel lane briefs (`T-005`..`T-009`) | `collab` | 2026-12-03 | — |
| — | Click SFX (dog day/night, beehive, 3D printer), Studio rename, remove middots, resolve `Printer3D` merge | `scene` / `ui` / `content` | 2026-12-03 | `1a58e6e`, `89b0946`, `95071d7` / `AppInfra` #224 (`401e24a`) |
| — | Scene tweaks (sauna on grass, pond/dome spacing, sunflower soil texture, 3 horizon wind turbines), new GardenLayer screenshots, bigger tablet (`1320 x 860`) + in-tablet fullscreen | `scene` / `ui` / `content` | 2026-12-03 | `58e8ac3` / `AppInfra` `5fb0cb4` |
| — | Analog wall clock, AI coding progress TV behind desk, walk Menno to 3D printer on click | `scene` | 2026-12-03 | `462fd17` / `AppInfra` #220 (`356425d`) |
| — | Add lightweight `handoff/` shared-memory layer (`STATUS.md`, `LOG.md`, `PROMPTS.md`) | `collab` | 2026-12-03 | `5930c20` |
| T-000 | Add lightweight multi-agent & multi-model workflow (`collab/`) | `collab` | 2026-12-03 | `fb72891` |
| T-001 | Deploy slide decks, night owl soundscape, dome/pond/sauna/robots to live `menno.vg` | `collab` | 2026-12-03 | `5e340b0`, `5de52bb`, `e82a587` / `AppInfra` `d63e271` |
