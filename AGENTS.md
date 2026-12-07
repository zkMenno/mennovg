# AGENTS.md — `mennovg` (`https://menno.vg`)

Single source of truth for agents working on Menno's personal website (`zkMenno/mennovg`).

The site is a Solarpunk maker Studio drawn as a paper-cutout scene. Visitors look around the Studio and its garden, open a slide deck for each project (DungeonTracker, GardenLayer, EV Shortlist), and read About Me. The scene is built with Three.js, using paper-craft textures and flat paper standees.

## 1. Deploy & Release Rule (Pre-V1 Fast Lane)
- **Active rule (Menno, 2 Dec 2026):** Until Menno explicitly says **V1 is done**, changes to `mennovg` may be pushed **directly to live on `https://menno.vg`** without waiting for his "merge" approval.
- **How a live push works:**
  1. Run `npm run build` in `zkMenno/mennovg` and confirm TypeScript + Vite succeed cleanly.
  2. Commit and push to `zkMenno/mennovg` (`main`).
  3. Copy `dist/*` into `zkMenno/AppInfra/caddy/mennovg/` without `.br`, `.zst`, or `.gz` sidecar files until `AppInfra` #241 is fixed (e.g. `find caddy/mennovg -regex '.*\.\(zst\|br\|gz\)$' -delete`), on a dated branch (e.g. `mennovg-<topic>-YYYY-MM-DD`), open a PR in `zkMenno/AppInfra`, wait for the `Deploy infra` PR check to pass, and merge it so `Deploy infra` deploys to the server.
- **Non-negotiable `AppInfra` guardrails (always apply, even in Pre-V1 fast lane):**
  - Only touch `caddy/mennovg/` (and `caddy/sites/mennovg.caddy` / `README.md` if headers change). Never touch `compose.yml`, databases, auth, secrets, or DNS without Menno's explicit approval.
  - If `caddy/sites/mennovg.caddy` or `AppInfra` config changes, run the independent `reviewer` checklist (`.claude/agents/reviewer.md`) before merging.
  - Never delete branches in `zkMenno/AppInfra` (Menno deletes branches) and never force-push.
