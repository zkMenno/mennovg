# Task Board (`mennovg`)

Single source of truth for active and queued work. See [`collab/WORKFLOW.md`](WORKFLOW.md) for how to claim, hand off, and review tasks.

- **Small tweaks** (1 file, copy/link fix): keep inline here.
- **Larger tasks** (3D scene, UI, multi-file): link to `collab/tasks/T-NNN-slug.md` (copy [`TEMPLATE.md`](tasks/TEMPLATE.md)).

---

## Now (In Progress)
| ID | Task | Lane | Owner (Model / Host) | Branch | Brief |
|---|---|---|---|---|---|

## In Review
| ID | Task | Lane | Builder | Reviewer | Branch / PR |
|---|---|---|---|---|---|

## Next (Ready to Claim)
| ID | Task | Lane | Priority | Notes / Brief |
|---|---|---|---|---|

## Blocked / Waiting on Menno
| ID | Task | Blocker |
|---|---|---|
| T-015 (`AppInfra`) | Activate live `/admin` container on Hetzner VPS | `AppInfra` #229 merged (20:25, 3 Dec) but the `mennovg` container is not running: Menno still needs to add `MENNOVG_ADMIN_TOTP_SECRET` + `MENNOVG_ADMIN_SESSION_SECRET` and the compose profile. Until then the static fallback serves menno.vg; `AppInfra` #232 makes that fallback answer 200 (needs Menno's merge). |

## Done (2026-12-07)
| ID | Task | Lane | Completed | Commit / Deploy |
|---|---|---|---|---|
| T-043 (mobile UX), T-044 | Merge Desk: `t-043-mobile-ux-pass` (`bc99eff`: expanded pin 12 px clamping + obstacle tucking, touch pin hover/focus suppression, landscape phone `PhoneDeck`/About Me + 44x44 close target, 360 px 2x2 theme grid, landscape toast dock) + `t-044-housekeeping` (`3651f21`: `AGENTS.md` §3 mobile/HUD/entry/time updates, zero em dashes in `index.html`/`public/llms.txt`/`server/index.mjs`, `vite.config.ts` `precompress()` gated behind `PRECOMPRESS=1`) | `ui` / `scene` / `collab` | 2026-12-07 | `5c511f4`, `b61fe8e`, deploying via `AppInfra` |

## Done (2026-12-04)
| ID | Task | Lane | Completed | Commit / Deploy |
|---|---|---|---|---|
| T-043 | Full ponytail audit ([`T-043-ponytail-audit.md`](tasks/T-043-ponytail-audit.md)) + all Fix now & Next wave fixes: `StudioCanvas`/`PerformanceGovernor` frameloop, `server/index.mjs` hardening + HTTP tests (`npm test` 8/8) + CI test step, `soundscape` SFX in Auto, `DetailDrawer` focus trap, `StationWrapper`/`contentStore` CMS fixes, WebGL disposal, -2,211 net lines & -1.2 MB unused assets, `index.css` 67.3 KB -> 48.9 KB | `all` | 2026-12-04 | `main`, deploying via `AppInfra` |
| T-011, T-040, T-041, T-039, T-002, T-003 | Round 4 merge wave: 3D instancing/warmup/twist/pin-jitter/phone-pin-CTA (T-011), About Me typography/copy/proof-links/brand-icons/unified green Get in touch (T-040), phone project decks in device frame with per-brand DT/GL/EV themes (T-041), EV `evshortlist.com` Coming soon + Prototype/Open-source labels + GL/DT timeline copy (T-039), Studio doc wording + retired `collab/CONTEXT.md` (T-002/T-003) | `scene` / `ui` / `content` / `collab` | 2026-12-04 | merged to `main`, deploying (`AppInfra` PR) |
| T-042 | Lighthouse baseline (3x mobile + 3x desktop before/after), sorted findings, gate `/api/content` to `/admin`, `gardenlayer-mark` WebP, pin `aria-label` + `img` dimensions; Best Practices 96 -> 100, 0 console errors ([`T-042-lighthouse.md`](tasks/T-042-lighthouse.md)) | `perf` / `ui` | 2026-12-04 | `6738402`, deployed (`AppInfra` #248, no precompressed sidecars) |
| T-039 | Ponytail audit fixes (PR #4 `t-039-ponytail-fixes` merged with `cfdf5c8`): `/api/admin/me` only on `/admin`, all logo/pin PNGs to WebP (incl. `gardenlayer-mark.webp`), event-driven `usePinLayout`, private-address `X-Forwarded-For` (`server/client-ip.mjs`), 400 on bad JSON, `npm test` 9/9 | `ui` / `content` / server | 2026-12-04 | `ea920ee`, deployed (`AppInfra` #247, no precompressed sidecars) |
| #101, About Me phone fit | Dog copy: Passivhaus line out, AGI mower + data lake outdoors, sniff test indoors, robot-mower line moved outdoors, 3-0 (#101); About Me popup fits phones, bigger type, 44 px taps, timeline under Current focus (e8af088) | `content` / `ui` | 2026-12-04 | `ad9a2a8`, deployed (`AppInfra` #243, no precompressed sidecars) |
| T-030, T-033, T-037, T-038 | About Me rebuild (T-030); slides fixes (T-033); phone decks in HTML with sticky CTA (T-037); mobile UX: Menno-centred phone load view, touch pan/pinch/twist/double-tap + on-screen controls, phone dock, pin tags under titles, collision pass, phone toasts, bigger popup text (T-038, incl. Menno's phone round 2) | `ui` / `content` / `scene` | 2026-12-04 | `5fe4d55`, deployed (`AppInfra` #242) |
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
