# Task Board (`mennovg`)

Single source of truth for active and queued work. See [`collab/WORKFLOW.md`](WORKFLOW.md) for how to claim, hand off, and review tasks.

- **Small tweaks** (1 file, copy/link fix): keep inline here.
- **Larger tasks** (3D scene, UI, multi-file): link to `collab/tasks/T-NNN-slug.md` (copy [`TEMPLATE.md`](tasks/TEMPLATE.md)).

---

## Now (In Progress)
| ID | Task | Lane | Owner (Model / Host) | Branch | Brief |
|---|---|---|---|---|---|
| — | *(none currently claimed in git — if another chat is mid-task, have it claim a row here)* | — | — | — | — |

## In Review
| ID | Task | Lane | Builder | Reviewer | Branch / PR |
|---|---|---|---|---|---|
| — | *(none)* | — | — | — | — |

## Next (Ready to Claim)
| ID | Task | Lane | Priority | Notes / Brief |
|---|---|---|---|---|
| T-002 | Align legacy "timber cottage" / "Living Room" wording in `AGENTS.md` and `README.md` to "Studio", and verify zero middot characters remain | `collab` | Medium | Flagged in `handoff/STATUS.md` and `AGENTS.md` §7. |
| T-003 | Deduplicate `collab/CONTEXT.md` vs `handoff/STATUS.md` so live state lives in one place | `collab` | Low | Keep `handoff/STATUS.md` as sole live snapshot and `collab/BOARD.md` + `collab/INBOX.md` for tasks and messages (awaiting Menno's OK). |
| T-004 | *(Placeholder for Menno's unpicked-up feedback)* | TBD | High | Waiting for Menno to list any feedback from other chats not listed in **Done** below. |

## Blocked / Waiting on Menno
| ID | Task | Blocker |
|---|---|---|
| T-004 | Capture missing feedback items from recent chats | Only committed items are visible in git; Menno to drop remaining feedback so Coordinator can split into tasks by lane. |

## Done (Today, 2026-12-03 — All Live on `menno.vg`)
| ID | Task | Lane | Completed | Commit / Deploy |
|---|---|---|---|---|
| — | Click SFX (dog day/night, beehive, 3D printer), Studio rename, remove middots, resolve `Printer3D` merge | `scene` / `ui` / `content` | 2026-12-03 | `1a58e6e`, `89b0946`, `95071d7` / `AppInfra` #224 (`401e24a`) |
| — | Scene tweaks (sauna on grass, pond/dome spacing, sunflower soil texture, 3 horizon wind turbines), new GardenLayer screenshots, bigger tablet (`1320 x 860`) + in-tablet fullscreen | `scene` / `ui` / `content` | 2026-12-03 | `58e8ac3` / `AppInfra` `5fb0cb4` |
| — | Analog wall clock, AI coding progress TV behind desk, walk Menno to 3D printer on click | `scene` | 2026-12-03 | `462fd17` / `AppInfra` #220 (`356425d`) |
| — | Add lightweight `handoff/` shared-memory layer (`STATUS.md`, `LOG.md`, `PROMPTS.md`) | `collab` | 2026-12-03 | `5930c20` |
| T-000 | Add lightweight multi-agent & multi-model workflow (`collab/`) | `collab` | 2026-12-03 | `fb72891` |
| T-001 | Deploy slide decks, night owl soundscape, dome/pond/sauna/robots to live `menno.vg` | `collab` | 2026-12-03 | `5e340b0`, `5de52bb`, `e82a587` / `AppInfra` `d63e271` |
