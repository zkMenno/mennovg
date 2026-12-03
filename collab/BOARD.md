# Task Board (`mennovg`)

Single source of truth for active and queued work. See [`collab/WORKFLOW.md`](WORKFLOW.md) for how to claim, hand off, and review tasks.

- **Small tweaks** (1 file, copy/link fix): keep inline here.
- **Larger tasks** (3D scene, UI, multi-file): link to `collab/tasks/T-NNN-slug.md` (copy [`TEMPLATE.md`](tasks/TEMPLATE.md)).

---

## Now (In Progress)
| ID | Task | Lane | Owner (Model / Host) | Branch | Brief |
|---|---|---|---|---|---|
| T-012 | Add more emojis and warm builder vibe throughout the info panes (`About Me`, `GardenLayer`, `DungeonTracker`, `EV Shortlist`) | `content` | Claude (2026-12-03) | `t-012-info-panes-emoji-vibe` | [`T-012-info-panes-emoji-vibe.md`](tasks/T-012-info-panes-emoji-vibe.md) |

## In Review
| ID | Task | Lane | Builder | Reviewer | Branch / PR |
|---|---|---|---|---|---|
| — | *(none)* | — | — | — | — |

## Next (Ready to Claim)
| ID | Task | Lane | Priority | Notes / Brief |
|---|---|---|---|---|
| T-005 | Contextual prop toasts next to cursor click / interactive label (not bottom of screen) | `ui` | High | [`T-005-contextual-toasts.md`](tasks/T-005-contextual-toasts.md) |
| T-010 | Remove bottom menu with projects and page navigation | `ui` | High | [`T-010-remove-bottom-menu.md`](tasks/T-010-remove-bottom-menu.md) (pair with `T-005`) |
| T-006 | Exterior layout: EV + carport in front of terrace aligned with road, rework EV to sleeker blue body (less boxy), remove secret wall plants, 1 m3 square IBC water tank, barrel sauna slightly closer, fix glitchy/clipping "View Exterior" doorstep, drop all "Easter Egg found" copy + funnier builder-focused prop toasts | `scene` (exterior) | High | [`T-006-exterior-layout.md`](tasks/T-006-exterior-layout.md) |
| T-007 | Sounds: helper robot bliep-bloop + gentle 3D printer buzzing | `scene` (audio) | High | [`T-007-robot-printer-sfx.md`](tasks/T-007-robot-printer-sfx.md) |
| T-008 | Dog sleep animation & sleep SFX only when still and lying down + remove dog status label | `scene` (dog) | High | [`T-008-dog-sleep-and-label.md`](tasks/T-008-dog-sleep-and-label.md) |
| T-009 | Make the Studio interior more office / studio like and less homey | `scene` (interior) | High | [`T-009-studio-office-vibe.md`](tasks/T-009-studio-office-vibe.md) |
| T-011 | **After `T-005`..`T-010`, `T-012` ship:** Profile and optimize 3D scene for buttery-smooth 60 fps on desktop (draw calls, `Outlines`, shadows, `dpr`, `useFrame`) | `scene` (perf) | High (Next wave) | [`T-011-performance-smoothness.md`](tasks/T-011-performance-smoothness.md) — wait until batch is live |
| T-002 | Align legacy "timber cottage" / "Living Room" wording in `AGENTS.md` and `README.md` to "Studio" | `collab` | Low | Flagged in `handoff/STATUS.md`. |
| T-003 | Deduplicate `collab/CONTEXT.md` vs `handoff/STATUS.md` so live state lives in one place | `collab` | Low | Keep `handoff/STATUS.md` as sole live snapshot (awaiting Menno's OK). |

## Blocked / Waiting on Menno
| ID | Task | Blocker |
|---|---|---|
| — | *(none)* | — |

## Done (Today, 2026-12-03 — All Live on `menno.vg`)
| ID | Task | Lane | Completed | Commit / Deploy |
|---|---|---|---|---|
| — | Project popups = 4 interactive slides (DT, GL, new EV deck), black tablet, live-app button, About Me socials + resume + paper icons, pin labels with descriptions, seated NPC back sides, tablet waits for camera glide, clock always forward, top-left badge removed | `ui` / `scene` / `content` | 2026-12-03 | pushed to `main` (Claude); live deploy pending |
| T-004 | Capture Menno's new feedback batch and split into parallel lane briefs (`T-005`..`T-009`) | `collab` | 2026-12-03 | — |
| — | Click SFX (dog day/night, beehive, 3D printer), Studio rename, remove middots, resolve `Printer3D` merge | `scene` / `ui` / `content` | 2026-12-03 | `1a58e6e`, `89b0946`, `95071d7` / `AppInfra` #224 (`401e24a`) |
| — | Scene tweaks (sauna on grass, pond/dome spacing, sunflower soil texture, 3 horizon wind turbines), new GardenLayer screenshots, bigger tablet (`1320 x 860`) + in-tablet fullscreen | `scene` / `ui` / `content` | 2026-12-03 | `58e8ac3` / `AppInfra` `5fb0cb4` |
| — | Analog wall clock, AI coding progress TV behind desk, walk Menno to 3D printer on click | `scene` | 2026-12-03 | `462fd17` / `AppInfra` #220 (`356425d`) |
| — | Add lightweight `handoff/` shared-memory layer (`STATUS.md`, `LOG.md`, `PROMPTS.md`) | `collab` | 2026-12-03 | `5930c20` |
| T-000 | Add lightweight multi-agent & multi-model workflow (`collab/`) | `collab` | 2026-12-03 | `fb72891` |
| T-001 | Deploy slide decks, night owl soundscape, dome/pond/sauna/robots to live `menno.vg` | `collab` | 2026-12-03 | `5e340b0`, `5de52bb`, `e82a587` / `AppInfra` `d63e271` |