- **When Menno declares V1 done:** Switch back to standard `AppInfra` Tier 1 rules (wait for Menno's "merge" on `AppInfra` PRs).

## 2. Security & CSP Rules
- **Strict self-hosted CSP:** `mennovg.caddy` enforces `default-src 'none'` with self-hosted scripts/images/fonts/media only (`script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; media-src 'self'; connect-src 'self'`).
- **Never add external CDNs, Google Fonts links, analytics scripts, or third-party asset URLs** in `index.html`, CSS, or 3D textures. Bundle all images, logos, and demo videos via Vite (`src/assets/`).
- **Demo videos:** Recorded locally against fixture/seed servers via `scripts/record-demos/` (CDP `Page.startScreencast` + `ffmpeg`, ≤ 300 KB MP4 + WebP poster in `src/assets/videos/`) and embedded with `src/components/DemoVideo.tsx`.

## 3. Product & Visual Direction
- **Theme:** Studio Ghibli / Solarpunk isometric 3D diorama with point-and-click game UX (warm glowing hover rim around every interactable via `src/scene/HoverHighlighter.tsx`, `grab` / `grabbing` / `pointer` cursor states, bottom action verb tooltip, clickable props & easter eggs).
- **Setting:** Open rural land, no neighbouring houses. A timber Studio (vertical board cladding, orange terracotta tile roof with a deep front overhang, covered terrace with deck on the left), surrounded by a mixed forest ring, orchard fruit trees, a sunflower field, a geodesic greenhouse dome in the front yard right of the entrance (as seen from the road) with the pond behind it, a paper-craft barrel sauna on the right side of the studio, raised beds on the left of the walkway (no herb spiral), beehive, three IBC rainwater tanks along the back wall, a doghouse on the right side, a rooftop solar array on the front slope, charging EV, a robot mower working the back lawn toward the lake and back (`props/RobotMower.tsx`), and a curvy country lane with edge lines and a dashed centre line, a lake with a jetty and the river that feeds it in the background, distant hills, a polytunnel with tomatoes/peppers/lettuce, and a solar carport where the EV charges (visible cable). The front and right walls have real see-through openings (plus a big sliding glass door) so you can peek inside from outside. Hidden backyard easter eggs behind the Studio. No fence.
- **Render quality:** Soft painterly shading (smooth `getToonGradient` ramp, soft warm-brown outlines), ACES tone mapping and soft 4096 shadows. Aim for higher fidelity, not flat cartoon.
- **Scene pins:** Short action label ("Talk to Menno", "Plan your garden", "Join the Beta", "Inspect Whiteboard") from `hoverVerb`; on hover or keyboard focus the pin box grows to show the one-sentence `pinDescription` (stations.ts). The pin is anchored at its stem tip (not centred), so it grows away from the prop. All pins render at one consistent screen size (no `distanceFactor` perspective shrink); DungeonTracker's pin sits below/in front of the D&D table and "Talk to Menno" in front of the desk, both with an upward stem; a hovered pin rises above its siblings. Each pin has an icon (Menno's photo, GardenLayer mark, DungeonTracker d20 art without wordmark, custom EV plug SVG). Hover state is merged from the 3D prop and the pin with a short leave delay (this is what fixed the flicker). The cursor tip hides while the pointer is on a pin.
- **Top-right HUD (T-028):** `[Reset view] [👋 Get in touch] [menu]`. Get in touch is the prominent CTA (`src/components/ContactMenu.tsx`, data in `src/data/contact.ts`); the hamburger opens a settings popup (paper panel) with Theme, Sound (Auto / On / Off) and Keyboard shortcuts. Icon slots are `.hud-icon` spans so custom icons can replace the emoji.
- **Accent colour:** No terracotta anywhere in the UI. The one call-to-action colour is sunflower yellow (--accent).
- **Copy voice (Menno, 4 Dec 2026):** Professional yet personal, story-driven, and warm (never stiff): friendly, approachable, confident without being try-hard, easy-going, optimistic, hopeful, and tech-forward. Plain human English, no corporate buzzwords or robotic spec-speak.
- **Prop toast voice:** Interactive prop toasts should have dry builder humor and personality (e.g. `"The 3D printer goes brrr"`, `"The swarm of agents is still building — haven't escaped their sandbox yet."`, `"The garden gnome is building something. Nobody knows what."`). Never write `"Easter Egg"`, `"Easter Egg found!"`, or `"Secret"` in any toast or hover label.
- **Entry flow:** Opens on the sunlit Solarpunk property exterior, then glides smoothly inside after ~2.4s while lifting the roof/exterior shell away.
- **Time of day:** Plays **one Day cycle** on load (24 h in `CYCLE_SECONDS` = 96 s, 1 s = 15 min), then switches to **Auto** (local clock); a manual pick cancels that switch. Theme toggle (settings popup) and N use the order `Day cycle → Light → Dark → Auto (local clock)`; Light is a fixed afternoon, Dark a fixed evening. Daytime palette is a warm summer day (golden sun, warm haze fog, warm sky horizon). One simulated clock (`src/scene/timeOfDay.ts`) drives the sun/moon arc, sky, fog, drifting clouds (gold/rose at sunrise and sunset) and night materials. Clickable corner floor lamp toggles on/off. Blinking fireflies appear only in the evening and only outdoors in the garden (no daytime motes, nothing floating indoors).
- **Seated NPCs (D&D table):** paper standees turn with the camera up to 60° and ease to edge-on at 90°, where the other side takes over; the back side shows real back-of-head art (`paperSprites.ts` `back`).
- **Time of day:** transitions always run forward, so the wall clock only turns clockwise.
- **Helper robot:** paper-craft humanoid (`props/Robot.tsx`) in the back-left corner behind the kitchen island; waves when hovered.
- **Life in the Studio:** Menno walks to whichever station is hovered or open and waves when you point at him (`WalkingMenno.tsx`); the 4 D&D players stay seated around the dining table (`TablePlayer.tsx`, no wandering). A cast-iron wood burner (`props/WoodBurner.tsx`) stands on a slate hearth on the back wall between the island and the whiteboard; its fire flickers and lights the room in the evening. Clickable dog rolls gently onto its side for belly rubs while wagging its tail with a floating heart (`Dog.tsx`). Each station has its own hover/open animation (`StationFx.tsx`) instead of growing. Cast: 4 Caucasian (incl. Menno), 1 East Asian, 1 North African.
- **Soundscape & SFX:** Sound mode `auto` by default (persisted in `localStorage`): ambient Web Audio soundscape (`src/scene/soundscape.ts`) starts on the first click/tap/key (browser unlock) and Auto stops the ambience after one day cycle (96 s); On keeps it, Off mutes SFX too. Soundscape with daytime birdsong and nighttime crickets plus an occasional owl, synced to `timeState.hours` (no noise/breeze bed: it read as hiss), and soft point-and-click SFX (lamp click, dog chime, dice clatter, station tap). Zero external audio files (100% CSP-safe).
- **Typography (decided 3 Dec 2026):** Headings in Aladin, body in Alegreya (variable, weight ~450; Mate retired in T-028), self-hosted as woff2 in `src/assets/fonts/` (`src/fonts.css`, SIL OFL licences kept alongside, CSP-safe). No font switcher.
- **UI Container:** Centered **tactile field-tablet popup window** (`src/components/DetailDrawer.tsx`) with click-outside and `Esc` to close (not a fixed sidebar).
- **Project popups = slide decks (DungeonTracker, GardenLayer, EV Shortlist):** the popup tabs are the four slides (Overview, Build process, Design, Tech stack); there is no other tab content. `src/components/SlideDeck.tsx` + `src/data/decks.ts`. Slides come from each project's Figma section "Portfolio website slides" (DT YW7SgtMdRKfDmxVHpqp2jM, GL X7HUDVXLlvu6c02vat1cOI, EV: PORTFOLIO page of eVBs1ryKJ7gtiJcp8o1GQf, node 2036:854), exported at 2x as WebP (16:9 and 4:3, Day and Night) into `src/assets/slides/`. Hotspot rects and tooltip text come from the Figma "Tooltip:" annotations on the Day frames; a hotspot may exist in one ratio only. The live-app link is a branded button (project mark, colours, font) in the title row, next to the GitHub link. The tablet opens only after the camera glide has landed (`GLIDE_DURATION`). Frame is plain black. "Full screen" fills the tablet screen only, never the page.
- **About Me sidebar:** big accent "Get in touch" button (mailto); footer links in the order Resume, LinkedIn, GitHub, none highlighted.

