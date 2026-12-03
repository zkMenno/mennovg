# Task Board (`mennovg`)

Single source of truth for active and queued work. See [`collab/WORKFLOW.md`](WORKFLOW.md) for how to claim, hand off, and review tasks.

- **Small tweaks** (1 file, copy/link fix): keep inline here.
- **Larger tasks** (3D scene, UI, multi-file): link to `collab/tasks/T-NNN-slug.md` (copy [`TEMPLATE.md`](tasks/TEMPLATE.md)).

---

## Now (In Progress)
| ID | Task | Lane | Owner (Model / Host) | Branch | Brief |
|---|---|---|---|---|---|
| — | *(none — ready for next task)* | — | — | — | — |

## In Review
| ID | Task | Lane | Builder | Reviewer | Branch / PR |
|---|---|---|---|---|---|
| — | *(none)* | — | — | — | — |

## Next (Ready to Claim)
| ID | Task | Lane | Priority | Notes / Brief |
|---|---|---|---|---|
| T-001 | Deploy pending `main` commits (`5e340b0`..`e82a587`) to live `menno.vg` via `AppInfra` | `collab` | High | Slides, owl soundscape, dome/pond/sauna/robots are on `main` but not yet synced to `AppInfra/caddy/mennovg/` (last live deploy was `58e7b9e`). Confirm with Coordinator/Menno before shipping if more changes are imminent. |

## Blocked / Waiting on Menno
| ID | Task | Blocker |
|---|---|---|
| — | *(none)* | — |

## Done (Recent)
| ID | Task | Lane | Completed | Commit / PR |
|---|---|---|---|---|
| T-000 | Set up lightweight multi-agent & multi-model Markdown workflow (`collab/`) | `collab` | 2026-12-03 | — |
