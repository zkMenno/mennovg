import type { StationId } from './stations';

/**
 * Interactive slide decks: the tabs of every project popup. Dungeon Tracker and GardenLayer have
 * five (Overview, Build process, Design, Tech stack, Timeline); EV Shortlist has four (no Timeline).
 *
 * Source designs: the "Portfolio website slides" section in each project's Figma file
 * (Dungeon Tracker YW7SgtMdRKfDmxVHpqp2jM node 90:4469; GardenLayer board
 * X7HUDVXLlvu6c02vat1cOI node 94:8321; EV Shortlist on the PORTFOLIO page of
 * "Menno – La Poterie and Portfolio" eVBs1ryKJ7gtiJcp8o1GQf, node 2036:854).
 * Every slide exists in 16:9 (1200 × 675) and 4:3 (1024 × 768), Day and Night, exported at 2x
 * as WebP into `src/assets/slides/<prefix>-<169|43>-<day|night>-<n>.webp`.
 *
 * Hotspot rectangles are Figma frame pixels [x, y, width, height], read from the Day frames
 * (Night frames share the layout). Tooltip text is each element's "Tooltip:" annotation in Figma.
 * A hotspot can exist in one ratio only. DT and GL carry no PR, issue or table counts (T-025, 4 Dec 2026).
 */

export type Ratio = '169' | '43';
export type Rect = [number, number, number, number];

export interface Hotspot {
  label: string;
  tip: string;
  r169?: Rect;
  r43?: Rect;
}

export interface Slide {
  id: string;
  title: string;
  /** 0-based asset index matching `<prefix>-<ratio>-<theme>-<index+1>.webp` when tab order differs from file numbering. */
  fileIndex?: number;
  /** One-line summary for screen readers and the phone layout. */
  lead: string;
  hotspots: Hotspot[];
}

export interface Deck {
  /** File prefix in src/assets/slides, e.g. "dt" → dt-169-day-1.webp */
  prefix: string;
  name: string;
  snapshot: string;
  /**
   * Theme the deck opens in, independent of the site's day/evening: 'dark' = Night frames,
   * 'light' = Day frames. Leave it out to follow the scene. The Light/Dark switch still flips it.
   */
  defaultTheme?: 'light' | 'dark';
  slides: Slide[];
}

const urls = import.meta.glob('../assets/slides/*.webp', { eager: true, query: '?url', import: 'default' }) as Record<
  string,
  string
>;

export function slideUrl(prefix: string, ratio: Ratio, theme: 'day' | 'night', index: number): string {
  return urls[`../assets/slides/${prefix}-${ratio}-${theme}-${index + 1}.webp`];
}

const h = (label: string, tip: string, r169?: Rect, r43?: Rect): Hotspot => ({ label, tip, r169, r43 });

/** The role pill sits in the same place on every slide of a deck, so it is added to each one. */
function withHeader(header: Hotspot, slides: Slide[]): Slide[] {
  return slides.map((s) => ({ ...s, hotspots: [header, ...s.hotspots] }));
}

const ROLE = 'Menno comes up with the features, sets the strategy and the design, reviews the work and QA-tests every batch on staging.';
/** DT and GL speak in the first person (locked doc, 4 Dec 2026); EV keeps its own deck as it is. */
const ROLE_ME = 'I come up with the features, set the strategy and the design, review the work and QA-test every batch on staging.';

