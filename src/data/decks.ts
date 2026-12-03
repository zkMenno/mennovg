import type { StationId } from './stations';

/**
 * Interactive slide decks: the four tabs of every project popup (Overview, Build process,
 * Design, Tech stack).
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
 * A hotspot can exist in one ratio only. Numbers are a snapshot from 3 Dec 2026.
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
  /** One-line summary for screen readers and the phone layout. */
  lead: string;
  hotspots: Hotspot[];
}

export interface Deck {
  /** File prefix in src/assets/slides, e.g. "dt" → dt-169-day-1.webp */
  prefix: string;
  name: string;
  snapshot: string;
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

const DUNGEON_TRACKER: Deck = {
  prefix: 'dt',
  name: 'Dungeon Tracker',
  snapshot: '3 Dec 2026',
  slides: withHeader(
    h('Who does what', `${ROLE} Claude agents write the code; Gemini gives second opinions.`, [732, 28, 436, 36], [603, 27, 393, 34]),
    [
      {
        id: 'overview',
        title: 'Overview',
        lead: 'Your character, ready at the table. A companion to D&D Beyond for players and DMs: the character sheet, the DM screen and a shared map, live at the table and fine offline.',
        hotspots: [
          h('Character sheet', 'The sheet engine is plain JavaScript. Saves, rolls and moves sync live to everyone at the table.', [32, 224, 728, 128], [28, 185, 315, 413]),
          h('DM screen', 'The DM runs the fight from one screen: party, enemies, the Monster book, a journal and the campaign picture.', [32, 366, 728, 128], [355, 185, 315, 413]),
          h('Map mode', 'Map mode turns a tablet on the table into a shared battle map.', [32, 507, 728, 128], [681, 185, 315, 413]),
          h('Live', 'Live at dungeontracker.com; every change is tested on staging.dungeontracker.com first.', [788, 110, 380, 123], [28, 616, 234, 116]),
          h('123 pull requests', 'Every merged pull request passed tests and screenshots first.', [788, 245, 380, 122], [274, 616, 233, 122]),
          h('469 issues closed', 'Issues are the to-do list: jobs, Ready: hand-offs and logged misses.', [788, 379, 380, 122], [519, 616, 233, 122]),
          h('Two roles', `${ROLE} Claude agents write the code; Gemini gives second opinions.`, [788, 513, 380, 122], [763, 616, 233, 122]),
        ],
      },
      {
        id: 'build',
        title: 'Build process',
        lead: 'Roadmap, plan, build, two risk lanes, ship: a coordinator plans, up to six builder chats work in parallel, a merge desk lands sensitive work in batches, and Menno QA-tests every batch on staging before he says “ship it”.',
        hotspots: [
          h('Menno', 'Menno decides what Dungeon Tracker becomes next; Claude never builds its own ideas unasked.', [316, 100, 140, 47], [467, 94, 140, 47]),
          h('Shipped work', 'When a batch lands, the planning hub reads the closed Ready: issues and refreshes the to-do list.', [908, 100, 243, 47], [44, 149, 243, 47]),
          h('Coordinator', 'The planning hub: owns claude/todo.md and claude/roadmap.md and writes the start prompt for every builder chat. Never builds.', [32, 203, 213, 177], [28, 249, 176, 186]),
          h('Feedback hub', 'One rolling chat where Menno drops what he notices while testing; small fixes happen there, the rest becomes jobs.', [32, 414, 213, 89], [28, 469, 176, 82]),
          h('Fast lane', 'Tier 1: tests, copy, docs and device-only UI. The builder lands it on staging itself, all its branches in one staging push.', [553, 203, 343, 128], [475, 249, 290, 121]),
          h('Guarded lane', 'Tier 2: stored data, sign-in, accounts, permissions, server hooks, migrations, privacy or legal text. Parked with a Ready: issue.', [553, 343, 343, 160], [475, 382, 290, 169]),
          h('Merge desk', 'The merge chat lands tier 2 work in batches of at most 5 issues: one PR into staging, merged pinned to the tested head.', [928, 203, 239, 110], [795, 249, 202, 121]),
          h('QA on staging', 'Every Ready: issue lists 5-minute phone checks. Menno QA-tests the batch on staging.dungeontracker.com and only then says “ship it”.', [928, 325, 239, 78], [795, 382, 202, 76]),
          h('Live', 'After Menno’s QA, “ship it” promotes the same tested image from staging to dungeontracker.com. 123 PRs merged and 469 issues closed so far.', [928, 415, 239, 88], [795, 470, 202, 81]),
          h('Learning loop', 'Every bug that escapes is logged with the check that would have caught it. A miss seen twice becomes a rule; rules nobody uses are cut each month.', [227, 529, 746, 39], [171, 577, 682, 37]),
          h('Builder chats', 'Up to six builder chats run in parallel, never two on the same files, so their work never collides.', [293, 259, 212, 28], [248, 300, 183, 26]),
          h('Evidence gate', 'npm run check and tools/verify.sh with the tests for its area, plus screenshots, before a job counts as done.', [293, 318, 212, 50], [248, 372, 183, 50]),
          h('Checks', 'Fast-lane work still passes its area’s tests and screenshot checks before it lands on staging.', [570, 287, 310, 30], [490, 327, 261, 30]),
          h('Menno: “merge” and “ship it”', 'Nothing sensitive lands without Menno’s explicit “merge”, and nothing goes live without “ship it”.', [570, 465, 310, 31], [490, 542, 261, 31]),
          h('CLAUDE.md', 'Read first by every chat: how changes ship, the two lanes and who does what.', [239, 609, 173, 44], [238, 652, 173, 44]),
          h('REVIEW.md', 'What a reviewer checks, the checklist a diff triggers, and the logged misses.', [587, 609, 180, 44], [586, 652, 180, 44]),
          h('ponytail/SKILL.md', 'The smallest change that fully solves the job; nothing nobody asked for.', [923, 609, 168, 44], [428, 704, 168, 44]),
        ],
      },
      {
        id: 'design',
        title: 'Design',
        lead: 'Menno picks the brand, one Figma file holds the brand and the icon set, every page follows written design principles, and every visual change ships with screenshots.',
        hotspots: [
          h('Menno picks the brand', 'Menno chose the brand: the d20 logo, the Day (chart paper) and Night (at sea) themes and the voice.', [32, 136, 380, 121], [28, 128, 235, 96]),
          h('One Figma file', 'The brand, the icon set drawn for the table and every new screen live in one Figma file, read and written through the Figma connector.', [32, 265, 380, 121], [273, 128, 235, 96]),
          h('Design principles', 'Design principles for every page: the sheet, the DM screen, sign-in, help, legal and the emails.', [32, 394, 380, 121], [517, 128, 235, 96]),
          h('Screenshots as evidence', 'Every visual change ships with screenshots as evidence; Menno reviews them before it lands.', [32, 522, 380, 121], [762, 128, 235, 96]),
          h('Logo', 'A twenty-sided die, in foil copper on the Day theme and foil gold on Night.', [436, 136, 360, 248], [28, 272, 478, 229]),
          h('Themes', 'Sixteen colour roles, each with a Day (chart paper) and a Night (at sea) value.', [808, 136, 360, 248], [518, 272, 478, 229]),
          h('Type', 'One family does the work; mono only where it reads as data, like dice and hit points.', [436, 396, 360, 248], [28, 513, 478, 229]),
          h('Icons', 'A custom icon set drawn for the table and simplified until it reads at 16 px; eight looks built from one system.', [808, 396, 360, 248], [518, 513, 478, 229]),
        ],
      },
      {
        id: 'tech',
        title: 'Tech stack',
        lead: 'On the device: a plain-JavaScript sheet engine that works offline. On the server: PocketBase on Menno’s Hetzner server, staging first. Data and safety: per-record access rules, daily backups and one-line rollbacks.',
        hotspots: [
          h('Offline first', 'A service worker keeps what the page used, so a sheet still opens offline and syncs back later.', [561, 118, 290, 143], [359, 152, 306, 88]),
          h('Who may read and write', 'API rules decide who may read or write each record; players only see their own table.', [260, 482, 290, 143], [44, 590, 306, 88]),
          h('Daily backups', 'PocketBase backs up daily at 10:00 UTC, keeps 3, and the server keeps copies for 14 days.', [561, 482, 290, 143], [359, 590, 306, 88]),
        ],
      },
    ],
  ),
};

const GARDENLAYER: Deck = {
  prefix: 'gl',
  name: 'GardenLayer',
  snapshot: '3 Dec 2026',
  slides: withHeader(
    h('Who does what', `${ROLE} Claude agents write the code.`, [680, 29, 488, 33], [573, 27, 423, 30]),
    [
      {
        id: 'overview',
        title: 'Overview',
        lead: 'Plan every layer before you dig. GardenLayer is a permaculture design platform: draw your land on a real map, place trees, beds and rows, and follow every plant from idea to harvest.',
        hotspots: [
          h('Map editor', 'The map editor runs on MapLibre: draw boundaries, beds, rows and trees on real map tiles, with undo and a save queue.', [32, 212, 778, 135], [28, 198, 315, 415]),
          h('Plants', 'Each plant moves through idea, planned, bought, planted and on the land, so the design matches the ground.', [32, 359, 778, 135], [355, 198, 315, 415]),
          h('Harvest', 'Harvests are logged per plant, so the design learns from what actually grows.', [32, 506, 778, 135], [681, 198, 315, 415]),
          h('Live', 'Live at app.gardenlayer.com; every change lands on staging.gardenlayer.com first.', [838, 106, 330, 125], [28, 629, 233, 104]),
          h('452 PRs merged', 'Every merged pull request passed local CI and its checks first.', [838, 243, 330, 125], [273, 629, 233, 111]),
          h('843 issues closed', 'Issues hold the work: jobs, Ready: hand-offs, handoffs between chats and regressions.', [838, 380, 330, 125], [518, 629, 233, 111]),
          h('116 database tables', '116 PostGIS tables in eleven areas, built up over 128 migrations.', [838, 516, 330, 125], [763, 629, 233, 111]),
        ],
      },
      {
        id: 'build',
        title: 'Build process',
        lead: 'Roadmap, plan, build, two risk lanes, ship: a Coordinator, a Feedback chat and a Figma design hub feed up to six build agents; sensitive work gets a spec, an independent review and Menno’s choice; only the Merge chat opens PRs; Menno QA-tests every batch on staging.',
        hotspots: [
          h('Coordinator', 'Owns the roadmap, TODO.md’s plan and every start prompt. Never builds or merges; bundles related jobs into one builder chat.', [32, 189, 214, 104], [28, 232, 180, 107]),
          h('Feedback chat', 'Menno’s one rolling chat while he uses the app: every remark gets a one-line ack and is built at its smallest useful size.', [32, 305, 214, 104], [28, 351, 180, 107]),
          h('Design hub', 'New features are designed first in the GardenLayer board in Figma, through the Figma connector, then handed to builders.', [32, 421, 214, 104], [28, 470, 180, 107]),
          h('Builders', 'One branch per job. Builders never open PRs: they park the branch with a Ready: issue for the Merge chat.', [276, 189, 246, 336], [238, 232, 206, 345]),
          h('Fast lane', 'Tier 1 (small, inline) and tier 2 (UI, texts, docs, features away from sign-in and data): design rules, state tests and 2 to 4 screenshots.', [552, 189, 345, 125], [474, 232, 290, 116]),
          h('Merge chat', 'Builds batch PRs from every ready-to-merge issue, runs local CI and merges when green, pinned to the tested head. Scheduled merges run between 07:00 and 23:00 Paris time.', [927, 189, 241, 139], [794, 232, 202, 160]),
          h('QA on staging', 'Automated screenshot runs cover phone and laptop, light and dark; Menno hand-checks what needs a person, then clicks “Promote to live”.', [927, 340, 241, 74], [794, 404, 202, 70]),
          h('Live', 'After Menno’s QA, “Promote to live” ships the same tested images to app.gardenlayer.com; rollback promotes the previous sha. 452 PRs merged and 843 issues closed so far.', [927, 426, 241, 99], [794, 486, 202, 91]),
          h('Learning loop', 'Every bug that reached staging or live gets a regression label. A pattern in 2+ PRs becomes a rule; the weekly checks review proposes new and removed rules and Menno OKs the list.', [206, 551, 789, 40], [152, 603, 721, 38]),
          h('Build agents', 'Up to six build agents run in parallel, only on slices that share no files, so their work never collides.', [292, 243, 214, 31], [252, 280, 178, 26]),
          h('Evidence gate', 'Every Ready: issue ends with a Verified: block: what was tested and how, what is not verified, and 2 to 4 screenshots for visual changes.', [292, 326, 214, 88], [252, 356, 178, 100]),
          h('Checks', 'Fast-lane work still follows the design rules, passes state tests and ships 2 to 4 screenshots as evidence.', [568, 267, 313, 33], [488, 302, 262, 33]),
          h('Spec and review', 'gl-spec writes a short spec; a fresh gl-review agent reviews the spec before anything is built.', [568, 402, 132, 36], [488, 447, 262, 35]),
          h('Menno picks the options', 'Hard-to-undo choices (data model, URLs, accounts) come to Menno as options; he picks before anything is built.', [568, 445, 313, 36], [488, 531, 262, 35]),
          h('PROJECT-BRIEF.md', 'The build brief and roadmap: goals, decisions, data sources, phases, future ideas and open questions.', [297, 96, 172, 42], [490, 92, 165, 41]),
          h('TODO.md', 'The one to-do list; the Coordinator owns its plan and only the Merge chat records what a batch shipped.', [493, 96, 140, 42], [676, 92, 135, 41]),
          h('LAUNCH-PLAN.md', 'Risks accepted until the public launch, and the work postponed until then.', [657, 96, 156, 42], [832, 92, 150, 41]),
          h('Milestone review', 'After a batch with two or more tier 3 jobs, a review of only the changed code, ranked Fix now, Next batch or Leave.', [1004, 96, 148, 42], [194, 141, 143, 41]),
          h('CLAUDE.md', 'Read first by every chat: stakes, how work ships and the standing rules.', [176, 613, 151, 42], [194, 661, 145, 41]),
          h('CHAT-WORKFLOW.md', 'Every chat role: Coordinator, builder, Feedback, Merge, reviews and the morning check-in.', [335, 613, 154, 42], [346, 661, 148, 41]),
          h('PIPELINE.md', 'gl-spec, gl-build and gl-review: the agents for sensitive work.', [833, 613, 121, 42], [823, 661, 117, 41]),
        ],
      },
      {
        id: 'design',
        title: 'Design',
        lead: 'Menno picks the look, features are designed first in the GardenLayer board in Figma, every UI change follows DESIGN-PRINCIPLES.md, and screenshots prove it in light and dark.',
        hotspots: [
          h('Menno picks the look', 'Menno approved the look, the palette and the Humus night theme on 8 Nov 2026; logo and typefaces the same evening.', [32, 127, 380, 122], [28, 119, 235, 113]),
          h('Designed first in Figma', 'New features are designed first in the GardenLayer board in Figma, through the Figma connector, then handed to builders.', [32, 259, 380, 122], [273, 119, 235, 96]),
          h('DESIGN-PRINCIPLES.md', 'The standing design rules every UI change follows, read before any UI work.', [32, 390, 380, 122], [517, 119, 235, 96]),
          h('Screenshots prove it', 'Visual changes ship with automated screenshot runs at phone and laptop width, light and dark where it matters.', [32, 522, 380, 122], [762, 119, 235, 96]),
          h('Logo', 'The layered mark and wordmark, with a light and a dark version.', [436, 127, 360, 252], [28, 273, 478, 229]),
          h('Pigments', 'Leaf, sunflower, terracotta and sky do the shouting; near-black green does the talking by day, Humus night after dark.', [808, 127, 360, 252], [518, 273, 478, 229]),
          h('Type', 'Fraunces Black for headlines, Figtree for everything you read, JetBrains Mono for files and numbers.', [436, 391, 360, 252], [28, 514, 478, 229]),
          h('Icons', 'Spot icons in a day and a night version; shadows are hard and offset, like a screen print.', [808, 391, 360, 252], [518, 514, 478, 229]),
        ],
      },
      {
        id: 'tech',
        title: 'Tech stack',
        lead: 'In the browser: a SvelteKit + TypeScript app with a MapLibre map editor. On the server: Better Auth, a Python terrain worker and a Hetzner Arm server. Data and safety: PostGIS, one access check per write, staging first.',
        hotspots: [
          h('Copy, history, save queue', 'The editor keeps its own copy of the design, an undo history and a save queue, so edits feel instant and saves catch up.', [561, 116, 291, 144], [359, 148, 305, 91]),
          h('Better Auth sign-in', 'Sign-in and sessions run on Better Auth; every request then runs the same chain of 18 hooks.', [260, 302, 291, 144], [44, 369, 305, 91]),
          h('Terrain worker', 'A Python worker does the heavy geo work; its jobs wait in a queue table in Postgres.', [561, 302, 291, 144], [359, 369, 305, 91]),
          h('One check per write', 'Every write goes through an access-checked repo: a role check, a version check (409 on a stale save) and a change-log entry, in one transaction.', [561, 487, 291, 144], [359, 589, 305, 91]),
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
          h('Explore the catalogue', 'Browse every EV from model down to variant, filter on what matters and open a detail page per car.', [556, 204, 244, 72], [496, 200, 488, 63]),
          h('Range and charging', 'Winter and mild range in real kilometres, and charging as kilometres added per 10 minutes, each with source and confidence.', [556, 284, 244, 72], [496, 271, 488, 63]),
          h('Used prices per country', 'Price bands for 7 launch countries (NL, BE, DE, FR, ES, IT, UK), with a link to real listings.', [556, 364, 244, 72], [496, 342, 488, 63]),
          h('Compare and shortlist', 'Put up to four cars side by side and save a shortlist to come back to.', [556, 444, 244, 72], [496, 412, 488, 63]),
          h('Every number has a source', 'Each figure traces to a fact with its source, date, confidence and licence, from 7 open data sources. Estimates are labelled.', [40, 533, 374, 103], [40, 491, 466, 76]),
          h('A finder, not a marketplace', 'EV Shortlist sells nothing. Once you know which car fits, it points you to real listings.', [426, 533, 374, 103], [518, 491, 466, 76]),
          h('Working prototype', 'Not public yet. Menno walks the launch checklist and approves the three launch guides before the go.', [830, 90, 330, 127], [40, 583, 227, 145]),
          h('301 PRs merged', 'Merged pull requests in the EV Shortlist repo, each reviewed by a fresh agent before it landed.', [830, 229, 330, 127], [279, 583, 227, 145]),
          h('90 decisions logged', 'Every product and tech choice sits in DECISIONS.md with its date and reason, so a new chat never re-argues it.', [830, 369, 330, 127], [518, 583, 227, 145]),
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
          h('QUESTIONS.md', 'Questions only Menno can answer, each with a recommended option, so agents keep working meanwhile.', [494, 100, 190, 42], [287, 134, 219, 42]),
          h('DECISIONS.md', 'Every logged decision, with its date and the reason behind it.', [698, 100, 210, 42], [518, 134, 219, 42]),
          h('BOARD.md', 'The board the coordinator owns: what is queued, running and done.', [922, 100, 190, 42], [749, 134, 219, 42]),
          h('Coordinator', 'The one long-lived chat. It owns BOARD.md and the task briefs, starts batch chats with a /start-batch prompt and merges reviewed PRs. It never builds.', [40, 188, 220, 104], [40, 222, 180, 111]),
          h('Workstreams', 'Work is split into lanes: WS1 data pipeline, WS2 web app, WS3 catalogue, WS4 infra, plus UX. Each lane has its own start file and inbox.', [40, 304, 220, 104], [40, 345, 180, 111]),
          h('Design hub', 'Screens are designed in the Figma Designer Hub before they are built. Illustrations are made with Gemini’s Nano Banana.', [40, 420, 220, 104], [40, 469, 180, 111]),
          h('Batch chats', 'Each task gets a throwaway batch chat: one task, one branch, one PR. Claude Code and Gemini in Google Antigravity both run them.', [290, 188, 250, 336], [240, 222, 210, 358]),
          h('Build agents', 'Several batch chats run side by side, each in a fresh session on its own task and branch.', [306, 264, 215, 30], [256, 314, 174, 24]),
          h('Verified: line', 'Every commit ends with Verified: and how: end-to-end flows, screenshots or a release diff. Leaving it out is not allowed.', [306, 312, 218, 92], [256, 352, 178, 104]),
          h('Loop guard', 'When a fix fails three rounds in a row, the chat stops, writes down what it tried and hands it to the coordinator instead of looping.', [306, 416, 218, 92], [256, 468, 178, 104]),
          h('Fresh review', '/fresh-review starts an agent that never saw the build. No one merges unreviewed work, their own PRs included. Up to 3 fix rounds, then the coordinator steps in.', [570, 188, 330, 206], [480, 222, 270, 206]),
          h('REVIEW.md checklist', 'Reviewers read REVIEW.md from main, so a PR can’t change the rules it is judged by. Only the checks the diff triggers run, each with evidence.', [586, 268, 298, 34], [496, 302, 238, 34]),
          h('Connected-code check', 'The reviewer greps callers outside the diff and rates every finding must-fix, should-fix, nit or pre-existing.', [586, 310, 298, 34], [496, 344, 238, 34]),
          h('Gate files in their own PR', 'CI, REVIEW.md, AGENTS.md and test config change only in a separate PR; gate-guard blocks mixed ones.', [586, 352, 298, 34], [496, 386, 238, 34]),
          h('Screen check', 'Any change people can see gets screenshots at phone and laptop width in both themes, plus an axe accessibility scan against WCAG 2.2 AA.', [570, 406, 330, 118], [480, 440, 270, 140]),
          h('Merge', '/merge-pr merges only when CI is green on the reviewed commit. Every merge deploys to staging.', [930, 188, 230, 93], [780, 222, 204, 100]),
          h('QA on staging', 'Menno walks each batch on staging.evshortlist.com and sends back what is off. A QA chat also runs launch reviews against REVIEW.md.', [930, 299, 230, 93], [780, 340, 204, 100]),
          h('Launch go/no-go', 'The public launch waits for Menno’s go, after a final QA walk and his OK on the three launch guides.', [930, 410, 230, 114], [780, 458, 204, 122]),
          h('Learning loop', 'Every bug found after a merge gets a row in rules.md plus a test, CI job or REVIEW.md item that would have caught it. Each phase ends with a retro.', [40, 540, 1120, 40], [40, 594, 944, 40]),
          h('AGENTS.md', 'Read first by every agent: the repo map, engineering rules and how a change ships.', [170, 594, 157, 46], [160, 648, 268, 40]),
          h('GEMINI.md', 'Translates the Claude-era mechanics into Antigravity rules and slash workflows like /start-batch, /fresh-review and /merge-pr.', [337, 594, 157, 46], [438, 648, 268, 40]),
          h('REVIEW.md', 'The reviewer’s checklist. Each row names the incident that added it.', [503, 594, 157, 46], [716, 648, 268, 40]),
          h('rules.md', 'Every rule with the miss that created it. Rules that never fire get pruned each phase.', [670, 594, 157, 46], [160, 692, 268, 40]),
          h('CHATS.md', 'Every chat with its purpose and link, so any change traces back to the session that made it.', [837, 594, 157, 46], [438, 692, 268, 40]),
          h('process/README.md', 'The one process doc: decide, don’t ask; verify and learn; the product bar.', [1003, 594, 157, 46], [716, 692, 268, 40]),
        ],
      },
      {
        id: 'design',
        title: 'Design',
        lead: 'Menno picks the look, new screens start in the Figma Designer Hub, one tokens.json file generates every colour, and screenshots at phone and laptop width prove each change in light and dark.',
        hotspots: [
          h('Menno picks the look', 'Menno chose the direction: a calm Nordic light theme and a graphite dark theme, both built to be colour-blind safe.', [40, 118, 370, 120], [40, 118, 340, 144]),
          h('Designed first in Figma', 'New screens start in the Figma Designer Hub. Illustrations are made with Gemini’s Nano Banana.', [40, 250, 370, 120], [40, 274, 340, 144]),
          h('tokens.json', 'docs/design/tokens.json is the single source; a script turns it into the app’s CSS variables, so Figma and code don’t drift.', [40, 383, 370, 120], [40, 429, 340, 144]),
          h('Screenshots prove it', 'Every visible change gets phone and laptop screenshots in both themes, plus an axe scan for WCAG 2.2 AA.', [40, 515, 370, 120], [40, 585, 340, 144]),
          h('Logo', 'The wordmark is outlined Bitter ExtraBold. The V of EV is a tick, with a sunflower sun above it.', [440, 118, 354, 253], [410, 118, 281, 299]),
          h('Colours', 'Light theme: Nordic Daylight. Dark theme: Obsidian Graphite. Both built for WCAG 2.2 AA contrast.', [806, 118, 354, 253], [703, 118, 281, 299]),
          h('Type', 'Atkinson Hyperlegible was designed for low-vision readers. Both fonts are self-hosted, so nothing calls a third party.', [440, 383, 354, 253], [410, 429, 281, 299]),
          h('Symbols', 'A custom symbol set for EV terms: range, fast charging, plug types, battery health, voltage and more.', [806, 383, 354, 253], [703, 429, 281, 299]),
        ],
      },
      {
        id: 'tech',
        title: 'Tech stack',
        lead: 'In the browser: Next.js 16 and React 19 with Ariakit and a strict content security policy. Data pipeline: Python jobs that build numbered, QA-gated data releases against one JSON Schema. Hosting: Hetzner Arm and Caddy, with guarded checks.',
        hotspots: [
          h('Next.js 16 + React 19', 'Server-rendered pages keep the first load under 200 KB on the landing page and Explore.', [260, 106, 287, 142], [220, 106, 241, 173]),
          h('Ariakit', 'Keyboard and screen-reader support for the hero brand picker and menus.', [559, 106, 287, 142], [473, 106, 241, 173]),
          h('Strict CSP, own fonts', 'Fonts and assets come from EV Shortlist’s own origin, so the content security policy can stay strict.', [857, 106, 287, 142], [727, 106, 241, 173]),
          h('Python pipeline', 'One command fetches every open source, normalises it, builds a release and runs QA.', [260, 292, 287, 142], [220, 323, 241, 173]),
          h('Numbered releases', 'A release ships only if the catalogue changed and blocking QA passed; a bad one rolls back in one command.', [559, 292, 287, 142], [473, 323, 241, 173]),
          h('JSON Schema', 'Every record follows one schema: make, model, generation, variant, market variant and fact.', [857, 292, 287, 142], [727, 323, 241, 173]),
          h('7 open data sources', 'Every number traces to a fact with its source, date, confidence and licence. Estimates are labelled.', [260, 477, 287, 142], [220, 539, 241, 173]),
          h('Hetzner Arm + Caddy', 'CI builds arm64 images and deploys staging to the AppInfra server behind Caddy.', [559, 477, 287, 142], [473, 539, 241, 173]),
          h('Guarded checks', 'CI, REVIEW.md, tests and QA thresholds change only in a separate PR, so a feature can’t weaken its own checks.', [857, 477, 287, 142], [727, 539, 241, 173]),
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
