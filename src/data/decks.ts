import type { StationId } from './stations';

/**
 * Interactive slide decks shown in the "Slides" tab of a project popup.
 *
 * Source designs: the "Portfolio website slides" section in each project's Figma file
 * (Dungeon Tracker file YW7SgtMdRKfDmxVHpqp2jM, node 90:4469; GardenLayer board
 * X7HUDVXLlvu6c02vat1cOI, node 94:8321). Each slide is exported as SVG in 16:9 (1200 × 675)
 * and 4:3 (1024 × 768), Day and Night, into `src/assets/slides/`, then minified with svgo
 * (floatPrecision 1) and screenshots re-encoded as WebP.
 *
 * Hotspot rectangles are in Figma frame pixels: [x, y, width, height]. Tooltip text matches
 * each element's "Tooltip:" annotation in Figma. Numbers are a snapshot from 3 Dec 2026.
 */

export type Ratio = '169' | '43';
export type Rect = [number, number, number, number];

export interface Hotspot {
  label: string;
  tip: string;
  r169: Rect;
  r43: Rect;
}

export interface Slide {
  id: string;
  title: string;
  /** One-line summary for screen readers and the phone layout. */
  lead: string;
  hotspots: Hotspot[];
}

export interface Deck {
  /** File prefix in src/assets/slides, e.g. "dt" → dt-169-day-1.svg */
  prefix: string;
  name: string;
  snapshot: string;
  slides: Slide[];
}

const urls = import.meta.glob('../assets/slides/*.svg', { eager: true, query: '?url', import: 'default' }) as Record<
  string,
  string
>;

export function slideUrl(prefix: string, ratio: Ratio, theme: 'day' | 'night', index: number): string {
  return urls[`../assets/slides/${prefix}-${ratio}-${theme}-${index + 1}.svg`];
}

const h = (label: string, tip: string, r169: Rect, r43: Rect): Hotspot => ({ label, tip, r169, r43 });

const HEADER_TIP = 'Menno designs the process, makes every decision and tests the app. Claude agents write the code.';

const DUNGEON_TRACKER: Deck = {
  prefix: 'dt',
  name: 'Dungeon Tracker',
  snapshot: '3 Dec 2026',
  slides: [
    {
      id: 'what-it-is',
      title: 'What it is',
      lead: 'Your character, ready at the table. A companion to D&D Beyond for players and DMs: the character sheet, the DM screen and a shared map, live at the table and fine offline.',
      hotspots: [
        h('Menno decides & tests · AI writes code', HEADER_TIP, [904, 28, 264, 36], [758, 27, 238, 34]),
        h('Character sheet', 'The sheet engine is plain JavaScript. Saves, rolls and moves sync live to everyone at the table.', [32, 224, 728, 128], [28, 185, 315, 413]),
        h('DM screen', 'The DM runs the fight from one screen: party, enemies, the Monster book, a journal and the campaign picture.', [32, 366, 728, 128], [355, 185, 315, 413]),
        h('Map mode', 'Map mode turns a tablet on the table into a shared battle map.', [32, 507, 728, 128], [681, 185, 315, 413]),
        h('Live at dungeontracker.com', 'Live at dungeontracker.com; every change is tested on staging.dungeontracker.com first.', [788, 110, 380, 123], [28, 616, 234, 116]),
        h('123 pull requests merged', 'Every merged pull request passed tests and screenshots first.', [788, 245, 380, 122], [274, 616, 233, 122]),
        h('469 issues closed', 'Issues are the to-do list: jobs, Ready: hand-offs and logged misses.', [788, 379, 380, 122], [519, 616, 233, 122]),
      ],
    },
    {
      id: 'how-it-gets-built',
      title: 'How it gets built',
      lead: 'Plan, build, two risk lanes, ship: separate AI chats with fixed roles, with Menno deciding direction and signing off anything sensitive, and a learning loop that turns missed bugs into rules.',
      hotspots: [
        h('Menno sets the direction', 'Menno decides what Dungeon Tracker becomes next; Claude never builds its own ideas unasked.', [317, 100, 140, 47], [467, 94, 140, 47]),
        h('Shipped work', 'When a batch lands, the planning hub reads the closed Ready: issues and refreshes the to-do list.', [908, 100, 243, 47], [44, 149, 243, 47]),
        h('Coordinator', 'The planning hub: owns claude/todo.md and claude/roadmap.md and writes the start prompt for every builder chat. Never builds.', [32, 203, 213, 177], [28, 249, 176, 186]),
        h('Feedback hub', 'One rolling chat where Menno drops what he notices while testing; small fixes happen there, the rest becomes jobs.', [32, 414, 213, 89], [28, 469, 176, 82]),
        h('Builders', 'Each builder chat works on its own branch from the latest staging and runs only the tests for its area. At most three at once, never two on the same files.', [277, 203, 244, 300], [234, 249, 211, 302]),
        h('Evidence gate', 'npm run check and tools/verify.sh with the tests for its area, plus screenshots, before a job counts as done.', [293, 312, 212, 50], [248, 378, 183, 48]),
        h('Fast lane', 'Tier 1: tests, copy, docs and device-only UI. The builder lands it on staging itself, all its branches in one staging push.', [553, 203, 343, 90], [475, 249, 290, 83]),
        h('Guarded lane', 'Tier 2: stored data, sign-in, accounts, permissions, server hooks, migrations, privacy or legal text. Parked with a Ready: issue.', [553, 305, 343, 198], [475, 344, 290, 207]),
        h('Independent review', 'A separate reviewer re-runs the tests and works through REVIEW.md’s checklist. Gemini adds a second review on sensitive changes.', [570, 387, 152, 33], [490, 422, 261, 33]),
        h('Menno: “merge” & “ship it”', 'Nothing sensitive lands without Menno’s explicit “merge”, and nothing goes live without “ship it”.', [570, 427, 310, 31], [490, 504, 261, 31]),
        h('Merge desk', 'The merge chat lands tier 2 work in batches of at most 5 issues: one PR into staging, merged pinned to the tested head.', [928, 203, 239, 178], [795, 249, 202, 189]),
        h('Live', '“Ship it” promotes the same tested image from staging to dungeontracker.com.', [928, 393, 239, 110], [795, 450, 202, 101]),
        h('Learning loop', 'Every bug that escapes is logged with the check that would have caught it. A miss seen twice becomes a rule; rules nobody uses are cut each month. Tightened on 3 Dec 2026 after the AMS paper.', [227, 529, 746, 39], [171, 577, 682, 37]),
        h('CLAUDE.md', 'Read first by every chat: how changes ship, the two lanes and who does what.', [239, 609, 173, 44], [238, 652, 173, 44]),
        h('REVIEW.md', 'What a reviewer checks, the checklist a diff triggers, and the logged misses.', [587, 609, 180, 44], [586, 652, 180, 44]),
        h('ponytail/SKILL.md', 'The smallest change that fully solves the job; nothing nobody asked for.', [923, 609, 168, 44], [428, 704, 168, 44]),
      ],
    },
    {
      id: 'under-the-hood',
      title: 'Under the hood',
      lead: 'On the device: a plain-JavaScript sheet engine that works offline. On the server: PocketBase on Menno’s Hetzner server, staging first. Data and safety: per-record access rules, daily backups and one-line rollbacks.',
      hotspots: [
        h('Offline first', 'A service worker keeps what the page used, so a sheet still opens offline and syncs back later.', [561, 118, 290, 143], [359, 152, 306, 88]),
        h('Who may read and write', 'API rules decide who may read or write each record; players only see their own table.', [260, 482, 290, 143], [44, 590, 306, 88]),
        h('Daily backups', 'PocketBase backs up daily at 10:00 UTC, keeps 3, and the server keeps copies for 14 days.', [561, 482, 290, 143], [359, 590, 306, 88]),
      ],
    },
  ],
};