const DUNGEON_TRACKER: Deck = {
  prefix: 'dt',
  name: 'Dungeon Tracker',
  snapshot: '4 Dec 2026',
  defaultTheme: 'dark',
  slides: withHeader(
    h('Who does what', `${ROLE_ME} Claude agents write the code, and Gemini gives a second opinion.`, [754, 28, 414, 36], [622, 27, 374, 34]),
    [
      {
        id: 'overview',
        title: 'Overview',
        fileIndex: 0,
        lead: 'Your character, ready at the table. A companion to D&D Beyond for players and DMs: the character sheet, the DM screen and a shared map. Live at the table, and right at home in an online campaign. Public beta, mobile-first, 9 weeks, built part-time.',
        hotspots: [
          h('Character sheet', 'The sheet engine is plain JavaScript. Rolls, HP and spells save live and sync to the table.', [32, 214, 374, 208], [28, 179, 477, 179]),
          h('DM screen', 'The DM runs the fight from one screen: party, enemies, SRD monsters and a journal.', [420, 214, 374, 208], [519, 179, 477, 179]),
          h('Map mode', 'The table’s tablet becomes a shared battle map, with art from a QA-checked AI pipeline.', [32, 436, 374, 208], [28, 372, 477, 179]),
          h('At the table', 'Characters come straight from D&D Beyond. A sheet still opens offline and syncs back later.', [420, 436, 374, 208], [519, 372, 477, 179]),
          h('Live, public beta', 'Live at dungeontracker.com as a public beta. Built mobile-first, because it lives on a phone at the table. Every change is tested on staging first.', [818, 104, 350, 176], [28, 564, 340, 176]),
          h('Why I built it', 'It started as a weekend fix for my own table and became my playground for agent workflows.', [818, 294, 350, 349], [382, 564, 614, 176]),
        ],
      },
      {
        id: 'build',
        title: 'Build process',
        fileIndex: 2,
        lead: 'Roadmap, plan, build, two risk lanes, ship: a coordinator plans, builder chats work in parallel, a merge desk lands sensitive work in batches, and I QA-test every batch on staging before I say “ship it”. The person icons mark where I decide.',
        hotspots: [
          h('Me', 'I decide what Dungeon Tracker becomes next; Claude never builds its own ideas unasked.', [316, 100, 140, 47], [467, 94, 140, 47]),
          h('Shipped work', 'When a batch lands, the planning hub reads the closed Ready: issues and refreshes the to-do list.', [908, 100, 243, 47], [44, 149, 243, 47]),
          h('Coordinator', 'The planning hub: owns claude/todo.md and claude/roadmap.md and writes the start prompt for every builder chat. Never builds.', [32, 203, 213, 177], [28, 249, 176, 186]),
          h('Feedback hub', 'One rolling chat for what I notice while testing; small fixes there, the rest become jobs.', [32, 414, 213, 89], [28, 469, 176, 82]),
          h('Builders', 'Each builder chat works on its own branch from the latest staging and runs only its area’s tests. Up to six at once, never two on the same files.', [277, 203, 244, 300], [234, 249, 211, 302]),
          h('Builder chats', 'Up to six builder chats run in parallel, never two on the same files, so their work never collides.', [293, 259, 212, 28], [248, 300, 183, 26]),
          h('Evidence gate', 'npm run check and tools/verify.sh with its area’s tests, plus screenshots, before a job is done.', [293, 318, 212, 50], [248, 372, 183, 50]),
          h('Fast lane', 'Tier 1: tests, copy, docs and device-only UI. The builder lands it on staging itself in one push.', [553, 203, 343, 128], [475, 249, 290, 121]),
          h('Checks', 'Fast-lane work still passes its area’s tests and screenshot checks before it lands on staging.', [570, 287, 310, 30], [490, 327, 261, 30]),
          h('Guarded lane', 'Tier 2: stored data, sign-in, accounts, permissions, server hooks, migrations, privacy or legal text. Parked with a Ready: issue.', [553, 343, 343, 160], [475, 382, 290, 169]),
          h('Independent review', 'A separate reviewer re-runs the tests and works through REVIEW.md’s checklist. Gemini adds a second review on sensitive changes.', [570, 425, 152, 33], [490, 460, 261, 33]),
          h('Me: “merge” and “ship it”', 'Nothing sensitive lands without my “merge”, and nothing goes live without my “ship it”.', [570, 465, 310, 31], [490, 542, 261, 31]),
          h('Merge desk', 'The merge chat lands tier 2 work in small batches: one PR into staging, merged pinned to the tested head.', [928, 203, 239, 110], [795, 249, 202, 121]),
          h('QA on staging', 'Every Ready: issue lists 5-minute phone checks. I QA-test the batch on staging.dungeontracker.com, then say “ship it”.', [928, 325, 239, 78], [795, 382, 202, 76]),
          h('Live', 'After my QA, “ship it” promotes the same tested image from staging to dungeontracker.com.', [928, 415, 239, 88], [795, 470, 202, 81]),
          h('Learning loop', 'Every bug that escapes is logged with the check that would have caught it. A miss seen twice becomes a rule; unused rules are cut monthly. Tightened on 3 Dec 2026 after the AMS paper.', [227, 529, 746, 39], [171, 577, 682, 37]),
          h('CLAUDE.md', 'Read first by every chat: how changes ship, the two lanes and who does what.', [239, 609, 173, 44], [238, 652, 173, 44]),
          h('REVIEW.md', 'What a reviewer checks, the checklist a diff triggers, and the logged misses.', [587, 609, 180, 44], [586, 652, 180, 44]),
          h('ponytail/SKILL.md', 'The smallest change that fully solves the job; nothing nobody asked for.', [923, 609, 168, 44], [428, 704, 168, 44]),
        ],
      },
      {
        id: 'design',
        title: 'Design',
        fileIndex: 3,
        lead: 'I come up with the concepts and brand direction, iterate styles quickly with Figma MCP, lock in the brand identity and design system, and use AI-assisted designs for UX, user flows and customer journeys. Day (chart paper) and Night (at sea) side by side.',
        hotspots: [
          h('Concepts & brand direction', 'I come up with the concepts and brand direction: a tabletop companion with chart-paper Day and deep-sea Night themes.', [32, 136, 380, 121], [28, 128, 235, 96]),
          h('Style iteration with Figma MCP', "I use Figma's MCP to quickly explore and iterate different visual styles directly on the Figma canvas.", [32, 265, 380, 121], [273, 128, 235, 96]),
          h('Brand identity & design system', 'I pick the final brand identity and build the design system: d20 logo, typography, sixteen theme roles and DESIGN.md.', [32, 394, 380, 121], [517, 128, 235, 96]),
          h('AI-assisted UX & user flows', 'AI-assisted designs for the UX, user flows and customer journey, turning the design system into real screens before builders code them.', [32, 522, 380, 121], [762, 128, 235, 96]),
          h('Light: chart paper', 'The Day theme, chart paper: a copper d20 and brass on parchment, in sixteen colour roles.', [436, 138, 359, 505], [28, 272, 477, 468]),
          h('Dark: at sea', 'The Night theme, at sea: the d20 turns gold on deep navy, with the same sixteen roles.', [809, 138, 359, 505], [519, 272, 477, 468]),
        ],
      },
      {
        id: 'tech',
        title: 'Tech stack',
        fileIndex: 4,
        lead: 'Front end: a vanilla JS sheet engine, three.js dice and a service worker for offline. Back end: PocketBase with Go and JS hooks. Data: SRD tools, per-record access rules, daily backups. Infra: AppInfra on Hetzner, staging first. AI workflow: Claude builders, an evidence gate and an art pipeline.',
        hotspots: [
          h('Sheet engine', 'The sheet engine is plain JavaScript, minified with esbuild. One engine runs every sheet.', [233, 113, 302, 82], [199, 105, 256, 101]),
          h('3D dice', 'Dice roll in 3D with three.js. Fonts and three.js are self-hosted; nothing loads from elsewhere.', [545, 113, 302, 82], [465, 105, 256, 101]),
          h('Works offline', 'A service worker caches each page, so sheets open offline; deploys fetch only changed files.', [857, 113, 302, 82], [731, 105, 256, 101]),
          h('PocketBase', 'PocketBase runs accounts, the API and live sync, with the rules in JS hooks and Go middleware.', [233, 223, 302, 82], [199, 236, 256, 101]),
          h('Live sync', 'Rolls, HP and the DM’s turn order reach every seat at the table through PocketBase realtime.', [545, 223, 302, 82], [465, 236, 256, 101]),
          h('D&D Beyond sync', 'A server hook fetches characters from D&D Beyond and caches each answer for 60 seconds.', [857, 223, 302, 82], [731, 236, 256, 101]),
          h('SRD data tools', 'Python tools build the item list and both monster books from SRD 5.1 and 5.2 data, checked by a test.', [233, 333, 302, 82], [199, 367, 256, 101]),
          h('Access rules', 'Access rules set who reads or writes each record. Sharing is read-only; players see only their table.', [545, 333, 302, 82], [465, 367, 256, 101]),
          h('Daily backups', 'PocketBase backs up daily at 10:00 UTC and keeps 3; the server keeps copies for 14 days.', [857, 333, 302, 82], [731, 367, 256, 101]),
          h('AppInfra deploy', 'Each push builds an arm64 Docker image; AppInfra runs it behind Caddy on Hetzner.', [233, 442, 302, 82], [199, 499, 256, 101]),
          h('Staging first', 'Live only takes an image that fully passed staging: tests, build, deploy and a health check.', [545, 442, 302, 82], [465, 499, 256, 101]),
          h('Strict CSP', 'The CSP allows only the app’s own scripts. Fonts, three.js and art are self-hosted.', [857, 442, 302, 82], [731, 499, 256, 101]),
          h('Claude builders', 'Claude builder chats write the code, up to six at once, never on the same files.', [233, 552, 302, 82], [199, 630, 256, 101]),
          h('Evidence gate', 'Every job passes tools/verify.sh: the tests for its area plus screenshots, before it counts as done.', [545, 552, 302, 82], [465, 630, 256, 101]),
          h('AI art pipeline', 'Painted tokens, props and effects come from an AI art pipeline with a QA step. More are coming.', [857, 552, 302, 82], [731, 630, 256, 101]),
        ],
      },
      {
        id: 'timeline',
        title: 'Timeline',
        fileIndex: 1,
        lead: '9 weeks, built part-time: claude.ai sheet prototypes in early October, the web app live on 22 Oct, then the DM screen, the monster book, map mode and the DM journal. Public beta now, and still shipping.',
        hotspots: [
          h('Early Oct', 'The first character sheets were claude.ai prototypes, eleven versions in all.', [32, 253, 196, 118], [64, 150, 436, 74]),
          h('22 Oct', 'First commits and live the same day: 3D dice, dice sets, auto deploys. Server and domain set up the day before.', [150, 431, 196, 96], [64, 279, 436, 74]),
          h('23 Oct', 'One day after launch: five themes in light and dark, party sharing and offline play.', [267, 253, 196, 118], [64, 408, 436, 74]),
          h('29 Oct', 'The DM screen arrived, with shared table rolls.', [385, 431, 196, 96], [64, 537, 436, 74]),
          h('10 Nov', 'Enemies joined the DM screen, with the SRD monster book for 2014 and 2024.', [502, 275, 196, 96], [64, 666, 436, 74]),
          h('19 Nov', 'Map mode made the table’s tablet a battle map.', [620, 431, 196, 96], [560, 150, 436, 74]),
          h('25 Nov', 'The DM got a session journal.', [737, 297, 196, 74], [560, 322, 436, 74]),
          h('27 Nov', 'The claude.ai sheets were retired. Everything runs in the web app now.', [855, 431, 196, 96], [560, 494, 436, 74]),
          h('Now', 'Public beta now, with eight looks, over 1,300 art assets, and still shipping.', [972, 253, 196, 118], [560, 666, 436, 74]),
        ],
      },
    ],
  ),
};

