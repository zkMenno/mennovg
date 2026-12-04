# Task Board (`mennovg`)

Single source of truth for active and queued work. See [`collab/WORKFLOW.md`](WORKFLOW.md) for how to claim, hand off, and review tasks.

- **Small tweaks** (1 file, copy/link fix): keep inline here.
- **Larger tasks** (3D scene, UI, multi-file): link to `collab/tasks/T-NNN-slug.md` (copy [`TEMPLATE.md`](tasks/TEMPLATE.md)).

---

## Now (In Progress)
| ID | Task | Lane | Owner (Model / Host) | Branch | Brief |
|---|---|---|---|---|---|
| T-030 | About Me rebuild: tabs, intro, 3 focus cards, past experience, slim sidebar, pin framing (#72-#74) | `content` / `ui` | Claude Opus 5.5 (claude.ai), 2026-12-04 | `t-030-about-me` | Brief in feedback hub chat (4 Dec) |

## In Review
| ID | Task | Lane | Builder | Reviewer | Branch / PR |
|---|---|---|---|---|---|
| T-037 | Phone decks in HTML: tabs, swipe, inline tooltips, sticky "Open <deck> ↗" CTA (#95, #96) | `ui` + `content` | Claude Opus 5.5 (claude.ai), 2026-12-04 | none (Coordinator sanity look) | `t-037-phone-decks` ([notes](tasks/T-037-phone-decks.md), screenshots [`T-037/`](tasks/T-037/)) |
| T-038 | Mobile UX audit + 3D touch controls + landing framing + phone sizing (#97-#100): Menno-centred load view (portrait preset), pan/pinch/twist/double-tap, + / − / reset, one-time touch hint, phone dock + bottom sheets, compact tap-to-expand pins, collision pass, phone toasts, posters re-captured | `ui` + `scene` (camera) (+ `StationWrapper.tsx` pin tap) | Claude Opus 5.5 (claude.ai), 2026-12-04 | none (Coordinator sanity look) | `t-038-mobile-ux` ([audit](tasks/T-038-mobile-audit.md), screenshots [`T-038/`](tasks/T-038/)) |
| T-034 | Doghouse faces the F view, GL pendants out of the hover area, GL invite-only beta copy, full-width pin cards, blue active pin, new DM look, player 4 no stubble (#75, #81, #88, #90-#93) | `scene` / `content` / `ui` (pin CSS) | Claude Opus 5.5 (claude.ai), 2026-12-04 | none (Coordinator sanity look) | `t-034-scene-status`, screenshots [`T-034/`](tasks/T-034/) |
| T-033 | Slides fixes: DT timeline 9 weeks + Now, builders six, "?" badge hover/tap, tooltip orphans (#82, #84-#86), Design-panel crash fix | `content` + `ui` (deck) + Figma | Claude Opus 5.5 (Claude Code), 2026-12-04 | none (merge chat ships) | `t-033-slides-fixes` ([notes](tasks/T-033-slides-fixes.md)) |
| T-025 | DT + GL decks rebuilt (5 slides, timeline, Menno badges, light/dark design, deeper tech stack), exported and wired; per-deck default theme | `content` + Figma (+ `SlideDeck.tsx`) | Claude Opus 5.5 (Claude Code) | none (merge chat ships) | `t-025-project-slides` |
| T-026 | Prop toasts show their own `SceneIcon` instead of an emoji; mower + dog line rotation | `ui` (+ strings in `src/scene/**`) | Claude Opus 5.5 (Claude Code) | Coordinator (merge sanity) | `t-026-toast-icons` |
| T-027 | Evals bar chart poster replaces pegboard; Talk to Menno targets the desk only, pin lower + wider card | `scene` | Claude Opus 5.5 (Claude Code), 2026-12-04 | none (Coordinator sanity look) | `t-027-poster-menno-desk` @ `ef8ffd4` ([brief](tasks/T-027-poster-menno-desk.md)) |
| T-028 | HUD + settings popup + sunflower accent + fonts + toast polish (feedback #47-#53, #55, #58, #71) | `ui` | Claude Opus 5.5 (Claude Code), 2026-12-04 | Merge chat (sanity look) | `t-028-hud-settings`, notes [`T-028-hud-settings.md`](tasks/T-028-hud-settings.md) |
| T-029 | Tablet shell round 2 (#62-#64, #66-#68) | `ui` | Claude Opus 5.5 (Claude Code), 2026-12-04 | none (self-checked) | `t-029-tablet-round2`, [notes](tasks/T-029-tablet-round2.md) |
| T-026 | Prop toasts show their own `SceneIcon` instead of an emoji; mower + dog line rotation | `ui` (+ strings in `src/scene/**`) | Claude Opus 5.5 (Claude Code) | Coordinator (merge sanity) | `t-026-toast-icons` |
| T-027 | Evals bar chart poster replaces pegboard; Talk to Menno targets the desk only, pin lower + wider card | `scene` | Claude Opus 5.5 (Claude Code), 2026-12-04 | none (Coordinator sanity look) | `t-027-poster-menno-desk` @ `ef8ffd4` ([brief](tasks/T-027-poster-menno-desk.md)) |
| T-031 | Scene props: dashboard X + Esc, carport opens dashboard, car + cat line rotation, instant dog toast, sauna line (#54, #56, #57, #59-#61) | `scene` | Claude Opus 5.5 (Claude Code), 2026-12-04 | none (Coordinator sanity look) | `t-031-scene-props` ([brief](tasks/T-031-scene-props.md)), stacked on T-026 + T-027 |
| T-036 | First-load speed (#89): shell/scene split, precompressed br/zst/gz, poster-first loader, inside first, deferred bloom + grounds | `ui` + `scene` (perf) | Claude Opus 5.5 (claude.ai), 2026-12-04 | none (Coordinator sanity look) | `t-036-first-load` ([brief](tasks/T-036-first-load.md)), stacked on `t-032-hud-theme` |
| T-032 | HUD + theme + load view: load straight into the Studio, Get in touch popup (Settings twin), Light default, Day cycle 120 s on loop (#76-#80) | `ui` (+ `timeOfDay.ts`, `contact.ts`) | Claude Opus 5.5 (Claude Code), 2026-12-04 | none (Coordinator sanity look) | `t-032-hud-theme` from `main` @ `c22b427` |

## Next (Ready to Claim)
| ID | Task | Lane | Priority | Notes / Brief |
|---|---|---|---|---|
| T-011 | Profile and optimize 3D scene for buttery-smooth 60 fps on desktop (draw calls, `Outlines`, shadows, `dpr`, `useFrame`) | `scene` (perf) | High (Next wave) | [`T-011-performance-smoothness.md`](tasks/T-011-performance-smoothness.md) |
| T-002 | Align legacy "timber cottage" / "Living Room" wording in `AGENTS.md` and `README.md` to "Studio" | `collab` | Low | Flagged in `handoff/STATUS.md`. |
| T-003 | Deduplicate `collab/CONTEXT.md` vs `handoff/STATUS.md` so live state lives in one place | `collab` | Low | Keep `handoff/STATUS.md` as sole live snapshot (awaiting Menno's OK). |

## Blocked / Waiting on Menno
| ID | Task | Blocker |
|---|---|---|
| T-015 (`AppInfra`) | Activate live `/admin` container on Hetzner VPS | `AppInfra` #229 merged (20:25, 3 Dec) but the `mennovg` container is not running: Menno still needs to add `MENNOVG_ADMIN_TOTP_SECRET` + `MENNOVG_ADMIN_SESSION_SECRET` and the compose profile. Until then the static fallback serves menno.vg; `AppInfra` #232 makes that fallback answer 200 (needs Menno's merge). |

## Done (2026-12-04)
| ID | Task | Lane | Completed | Commit / Deploy |
|---|---|---|---|---|
| T-032, T-034, T-036, #94 | Load into Studio, Get in touch popup, Light default, 2-min day cycle (T-032); doghouse, GL pendants, invite-only beta, full-width + blue pin cards, DM + player 4 faces (T-034); poster-first load, scene split (T-036); settings stripe texture removed | `ui` / `scene` / `perf` | 2026-12-04 | `5cc0665`, deployed (`AppInfra` #240; precompressed sidecars left out, see AppInfra handoff issue) |
| T-025..T-031 | Wave 3: DT/GL decks rebuilt (T-025), toast icons (T-026), evals poster (T-027), settings popup + theme toggle (T-028, Get in touch leaf green per Menno), tablet round 2 (T-029), About Me rebuild (T-030), scene props (T-031) | `ui` / `scene` / `content` | 2026-12-04 | `8283af3`, deployed (`AppInfra` #235) |

## Done (2026-12-03)
| ID | Task | Lane | Completed | Commit / Deploy |
|---|---|---|---|---|
| T-023 | Paper-cutout `SceneIcon` set for 14 talking props + dev-only `?icons` preview (branch `t-019-scene-icons`, renumbered) | `ui` | 2026-12-03 | merged to `main`, deployed (`AppInfra` #231) |
| T-022 | Prop toasts close via X / Esc, one at a time; phone HUD (hamburger + floating Get in touch); chip-to-roots loading screen; light popup, blue accent, green Get in touch | `ui` | 2026-12-04 | merged to `main` (`d04f5b6`), deployed (`AppInfra` #231, #234) |
| T-021 | Cleaner faces (Menno, DM, blonde player), cat under printer, robot + tall plant corner | `scene` | 2026-12-03 | merged to `main`, deployed (`AppInfra` #231) |
| T-020 | Copy pass: locked pin/toast lines, no em dashes in visible strings | `content` | 2026-12-03 | merged to `main`, deployed (`AppInfra` #231) |
| T-019 | Menno feedback #1-#9: charger chart, doghouse/3 IBC tanks, warm daylight, roof solar, hover rim, Talk to Menno pin, HUD menu + sound modes, bezel title, one day cycle then Auto | `scene` / `ui` | 2026-12-03 | `ebfc927`, deployed (`AppInfra` #231) |
| T-016 | Tablet shell polish (side arrows, title row, frame, blue accent, branded open-app buttons, Light/Dark switch, slide + open/close animation, hotspot "?" badges) | `ui` | 2026-12-03 | merged to `main`, deployed (`AppInfra` #231) |
| T-017 | Studio load view (DM faces camera, DT logo, map tablet), TV day counter, reset camera button + R | `scene` | 2026-12-03 | merged to `main`, deployed (`AppInfra` #231) |
| T-018 | Line-of-sight hover, one label at a time, dog path, clickable mower + car, charger dashboard | `scene` | 2026-12-03 | merged to `main`, deployed (`AppInfra` #231) |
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