const GARDENLAYER: Deck = {
  prefix: 'gl',
  name: 'GardenLayer',
  snapshot: '3 Dec 2026',
  slides: [
    {
      id: 'what-it-is',
      title: 'What it is',
      lead: 'Draw your land. Plan every plant. GardenLayer is a permaculture design platform: draw your land on a real map, place trees, beds and rows, and follow every plant from idea to harvest.',
      hotspots: [
        h('Menno decides and tests, AI writes the code', HEADER_TIP, [844, 29, 324, 33], [714, 27, 282, 30]),
        h('Map editor', 'The map editor runs on MapLibre: draw boundaries, beds, rows and trees on real map tiles, with undo and a save queue.', [32, 212, 778, 135], [28, 198, 315, 415]),
        h('Plants', 'Each plant moves through idea, planned, bought, planted and on the land, so the design matches the ground.', [32, 359, 778, 135], [355, 198, 315, 415]),
        h('Harvest', 'Harvests are logged per plant, so the design learns from what actually grows.', [32, 506, 778, 135], [681, 198, 315, 415]),
        h('Live at app.gardenlayer.com', 'Live at app.gardenlayer.com; every change lands on staging.gardenlayer.com first.', [838, 106, 330, 125], [28, 629, 233, 104]),
        h('452 PRs merged', 'Every merged pull request passed local CI and its checks first.', [838, 243, 330, 125], [273, 629, 233, 111]),
        h('843 issues closed', 'Issues hold the work: jobs, Ready: hand-offs, handoffs between chats and regressions.', [838, 380, 330, 125], [518, 629, 233, 111]),
        h('116 database tables', '116 PostGIS tables in eleven areas, built up over 128 migrations.', [838, 516, 330, 125], [763, 629, 233, 111]),
      ],
    },
    {
      id: 'how-it-gets-built',
      title: 'How it gets built',
      lead: 'Plan, build, two risk lanes, ship: a Coordinator, a Feedback chat and a Figma design hub feed builders; sensitive work gets a spec, an independent review and Menno’s choice; only the Merge chat opens PRs.',
      hotspots: [
        h('PROJECT-BRIEF.md', 'The build brief and roadmap: goals, decisions, data sources, phases, future ideas and open questions.', [297, 96, 172, 42], [490, 92, 165, 41]),
        h('TODO.md', 'The one to-do list; the Coordinator owns its plan and only the Merge chat records what a batch shipped.', [493, 96, 140, 42], [676, 92, 135, 41]),
        h('LAUNCH-PLAN.md', 'Risks accepted until the public launch, and the work postponed until then.', [657, 96, 156, 42], [832, 92, 150, 41]),
        h('Milestone review', 'After a batch with two or more tier 3 jobs, a review of only the changed code, ranked Fix now, Next batch or Leave.', [1004, 96, 148, 42], [194, 141, 143, 41]),
        h('Coordinator', 'Owns the roadmap, TODO.md’s plan and every start prompt. Never builds or merges; bundles related jobs into one builder chat.', [32, 189, 214, 104], [28, 232, 180, 107]),
        h('Feedback chat', 'Menno’s one rolling chat while he uses the app: every remark gets a one-line ack and is built at its smallest useful size.', [32, 305, 214, 104], [28, 351, 180, 107]),
        h('Design hub', 'New features are designed first in the GardenLayer board in Figma, through the Figma connector, then handed to builders.', [32, 421, 214, 104], [28, 470, 180, 107]),
        h('Builders', 'One branch per job. Builders never open PRs: they park the branch with a Ready: issue for the Merge chat.', [276, 189, 246, 336], [238, 232, 206, 345]),
        h('Build agents', 'Build agents run in parallel only on slices that share no files, at most 2 at once (the server has limited CPU).', [292, 243, 214, 48], [252, 280, 178, 34]),
        h('Evidence gate', 'Every Ready: issue ends with a Verified: block: what was tested and how, what is not verified, and 2 to 4 screenshots for visual changes.', [292, 301, 214, 100], [252, 364, 178, 96]),
        h('Fast lane', 'Tier 1 (small, inline) and tier 2 (UI, texts, docs, features away from sign-in and data): design rules, state tests and 2 to 4 screenshots.', [552, 189, 345, 84], [474, 232, 290, 76]),
        h('Guarded lane', 'Tier 3: sign-in, permissions, the data model, stored data, money, backups and deploy. Merged in a batch of its own, never without an independent review.', [552, 285, 345, 240], [474, 320, 290, 257]),
        h('Spec + review', 'gl-spec writes a short spec; a fresh gl-review agent reviews the spec before anything is built.', [568, 361, 132, 36], [488, 407, 262, 35]),
        h('Menno picks the options', 'Hard-to-undo choices (data model, URLs, accounts) come to Menno as options; he picks before anything is built.', [568, 404, 313, 36], [488, 491, 262, 35]),
        h('Merge chat', 'Builds batch PRs from every ready-to-merge issue, runs local CI and merges when green, pinned to the tested head. Scheduled merges run between 07:00 and 23:00 Paris time.', [927, 189, 241, 206], [794, 232, 202, 223]),
        h('Live', 'Merges reach staging only. Live is Menno’s “Promote to live”: the same tested images, promoted. Rollback promotes the previous sha.', [927, 407, 241, 118], [794, 467, 202, 110]),
        h('Learning loop', 'Every bug that reached staging or live gets a regression label. A pattern in 2+ PRs becomes a rule; the weekly checks review proposes new and removed rules and Menno OKs the list.', [206, 551, 789, 40], [152, 603, 721, 38]),
        h('CLAUDE.md', 'Read first by every chat: stakes, how work ships and the standing rules.', [176, 613, 151, 42], [194, 661, 145, 41]),
        h('CHAT-WORKFLOW.md', 'Every chat role: Coordinator, builder, Feedback, Merge, reviews and the morning check-in.', [335, 613, 154, 42], [346, 661, 148, 41]),
        h('PIPELINE.md', 'gl-spec, gl-build and gl-review: the agents for sensitive work.', [833, 613, 121, 42], [823, 661, 117, 41]),
      ],
    },
    {
      id: 'under-the-hood',
      title: 'Under the hood',
      lead: 'In the browser: a SvelteKit + TypeScript app with a MapLibre map editor. On the server: Better Auth, a Python terrain worker and a Hetzner Arm server. Data and safety: PostGIS, one access check per write, staging first.',
      hotspots: [
        h('Copy, history, save queue', 'The editor keeps its own copy of the design, an undo history and a save queue, so edits feel instant and saves catch up.', [561, 116, 291, 144], [359, 148, 305, 91]),
        h('Better Auth sign-in', 'Sign-in and sessions run on Better Auth; every request then runs the same chain of 18 hooks.', [260, 302, 291, 144], [44, 369, 305, 91]),
        h('Terrain worker', 'A Python worker does the heavy geo work; its jobs wait in a queue table in Postgres.', [561, 302, 291, 144], [359, 369, 305, 91]),
        h('One check per write', 'Every write goes through an access-checked repo: a role check, a version check (409 on a stale save) and a change-log entry, in one transaction.', [561, 487, 291, 144], [359, 589, 305, 91]),
      ],
    },
  ],
};

export const DECKS: Partial<Record<StationId, Deck>> = {
  dnd: DUNGEON_TRACKER,
  garden: GARDENLAYER,
};