const GARDENLAYER: Deck = {
  prefix: 'gl',
  name: 'GardenLayer',
  snapshot: '4 Dec 2026',
  defaultTheme: 'light',
  slides: withHeader(
    h('Who does what', `${ROLE_ME} Claude agents write the code.`, [705, 29, 463, 33], [594, 27, 402, 30]),
    [
      {
        id: 'overview',
        title: 'Overview',
        fileIndex: 0,
        lead: 'Plan every layer before you dig. GardenLayer is a permaculture design platform: draw your land on a real map, place trees, beds and rows, and follow every plant from idea to harvest. Invite-only alpha, desktop-first, 9 weeks, built part-time.',
        hotspots: [
          h('Map editor', 'The map editor runs on MapLibre: draw beds, rows and trees on real map tiles, then share the design with a role per person.', [32, 212, 374, 209], [28, 200, 477, 169]),
          h('Drone mapping', 'Drone photos land on the map, stitched into one layer. The flight planner plans the next one.', [420, 212, 374, 209], [519, 200, 477, 169]),
          h('Plants', 'Each plant moves from idea to planned, bought and planted, and an AI helps you choose.', [32, 435, 374, 209], [28, 383, 477, 169]),
          h('Harvest', 'The harvest calendar shows what is coming; logs show what the garden gives back.', [420, 435, 374, 209], [519, 383, 477, 169]),
          h('Live, invite-only alpha', 'Live at gardenlayer.com as an invite-only alpha. Built desktop-first, because designing land needs a big screen. Every change lands on staging first.', [818, 104, 350, 174], [28, 566, 340, 174]),
          h('Why I built it', 'Built for my own land at La Poterie and for working with my permaculture designer. My main product, built for the long run.', [818, 292, 350, 351], [382, 566, 614, 174]),
        ],
      },
      {
        id: 'build',
        title: 'Build process',
        fileIndex: 2,
        lead: 'Roadmap, plan, build, two risk lanes, ship: a Coordinator, a Feedback chat and a Figma design hub feed the build agents; sensitive work gets a spec, an independent review and my choice; only the Merge chat opens PRs; I QA-test every batch on staging. The person icons mark where I decide.',
        hotspots: [
          h('PROJECT-BRIEF.md', 'The build brief and roadmap: goals, decisions, data sources, phases, ideas and open questions.', [297, 96, 172, 42], [490, 92, 165, 41]),
          h('TODO.md', 'The one to-do list. The Coordinator owns its plan; only the Merge chat logs what shipped.', [493, 96, 140, 42], [676, 92, 135, 41]),
          h('LAUNCH-PLAN.md', 'Risks accepted until the public launch, and the work postponed until then.', [657, 96, 156, 42], [832, 92, 150, 41]),
          h('Milestone review', 'After a batch with two or more tier 3 jobs, a review of just the changed code: Fix now, Next batch or Leave.', [1004, 96, 148, 42], [194, 141, 143, 41]),
          h('Coordinator', 'Owns the roadmap, TODO.md’s plan and every start prompt. Never builds or merges; bundles related jobs into one builder chat.', [32, 189, 214, 104], [28, 232, 180, 107]),
          h('Feedback chat', 'My one rolling chat while I use the app: each remark gets an ack and its smallest useful build.', [32, 305, 214, 104], [28, 351, 180, 107]),
          h('Design hub', 'New features are designed first in the GardenLayer board in Figma, through the Figma connector, then handed to builders.', [32, 421, 214, 104], [28, 470, 180, 107]),
          h('Builders', 'One branch per job. Builders never open PRs: a Ready: issue hands it to the Merge chat.', [276, 189, 246, 336], [238, 232, 206, 345]),
          h('Build agents', 'Up to six build agents run in parallel, only on slices that share no files, so work never collides.', [292, 243, 214, 31], [252, 280, 178, 26]),
          h('Evidence gate', 'Every Ready: issue ends with a Verified: block: what was tested and how, what is not verified, and 2 to 4 screenshots for visual changes.', [292, 326, 214, 88], [252, 356, 178, 100]),
          h('Fast lane', 'Tier 1 (small, inline) and tier 2 (UI, texts, docs, features away from sign-in and data): design rules, state tests and 2 to 4 screenshots.', [552, 189, 345, 125], [474, 232, 290, 116]),
          h('Checks', 'Fast-lane work still follows the design rules, passes state tests and ships 2 to 4 screenshots.', [568, 267, 313, 33], [488, 302, 262, 33]),
          h('Guarded lane', 'Tier 3: sign-in, permissions, the data model, stored data, money, backups and deploy. Merged alone, after an independent review.', [552, 326, 345, 199], [474, 360, 290, 217]),
          h('Spec and review', 'gl-spec writes a short spec; a fresh gl-review agent reviews the spec before anything is built.', [568, 402, 132, 36], [488, 447, 262, 35]),
          h('I pick the options', 'Hard-to-undo choices (data model, URLs, accounts) come to me as options; I pick before anything is built.', [568, 445, 313, 36], [488, 531, 262, 35]),
          h('Merge chat', 'Builds batch PRs from every ready-to-merge issue, runs local CI and merges when green, pinned to the tested head. Scheduled merges run between 07:00 and 23:00 Paris time.', [927, 189, 241, 139], [794, 232, 202, 160]),
          h('QA on staging', 'Automated screenshot runs cover phone and laptop, light and dark; I hand-check what needs a person, then click “Promote to live”.', [927, 340, 241, 74], [794, 404, 202, 70]),
          h('Live', 'After my QA, “Promote to live” ships the same tested images to gardenlayer.com. Rollback promotes the last sha.', [927, 426, 241, 99], [794, 486, 202, 91]),
          h('Learning loop', 'Every bug that reached staging or live gets a regression label. A pattern in 2+ PRs becomes a rule; the weekly checks review proposes new and removed rules and I OK the list.', [206, 551, 789, 40], [152, 603, 721, 38]),
          h('CLAUDE.md', 'Read first by every chat: stakes, how work ships and the standing rules.', [176, 613, 151, 42], [194, 661, 145, 41]),
          h('CHAT-WORKFLOW.md', 'Every chat role: Coordinator, builder, Feedback, Merge, reviews and the morning check-in.', [335, 613, 154, 42], [346, 661, 148, 41]),
          h('PIPELINE.md', 'gl-spec, gl-build and gl-review: the three agents that handle sensitive work.', [833, 613, 121, 42], [823, 661, 117, 41]),
        ],
      },
      {
        id: 'design',
        title: 'Design',
        fileIndex: 3,
        lead: 'I come up with the concepts and brand direction, iterate styles quickly with Figma MCP, lock in the brand identity and design system, and use AI-assisted designs for UX, user flows and customer journeys. The day theme and the Humus night theme side by side.',
        hotspots: [
          h('Concepts & brand direction', 'I come up with the concepts and brand direction: a warm, Solarpunk-bold palette with cream Day and Humus Night themes.', [32, 129, 380, 121], [28, 121, 235, 113]),
          h('Style iteration with Figma MCP', "I use Figma's MCP to quickly explore and iterate different visual styles directly on the Figma canvas.", [32, 260, 380, 121], [273, 121, 235, 96]),
          h('Brand identity & design system', 'I pick the final brand identity and build the design system: logo, pigments, typography, custom icons and DESIGN-PRINCIPLES.md.', [32, 391, 380, 121], [517, 121, 235, 96]),
          h('AI-assisted UX & user flows', 'AI-assisted designs for the UX, user flows and customer journey, turning the design system into real screens before builders code them.', [32, 522, 380, 121], [762, 121, 235, 96]),
          h('Light: cream and pigments', 'The day theme: leaf, sunflower, terracotta and sky on cream, with near-black green for the text.', [436, 131, 358, 512], [28, 275, 476, 465]),
          h('Dark: Humus night', 'The Humus night theme: the same pigments on deep green, with a night version of every icon.', [810, 131, 358, 512], [520, 275, 476, 465]),
        ],
      },
      {
        id: 'tech',
        title: 'Tech stack',
        fileIndex: 4,
        lead: 'Front end: SvelteKit + TypeScript with a MapLibre map editor. Back end: Better Auth, a Python terrain worker and one access check per write. Data: Drizzle + PostGIS. Infra: a Hetzner Arm server, staging then promote. AI workflow: Claude build agents, design in Figma and an evidence gate.',
        hotspots: [
          h('SvelteKit + TypeScript', 'The app is SvelteKit with TypeScript, from the map editor to the settings pages.', [234, 114, 301, 80], [200, 106, 255, 99]),
          h('MapLibre editor', 'The map editor runs on MapLibre: real map tiles, drawing tools and an undo history.', [545, 114, 301, 80], [465, 106, 255, 99]),
          h('Save queue', 'The editor keeps its own copy of the design and a save queue, so edits feel instant.', [857, 114, 301, 80], [731, 106, 255, 99]),
          h('Better Auth', 'Sign-in and sessions run on Better Auth; every request then runs the same chain of hooks.', [234, 224, 301, 80], [200, 237, 255, 99]),
          h('Terrain worker', 'A Python worker runs the heavy geo jobs, like terrain and water flow, queued in Postgres.', [545, 224, 301, 80], [465, 237, 255, 99]),
          h('One check per write', 'Every write passes one access check: role, version and change log, in one transaction.', [857, 224, 301, 80], [731, 237, 255, 99]),
          h('Drizzle + PostGIS', 'Drizzle gives typed queries; PostGIS stores every boundary, bed and tree as real geometry.', [234, 334, 301, 80], [200, 368, 255, 99]),
          h('Drone map layers', 'Stitched drone photos import as one map layer, placed accurately on the land.', [545, 334, 301, 80], [465, 368, 255, 99]),
          h('Calendar feed', 'Subscribe to or export the harvest calendar.', [857, 334, 301, 80], [731, 368, 255, 99]),
          h('Hetzner Arm server', 'GardenLayer runs on a Hetzner Arm server.', [234, 443, 301, 80], [200, 500, 255, 99]),
          h('Staging, then promote', 'Every change lands on staging first. “Promote to live” ships the same tested images.', [545, 443, 301, 80], [465, 500, 255, 99]),
          h('One-step rollback', 'A rollback promotes the previous version, so a bad release is undone in one step.', [857, 443, 301, 80], [731, 500, 255, 99]),
          h('Claude build agents', 'Up to six build agents run in parallel, only on slices that share no files.', [234, 553, 301, 80], [200, 631, 255, 99]),
          h('Designed in Figma', 'New features are designed first in the GardenLayer board in Figma, through the Figma connector, then handed to builders.', [545, 553, 301, 80], [465, 631, 255, 99]),
          h('Evidence gate', 'Every Ready: issue ends with a Verified: block: what was tested and how, with screenshots.', [857, 553, 301, 80], [731, 631, 255, 99]),
        ],
      },
      {
        id: 'timeline',
        title: 'Timeline',
        fileIndex: 1,
        lead: '9 weeks, built part-time: first prototypes in early October, server, domains and first commits on 20 Oct, the invite-only alpha on 23 Oct, then the plant database, stitched drone maps, the calendar feed and the drone flight planner.',
        hotspots: [
          h('Early Oct', 'The idea, and the first prototypes of the app.', [32, 298, 196, 72], [64, 148, 436, 73]),
          h('20 Oct', 'Server and domain names set up, and the first commits.', [136, 430, 196, 72], [64, 267, 436, 73]),
          h('21 Oct', 'Design mode on the map, terrain and water flow, and the drone photo of La Poterie.', [241, 235, 196, 135], [64, 386, 436, 95]),
          h('22 Oct', 'An AI assistant joined the app.', [345, 430, 196, 72], [64, 526, 436, 73]),
          h('23 Oct', 'A landing page, a try-out without an account, staging then live releases, and the invite-only alpha.', [450, 235, 196, 135], [64, 645, 436, 95]),
          h('30 Oct', 'The plant database, with an AI planting helper.', [554, 430, 196, 93], [560, 148, 436, 73]),
          h('11 Nov', 'Stitched drone maps import as one map layer.', [659, 277, 196, 93], [560, 278, 436, 73]),
          h('29 Nov', 'The harvest calendar became a calendar feed you can subscribe to or export.', [763, 430, 196, 93], [560, 408, 436, 73]),
          h('1 Dec', 'A drone flight planner, and a free trial.', [868, 277, 196, 93], [560, 537, 436, 73]),
          h('Now', 'Invite-only alpha, and still shipping.', [972, 430, 196, 93], [560, 667, 436, 73]),
        ],
      },
    ],
  ),
};