## 4. Stations & Content Rules
1. **About Me (`me`)** — Menno's desk corner with his likeness (round gold-bridge glasses, sandy-brown pulled-back man bun only, trimmed beard, flannel + jeans, hands free) beside his oak desk, with his coffee mug on the desk and Second Brain monitor.
   - Highlights: second-brain creation & agentic knowledge bases for organizations, agentic MCP experience (Figma, Google Workspace, GitHub), and co-creating branding/UI with Claude in Claude Design & Figma.
   - Links: LinkedIn (`https://www.linkedin.com/in/mennovg/`), Resume (Google Doc until PDF is provided), GitHub (`https://github.com/zkMenno`).
2. **GardenLayer (`garden`)** — Farmhouse butcher-block kitchen island with unrolled permaculture site plan. Uses official light-mode logo on the blueprint paper and switches light/dark horizontal logos in the tablet popup.
3. **DungeonTracker (`dnd`)** — Walnut dining table with 1 DM behind a screen + 4 players, battlemat, and clickable lucky d20. Uses the gold d20 mark on the dark-walnut DM screen, light-mode horizontal logo on the battlemat, and switches light/dark horizontal logos in the tablet popup.
4. **EV Shortlist (`ev`)** — Prototyping whiteboard corner (reflecting Phase 0 prototyping status) with hand-sketched hierarchy, Explore table wireframe, sticky notes, and overhead picture light.

