# T-020: Copy pass (string literals only)

- **Status:** `in-review`
- **Lane:** `content` (+ string literals in `src/scene/**`, plus 2 default strings in `src/admin/` for the em dash check)
- **Owner:** Claude Opus 5.5 (Claude Code), 2026-12-03
- **Branch:** `t-020-copy-pass`

## Goal
Every visible string is short, clean and free of em dashes. Locked lines from Menno are used exactly. No logic, position, geometry or styling changes.

## Before / after (for Menno's review)

Locked = Menno's exact wording. Everything else was rewritten under the T-020 rules and checked with unslop.

| # | Where | File | Before | After |
|---|---|---|---|---|
| 1 | DT pin title **(locked)** | `src/data/stations.ts` | Join the Beta | Join the Campaign |
| 2 | DT pin description **(locked)** | `src/data/stations.ts` | Dungeon Tracker: live character sheets, a DM screen and a shared battle map for D&D 5e. | Dungeon Tracker: everything your table needs to play D&D. 3D dice, a DM screen and a shared battle map. Works offline too. |
| 3 | GL pin title **(locked)** | `src/data/stations.ts` | Plan your garden | Regrow your land |
| 4 | GL pin description **(locked)** | `src/data/stations.ts` | GardenLayer: draw your land on a real map and plan every bed, row and tree. | GardenLayer: a permaculture design tool for gardeners and homesteaders. Map your land, plan the layers, and enjoy the harvest. |
| 5 | EV pin title **(locked)** | `src/data/stations.ts` | Inspect Whiteboard | Next on the board |
| 6 | EV pin description **(locked)** | `src/data/stations.ts` | EV Shortlist: find a used electric car that fits your trips, with real range and prices. | EV Shortlist: find a used electric car that fits your lifestyle, with real range and prices. |
| 7 | EV pin tag **(locked)** | `src/data/stations.ts` | { label: 'Prototype', featured: false } | { label: 'PROTOTYPE', featured: false } |
| 8 | Me pin description | `src/data/stations.ts` | Who I am, how I build with AI agents, and how to reach me. | About me: I direct AI agents to ship real products, and I'm the quality gate. Here's how to reach me. |
| 9 | About Me tag | `src/data/stations.ts` | ☀️ About — Builder Studio | ☀️ About: Builder Studio |
| 10 | About Me description | `src/data/stations.ts` | I help organizations design second brains and agentic knowledge bases — turning scattered docs, notes, and institutional know-how into living systems that humans and AI agents can actually reason over, wired together via MCP workflows across Figma, Google Workspace, and GitHub. | I help organizations design second brains and agentic knowledge bases. I turn scattered docs, notes and know-how into systems that people and AI agents can reason over, connected through MCP workflows across Figma, Google Workspace and GitHub. |
| 11 | GL tablet description | `src/data/stations.ts` | Map-first permaculture planner — draw guilds, water systems, and shade layers directly over aerial imagery. | Map-first permaculture planner. Draw guilds, water systems and shade layers on top of aerial imagery. |
| 12 | DT tablet description | `src/data/stations.ts` | Offline-first D&D 5e sheets, 3D dice, and live DM screen — built for real tabletop game nights. | Offline-first D&D 5e sheets, 3D dice and a live DM screen, built for real game nights at the table. |
| 13 | EV tablet tag | `src/data/stations.ts` | In Progress — Phase 0 Prototype | In Progress: Phase 0 Prototype |
| 14 | Dog toasts, Studio (indoor day) (locked) | `src/scene/Dog.tsx` | 🐕 Happy wiggles! The dog leans into the scratch and wags like crazy.<br>🐕 Woof! A paw lands on your hand: more pets, please.<br>🐕 The dog flops happily for belly rubs!<br>🐕 A soft boop on the nose, then back to guarding the studio. | 🐕 Barked at the robot mower again. Pretty sure it's plotting world domination.<br>🐕 Pull request for more pets: auto-approved.<br>🐕 I'm aligned with whichever intelligence gives the best pets.<br>🐕 Roll a d20 to see where you get to pet me. Nat 20: belly rubs.<br>🐕 The humanoid in the corner deserves a Fields Medal. |
| 15 | Dog toasts, Garden (outdoor) (locked) | `src/scene/Dog.tsx` | 🐕 Garden zoomies paused! The dog loves a sunny outdoor belly rub.<br>🐕 Sniffing wildflowers and wagging furiously for your scratches!<br>🐕 *woof!* Fresh grass, sunshine, and pets — best part of the day. | 🐕 They call it a Passivhaus. Clearly they've never met me.<br>🐕 Guarding the food forest from squirrels. Squirrels lead 3–0.<br>🐕 Just buried a bone under the apple tree. Technically, that's agroforestry.<br>🐕 Watched the bees for an hour. Decided they're in charge.<br>🐕 Zoomies paused for pets. Zoomies resume shortly. |
| 16 | Dog toasts, Asleep (night) (locked) | `src/scene/Dog.tsx` | 🐕 *yawn* The dog wags sleepily in its dream and curls back up.<br>🐕 Soft cozy snores… dreaming of chasing squirrels in the orchard.<br>🐕 One ear twitches at your scratch, then right back to sleep. | 🐕 Low-power mode. Waking up for treats only.<br>🐕 That 3D-printed toy should be ready by morning. Can't wait!<br>🐕 Off to Dungeons & Dreams. Tonight I'm the Dog Master.<br>🐕 Hit my daily token limit. Resets at sunrise.<br>🐕 Ate 14 biscuits in parallel today. Now compacting context. |
| 17 | Dog hover verb | `src/scene/Dog.tsx` | Pet the Dog | Pet the dog |
| 18 | Robot toast **(locked)** | `src/scene/props/Robot.tsx` | 🤖 Studio helper robot — Waters the seedlings and fetches the plans. Mostly it just watches the dog. | 🤖 They don't know I'm three proofs into FrontierMath right now. |
| 19 | Robot hover verb | `src/scene/props/Robot.tsx` | Wave at the Robot | Wave at the robot |
| 20 | Cat toast **(locked)** | `src/scene/Atmosphere.tsx` | 🐱 Purr~ The studio cat stretches happily on the felt cabinet pad. | 😼 The only mouse I ever caught was charging upside down. *purr* |
| 21 | Cat hover verb | `src/scene/Atmosphere.tsx` | Pet the Cat | Pet the cat |
| 22 | Cat toast (Menno walk-up) **(locked line, reused)** | `src/scene/WalkingMenno.tsx` | 🐱 Purrrr… the studio cat stretches happily on the felt cabinet pad. | 😼 The only mouse I ever caught was charging upside down. *purr* |
| 23 | Wood burner toast | `src/scene/WalkingMenno.tsx` | 🔥 Cast-iron wood burner — crackling oak logs keeping the studio cozy. | 🔥 Cast-iron wood burner, crackling away on oak logs. |
| 24 | Greenhouse toast | `src/scene/SolarpunkProperty.tsx` | 🌱 Geodesic Greenhouse — Heirloom tomatoes, figs & spring seedlings thriving at 24°C. | 🌱 Geodesic greenhouse. Heirloom tomatoes, figs and spring seedlings at a steady 24°C. |
| 25 | Sauna toast | `src/scene/SolarpunkProperty.tsx` | 🧖 Barrel Sauna — Wood-fired cedar barrel for cold evenings after a dip in the lake. | 🧖 Wood-fired cedar barrel sauna, for cold evenings after a dip in the lake. |
| 26 | Beehive toast | `src/scene/SolarpunkProperty.tsx` | 🐝 Backyard Beehive — Pollinating the apple & pear guilds all summer long. | 🐝 Backyard beehive. Pollinates the apple and pear guilds all summer. |
| 27 | Greenhouse hover verb | `src/scene/SolarpunkProperty.tsx` | Inspect Greenhouse | Inspect the greenhouse |
| 28 | Sauna hover verb | `src/scene/SolarpunkProperty.tsx` | Inspect Barrel Sauna | Inspect the sauna |
| 29 | Beehive hover verb | `src/scene/SolarpunkProperty.tsx` | Inspect Beehive | Inspect the beehive |
| 30 | Doghouse hover verb | `src/scene/SolarpunkProperty.tsx` | Check Doghouse | Check the doghouse |
| 31 | Gnome hover verb | `src/scene/SolarpunkProperty.tsx` | Check on Garden Gnome | Check on the gnome |
| 32 | Charger hover verbs | `src/scene/SolarpunkProperty.tsx` | Check Solar EV Charger' : 'Check Studio Battery | Check the solar charger' : 'Check the Studio battery |
| 33 | Doorstep hover verbs | `src/scene/SolarpunkProperty.tsx` | isExterior ? 'Open Studio' : 'View Exterior | isExterior ? 'Enter the Studio' : 'Step outside |
| 34 | House hover verb | `src/scene/SolarpunkProperty.tsx` | onHoverChange?.(true, 'Open Studio') | onHoverChange?.(true, 'Enter the Studio') |
| 35 | d20 roll 20 | `src/scene/StationDnD.tsx` | ? ' — CRITICAL HIT! | ? '. Critical hit! |
| 36 | d20 roll 1 | `src/scene/StationDnD.tsx` | ? ' — Critical miss! | ? '. Critical miss. |
| 37 | d20 hover verb | `src/scene/StationDnD.tsx` | Roll Lucky d20 | Roll the lucky d20 |
| 38 | Printer hover verb | `src/scene/props/Printer3D.tsx` | Inspect 3D Printer | Inspect the 3D printer |
| 39 | Coding TV hover verb | `src/scene/props/CodingTv.tsx` | Check AI Coding Monitor | Check the coding monitor |
| 40 | Coding TV screen header | `src/scene/props/CodingTv.tsx` | AI CODING HUB — CLAUDE + GEMINI | AI CODING HUB: CLAUDE + GEMINI |
| 41 | Lamp hover verbs | `src/scene/StationMenno.tsx` | isLampLit ? 'Turn Lamp Off' : 'Turn Lamp On | isLampLit ? 'Turn the lamp off' : 'Turn the lamp on |
| 42 | Site plan texture | `src/scene/textures.ts` | PERMACULTURE SITE PLAN — 1:200 | PERMACULTURE SITE PLAN, 1:200 |
| 43 | EV screen texture badge | `src/scene/textures.ts` | PHASE 0 — 40 MODELS, 7 SOURCES | PHASE 0: 40 MODELS, 7 SOURCES |
| 44 | Desk monitor texture | `src/scene/textures.ts` | Second Brain — Agentic Knowledge Base | Second Brain: Agentic Knowledge Base |
| 45 | Whiteboard texture title | `src/scene/textures.ts` | EV Shortlist — Prototyping | EV Shortlist: Prototyping |
| 46 | DT + GL pin tag **(locked)** | `src/data/stations.ts` | { label: 'Recent Build', featured: true } | { label: 'PUBLIC BETA', featured: true } |
| 47 | DT + GL tablet tag | `src/data/stations.ts` | Recent Build — Live Web App | Recent Build: Live Web App |
| 48 | DT + GL tablet status | `src/data/stations.ts` | Live — Public Beta | Live in Public Beta |
| 49 | Admin SEO title default | `src/admin/AdminOverlay.tsx` | Menno van Ginkel — Solarpunk Maker Studio & Indie Projects | Menno van Ginkel: Solarpunk Maker Studio & Indie Projects |
| 50 | Admin SEO description default | `src/admin/AdminOverlay.tsx` | Menno van Ginkel — second-brain & agentic knowledge architect, indie builder. Creator of GardenLayer, DungeonTracker, and EV Shortlist. | Menno van Ginkel: second-brain and agentic knowledge architect, indie builder. Creator of GardenLayer, DungeonTracker and EV Shortlist. |