const EV_SHORTLIST: Deck = {
  prefix: 'ev',
  name: 'EV Shortlist',
  snapshot: '3 Dec 2026',
  slides: withHeader(
    h('Who does what', `${ROLE} Claude and Gemini agents write the code, in Claude Code and Google Antigravity.`, [672, 30, 488, 34], [545, 30, 439, 34]),
    [
      {
        id: 'overview',
        title: 'Overview',
        lead: 'Find an electric car that actually fits your trips. EV Shortlist is a free, independent finder for used electric cars: real-world range, charging speed and used prices per country, each with its source. A working prototype on staging.',
        hotspots: [
          h('Hero finder', 'The hero finder: set a budget, your furthest trip and how you charge, and the list of matching cars updates as you go.', [40, 204, 500, 313], [40, 200, 440, 275]),
          h('Explore the catalogue', 'Browse every EV from model down to variant, filter on what matters and open any car’s page.', [556, 204, 244, 72], [496, 200, 488, 63]),
          h('Range and charging', 'Winter and mild range in real kilometres, and charging as kilometres added per 10 minutes, each with source and confidence.', [556, 284, 244, 72], [496, 271, 488, 63]),
          h('Used prices per country', 'Price bands for 7 launch countries (NL, BE, DE, FR, ES, IT, UK), with a link to real listings.', [556, 364, 244, 72], [496, 342, 488, 63]),
          h('Compare and shortlist', 'Put up to four cars side by side and save a shortlist to come back to.', [556, 444, 244, 72], [496, 412, 488, 63]),
          h('Every number has a source', 'Each figure traces to a fact with its source, date, confidence and licence, from 7 open data sources. Estimates are labelled.', [40, 533, 374, 103], [40, 491, 466, 76]),
          h('A finder, not a marketplace', 'EV Shortlist sells nothing. Once you know which car fits, it points you to real listings.', [426, 533, 374, 103], [518, 491, 466, 76]),
          h('Working prototype', "The code is open source; the app isn't public yet. Menno walks the launch checklist and approves the three launch guides first.", [830, 90, 330, 127], [40, 583, 227, 145]),
          h('301 PRs merged', 'Merged pull requests in the EV Shortlist repo, each reviewed by a fresh agent before it landed.', [830, 229, 330, 127], [279, 583, 227, 145]),
          h('90 decisions logged', 'Every product and tech choice sits in DECISIONS.md with its date and reason, so no chat re-argues it.', [830, 369, 330, 127], [518, 583, 227, 145]),
          h('419 EVs', 'Variants on staging, each with range, charging and price figures that trace back to a source.', [830, 508, 330, 127], [757, 583, 227, 145]),
        ],
      },
      {
        id: 'build',
        title: 'Build process',
        lead: 'Roadmap, plan, build, review, ship: one coordinator chat owns the board, throwaway batch chats each take one task, a fresh agent reviews every PR against REVIEW.md, and Menno QA-tests on staging and makes the launch call.',
        hotspots: [
          h('Roadmap and strategy', 'Menno sets the goals and the order. Agents decide the small things themselves and log them; only money, launch, brand and scope questions come to him.', [40, 88, 1120, 66], [40, 88, 944, 100]),
          h('ROADMAP.md', 'Phases with a status each; right now the public launch go/no-go is the active one.', [290, 100, 190, 42], [56, 134, 219, 42]),
          h('QUESTIONS.md', 'Questions only Menno can answer, each with a recommended option, so agents keep working.', [494, 100, 190, 42], [287, 134, 219, 42]),
          h('DECISIONS.md', 'Every logged decision, with its date and reason.', [698, 100, 210, 42], [518, 134, 219, 42]),
          h('BOARD.md', 'The board the coordinator owns: what is queued, running and done.', [922, 100, 190, 42], [749, 134, 219, 42]),
          h('Coordinator', 'The one long-lived chat: owns BOARD.md and the briefs, starts batches with /start-batch, merges reviewed PRs, never builds.', [40, 188, 220, 104], [40, 222, 180, 111]),
          h('Workstreams', 'Work is split into lanes: WS1 data pipeline, WS2 web app, WS3 catalogue, WS4 infra, plus UX. Each lane has its own start file and inbox.', [40, 304, 220, 104], [40, 345, 180, 111]),
          h('Design hub', 'Screens are designed in the Figma Designer Hub before they are built. Illustrations are made with Gemini’s Nano Banana.', [40, 420, 220, 104], [40, 469, 180, 111]),
          h('Batch chats', 'Each task gets a throwaway batch chat: one task, one branch, one PR. Claude Code and Gemini in Google Antigravity both run them.', [290, 188, 250, 336], [240, 222, 210, 358]),
          h('Build agents', 'Several batch chats run side by side, each in a fresh session on its own task and branch.', [306, 264, 215, 30], [256, 314, 174, 24]),
          h('Verified: line', 'Every commit ends with Verified: and how: end-to-end flows, screenshots or a release diff. Leaving it out is not allowed.', [306, 312, 218, 92], [256, 352, 178, 104]),
          h('Loop guard', 'When a fix fails three rounds in a row, the chat stops, writes down what it tried and hands it to the coordinator instead of looping.', [306, 416, 218, 92], [256, 468, 178, 104]),
          h('Fresh review', '/fresh-review starts an agent that never saw the build. No one merges unreviewed work, their own PRs included. After 3 fix rounds the coordinator steps in.', [570, 188, 330, 206], [480, 222, 270, 206]),
          h('REVIEW.md checklist', 'Reviewers read REVIEW.md from main, so a PR can’t change the rules it is judged by. Only the checks the diff triggers run, each with evidence.', [586, 268, 298, 34], [496, 302, 238, 34]),
          h('Connected-code check', 'The reviewer checks callers outside the diff and rates findings from must-fix to pre-existing.', [586, 310, 298, 34], [496, 344, 238, 34]),
          h('Gate files in their own PR', 'CI, REVIEW.md, AGENTS.md and test config get their own PR; gate-guard blocks mixed ones.', [586, 352, 298, 34], [496, 386, 238, 34]),
          h('Screen check', 'Any change people can see gets screenshots at phone and laptop width in both themes, plus an axe accessibility scan against WCAG 2.2 AA.', [570, 406, 330, 118], [480, 440, 270, 140]),
          h('Merge', '/merge-pr merges only on green CI for the reviewed commit. Each merge goes to staging.', [930, 188, 230, 93], [780, 222, 204, 100]),
          h('QA on staging', 'Menno walks each batch on staging.evshortlist.com and reports issues; a QA chat runs launch reviews.', [930, 299, 230, 93], [780, 340, 204, 100]),
          h('Launch go/no-go', 'The public launch waits for Menno’s go, after a final QA walk and his OK on the launch guides.', [930, 410, 230, 114], [780, 458, 204, 122]),
          h('Learning loop', 'Every bug found after a merge gets a row in rules.md plus a test, CI job or REVIEW.md item that would have caught it. Each phase closes with a retro.', [40, 540, 1120, 40], [40, 594, 944, 40]),
          h('AGENTS.md', 'Read first by every agent: the repo map, engineering rules and how a change ships.', [170, 594, 157, 46], [160, 648, 268, 40]),
          h('GEMINI.md', 'Maps the Claude-era mechanics to Antigravity rules and slash workflows such as /merge-pr.', [337, 594, 157, 46], [438, 648, 268, 40]),
          h('REVIEW.md', 'The reviewer’s checklist. Each row names the incident that added it.', [503, 594, 157, 46], [716, 648, 268, 40]),
          h('rules.md', 'Every rule with the miss that created it. Rules that never fire get pruned each phase.', [670, 594, 157, 46], [160, 692, 268, 40]),
          h('CHATS.md', 'Every chat with its purpose and link, so any change traces back to the session that made it.', [837, 594, 157, 46], [438, 692, 268, 40]),
          h('process/README.md', 'The one process doc: decide, don’t ask; verify and learn; the product bar.', [1003, 594, 157, 46], [716, 692, 268, 40]),
        ],
      },
      {
        id: 'design',
        title: 'Design',
        lead: 'I come up with the concepts and brand direction, iterate styles quickly with Figma MCP, lock in the brand identity and design system, and use AI-assisted designs for UX, user flows and customer journeys. Nordic Daylight and Obsidian Graphite.',
        hotspots: [
          h('Concepts & brand direction', 'I come up with the concepts and brand direction: a calm Nordic light theme and graphite dark theme, both colour-blind safe.', [40, 118, 370, 120], [40, 118, 340, 144]),
          h('Style iteration with Figma MCP', "I use Figma's MCP to quickly explore and iterate different visual styles directly on the Figma canvas.", [40, 250, 370, 120], [40, 274, 340, 144]),
          h('Brand identity & design system', 'I pick the final brand identity and build the design system: wordmark, colours, Atkinson Hyperlegible type, EV symbols and tokens.json.', [40, 383, 370, 120], [40, 429, 340, 144]),
          h('AI-assisted UX & user flows', 'AI-assisted designs for the UX, user flows and customer journey, turning the design system into real screens before builders code them.', [40, 515, 370, 120], [40, 585, 340, 144]),
          h('Logo', 'The wordmark is outlined Bitter ExtraBold. The V of EV is a tick, with a sunflower sun above it.', [440, 118, 354, 253], [410, 118, 281, 299]),
          h('Colours', 'Light: Nordic Daylight. Dark: Obsidian Graphite. Both meet WCAG 2.2 AA contrast.', [806, 118, 354, 253], [703, 118, 281, 299]),
          h('Type', 'Atkinson Hyperlegible is made for low-vision readers. Both fonts are self-hosted.', [440, 383, 354, 253], [410, 429, 281, 299]),
          h('Symbols', 'A custom symbol set for EV terms: range, fast charging, plug types, battery health and voltage.', [806, 383, 354, 253], [703, 429, 281, 299]),
        ],
      },
      {
        id: 'tech',
        title: 'Tech stack',
        lead: 'In the browser: Next.js 16 and React 19 with Ariakit and a strict content security policy. Data pipeline: Python jobs that build numbered, QA-gated data releases against one JSON Schema. Hosting: Hetzner Arm and Caddy, with guarded checks.',
        hotspots: [
          h('Next.js 16 + React 19', 'Server-rendered pages keep the first load under 200 KB on the landing page and Explore.', [260, 106, 287, 142], [220, 106, 241, 173]),
          h('Ariakit', 'Keyboard and screen-reader support for the hero brand picker and menus.', [559, 106, 287, 142], [473, 106, 241, 173]),
          h('Strict CSP, own fonts', 'Fonts and assets come from EV Shortlist’s own origin, so the security policy can stay strict.', [857, 106, 287, 142], [727, 106, 241, 173]),
          h('Python pipeline', 'One command fetches every open source, normalises it, builds a release and runs QA.', [260, 292, 287, 142], [220, 323, 241, 173]),
          h('Numbered releases', 'A release ships only if the catalogue changed and blocking QA passed; rollback is one command.', [559, 292, 287, 142], [473, 323, 241, 173]),
          h('JSON Schema', 'Every record follows one schema: make, model, generation, variant, market variant and fact.', [857, 292, 287, 142], [727, 323, 241, 173]),
          h('7 open data sources', 'Every number traces to a fact with source, date, confidence and licence. Estimates are labelled.', [260, 477, 287, 142], [220, 539, 241, 173]),
          h('Hetzner Arm + Caddy', 'CI builds arm64 images and deploys staging to the AppInfra server behind Caddy.', [559, 477, 287, 142], [473, 539, 241, 173]),
          h('Guarded checks', 'CI, REVIEW.md, tests and QA thresholds change only in their own PR, so no feature can weaken its checks.', [857, 477, 287, 142], [727, 539, 241, 173]),
        ],
      },
    ],
  ),
};

export const DECKS: Partial<Record<StationId, Deck>> = {
  dnd: DUNGEON_TRACKER,
  garden: GARDENLAYER,
  ev: EV_SHORTLIST,
};