## 5. Development Workflow
- Stack: React 18, TypeScript (strict), Vite, Three.js (`@react-three/fiber`, `@react-three/drei`).
- Keep `src/data/stations.ts` as the single source of truth for station metadata, camera presets, and links.
- **No coplanar faces:** stacked flat layers need ≥ 4 mm spacing or `polygonOffset`, and walls butt at corners rather than overlap (overlaps z-fight at overview distance). Camera `near` is 0.5 for depth precision; do not switch on `logarithmicDepthBuffer` (drei `Outlines` does not support it).
- Run `npm run build` and `npm test` before committing; update `README.md` whenever structure or deploy steps change.
- **Coding discipline (Ponytail principles, standing rule for all builder chats):**
  - **Smallest complete change:** solve the requested task with the least code possible. Order of priority: **correct -> safe -> holds under load -> tested -> fast -> lean**.
  - **Reuse before adding:** check existing repo helpers, components, CSS tokens, and native browser/Node APIs before adding code or dependencies. Delete superseded code, CSS, and assets in the same commit instead of leaving dead code behind.
  - **Trace callers on every edit:** before fixing a bug or changing a shared state/prop (such as `viewMode`, `activeStation`, `frameloop`, or `server/index.mjs` routes), grep every caller and fix the root cause once in shared code.
  - **Shortcuts:** mark any deliberate deferral as `shortcut: <limit>, <when to upgrade>`.
  - **Never cut:** strict self-hosted CSP, WCAG 2.2 AA accessibility (focus traps, keyboard nav, contrast), WebGL resource disposal, or tests (`npm test` + `npm run build`).
  - **Self-check:** before handing off, run the `ponytail` / `ponytail-review` mindset over your own diff (concrete edge cases, dead code, unused CSS/props, out-of-diff callers).

## 6. Multi-Agent & Multi-Model Collaboration
All agents (Claude, Gemini/Antigravity, Codex, etc.) coordinate via Markdown files in `collab/`:
- [`collab/WORKFLOW.md`](collab/WORKFLOW.md) — roles (Coordinator, Builder, Reviewer), lanes (`scene`, `ui`, `content`, `collab`), branch/handoff steps, and the ship-without-separate-review rule.
- [`collab/BOARD.md`](collab/BOARD.md) — active task board (`Now`, `In Review`, `Next`, `Blocked`, `Done`).
- [`collab/INBOX.md`](collab/INBOX.md) — async message bus for handoffs, review requests, and questions for Menno.
- [`collab/tasks/TEMPLATE.md`](collab/tasks/TEMPLATE.md) — task brief template for multi-file, UI, or 3D tasks.

At the start of every session: `git pull --rebase origin main`, then read `AGENTS.md` → `handoff/STATUS.md` → `collab/BOARD.md` → `collab/INBOX.md`.

## 7. Shared Memory (`handoff/`)
- **Read `handoff/STATUS.md` before starting any task.**
- **After finishing any task, update `handoff/STATUS.md` (overwrite, keep under ~80 lines) and add a `handoff/LOG.md` entry at the top.**
- When `handoff/LOG.md` passes about 40 entries, roll the oldest entries into a one-paragraph summary at the bottom.
- Menno pastes incoming Claude prompts (title and date) into `handoff/PROMPTS.md` before work starts.
- Keep `handoff/` markdown-only and never duplicate rules already in `AGENTS.md` (link here instead). Never use the middle dot character in any file.