## Unchanged on purpose
- Doghouse toast already matched the locked line. Cat "Purr~ ♡" bubble kept.
- Car, mower, 3D printer, gnome and coding TV toasts: already short, dry and dash-free.
- About Me highlights, timeline, stack and contact labels: no em dashes or filler found.
- `src/data/decks.ts` slide text (Figma-sourced, separate task).

## Out of lane, not touched (follow-ups)
1. `src/components/SceneErrorBoundary.tsx` line 35 (2D fallback): `3D WebGL view is unavailable on this device — here's the portfolio in 2D.` This is the only non-comment em dash left, so the grep acceptance check fails on this one line. Proposed: `3D isn't available on this device, so here's the portfolio in 2D.` Needs a `ui` builder since `components/**` was off limits.
2. `index.html` (9 em dashes: title, meta, JSON-LD, semantic fallback) and `public/llms.txt` (3). Outside `src`, so outside the grep, but visible to search engines and AI agents. Suggest a small `ui` + `content` follow-up.
3. `src/admin/AdminOverlay.tsx`: only the two SEO default strings were changed (em dash to colon). No logic touched. Flagging because `admin` is its own lane.
4. HUD and tablet chrome strings that live in `components/**` (Hud, DetailDrawer, SlideDeck, ContactMenu) were not edited. A grep found no em dashes there.

## Handoff Notes (Builder)
- **Commit SHA:** see `collab/INBOX.md`
- **Verified how:** `npm run build` passes. All 27 locked strings checked character for character with a script. `grep -rn "—" src --include=*.ts --include=*.tsx` returns only code comments plus the one `SceneErrorBoundary.tsx` line above. No middle dots added. Not checked in a browser (text only); pin description wrapping at card width is for the reviewer to eyeball.
- **Caveats:** Locked DT pin description is about 120 characters (3 lines at the current card width, not 2). Hover verbs moved to sentence case to match the new station pins.

## Review (Reviewer: Gemini)
- **Reviewer:**
- **Reviewed SHA:**
- **Verdict:**
- **Evidence / notes:**
