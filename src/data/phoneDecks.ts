import type { StationId } from './stations';
import type { Rect } from './decks';

/**
 * Phone versions of the project decks (T-037, feedback #95). On phones the 16:9 slide images are
 * unreadable, so each deck is rebuilt as real HTML from this data (rendered by PhoneDeck.tsx).
 *
 * Source of truth: the slide content in decks.ts (lead text and hotspot tooltips) and the slide
 * images as of main @ 593e738, in the first person. Locked values (4 Dec 2026): DT public beta,
 * open source, 9 weeks, up to six builders; GL invite-only alpha, not open source, 9 weeks.
 * "Now" is 4 Dec 2026. The DT timeline has no dated public-beta entry (the old beta date is
 * retired); "public beta" sits in the Now entry and the Live card instead.
 *
 * Crops reuse the existing slide exports: `rect` is in 16:9 Figma frame pixels (1200 x 675),
 * `slide` is the 0-based slide index in decks.ts.
 */

export interface Crop {
  slide: number;
  rect: Rect;
}

export interface Item {
  title: string;
  /** Short line shown inline. */
  text?: string;
  bullets?: string[];
  /** Longer detail (the desktop tooltip), behind a "More" toggle. */
  more?: string;
  /** "Me" badge: a step where I decide. */
  me?: boolean;
  /** Small tag pill, e.g. "Low risk". */
  tag?: string;
  tone?: 'fast' | 'guarded' | 'me';
  /** Sub-items shown as chips inside a step. */
  chips?: Item[];
}

/** `section` renders as a section heading above the block (TL;DR, Features, ...). */
export type Block = { section?: string } & (
  | { kind: 'tldr'; text: string }
  | { kind: 'hero'; title: string; text: string }
  | { kind: 'role'; text: string; more: string }
  | { kind: 'status'; title: string; url: string; badges: string[]; meta: string; more: string }
  | { kind: 'cards'; items: (Item & { crop?: Crop })[] }
  | { kind: 'quote'; title: string; text: string }
  | { kind: 'stats'; items: { value: string; label: string; more: string }[] }
  | { kind: 'timeline'; title: string; items: { date: string; text: string; now?: boolean }[] }
  | { kind: 'flow'; steps: (Item & { stage: string })[] }
  | { kind: 'note'; title: string; text: string; more?: string }
  | { kind: 'docs'; title: string; items: { name: string; text: string }[] }
  | { kind: 'panels'; items: { title: string; text: string; crop: Crop }[] }
  | { kind: 'layers'; items: { name: string; items: { title: string; text: string }[] }[] }
);

export interface PhoneSlide {
  id: string;
  title: string;
  blocks: Block[];
}

export interface PhoneDeckData {
  station: StationId;
  /** File prefix in src/assets/slides, for the crops. */
  prefix: string;
  name: string;
  /** CTA label, e.g. "Open GardenLayer". The href comes from the station's primary link. */
  cta: string;
  /** Show "Open source code ↗" (the station's GitHub link). Open-source decks only. */
  code: boolean;
  slides: PhoneSlide[];
}

const ROLE = 'Me: features, strategy, design, review and QA. AI writes the code.';
const ROLE_MORE = 'I come up with the features, set the strategy and the design, review the work and QA-test every batch on staging.';

const DT: PhoneDeckData = {
  station: 'dnd',
  prefix: 'dt',
  name: 'Dungeon Tracker',
  cta: 'Open Dungeon Tracker',
  code: true,
  slides: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          kind: 'hero', section: 'TL;DR',
          title: 'Your character, ready at the table.',
          text: 'A companion to D&D Beyond for players and DMs: the character sheet, the DM screen and a shared map.\nLive at the table, and right at home in an online campaign.',
        },
        {
          kind: 'status', section: 'Status',
          title: 'Live',
          url: 'dungeontracker.com',
          badges: ['Public beta', 'Mobile-first', 'Open source'],
          meta: '9 weeks, built part-time',
          more: 'Live at dungeontracker.com as a public beta. Built mobile-first, because it lives on a phone at the table. Every change is tested on staging first.',
        },
        {
          kind: 'cards', section: 'Features',
          items: [
            {
              title: 'Character sheet',
              bullets: ['3D dice rolls', '8 looks, light and dark, matching dice', 'HP, spells and rolls saved live'],
              more: 'The sheet engine is plain JavaScript. Rolls, HP and spells save live and sync to everyone at the table.',
            },
            {
              title: 'DM screen',
              bullets: ['Party and enemies with HP and AC', 'SRD monster book, 2014 and 2024', 'Session journal'],
              more: 'The DM runs the fight from one screen: party and enemies, both SRD monster books and a session journal.',
            },
            {
              title: 'Map mode',
              bullets: ['A VTT on the table tablet', 'Painted tokens, props and effects', '1,300+ AI art assets through a pipeline with QA, more on the way'],
              more: 'A tablet on the table becomes a shared battle map. The art comes from an AI pipeline with a QA step.',
            },
            {
              title: 'At the table',
              bullets: ['Characters synced from D&D Beyond', 'Campaigns with party sharing', 'Works offline'],
              more: 'Characters come straight from D&D Beyond. A sheet still opens offline and syncs back later.',
            },
          ],
        },
        {
          kind: 'quote', section: 'Why I built it',
          title: 'Why I built it',
          text: 'As a newer D&D player, I wanted to fix two frustrations at the table:\n\n1. Key combat actions in the official app sat buried behind too many menus.\n2. Running a clean sheet, DM screen, and shared battle map meant juggling separate tools.\n\nWhat started as a custom character sheet grew into a full tabletop companion and my testing ground for multi-agent workflows.',
        },
        { kind: 'role', section: 'My role', text: ROLE, more: `${ROLE_MORE} Claude agents write the code; Gemini gives second opinions.` },
      ],
    },
    {
      id: 'build',
      title: 'Build process',
      blocks: [
        { kind: 'tldr', section: 'TL;DR', text: 'Up to six Claude builders work in parallel. Every change passes an evidence gate and my QA on staging before it goes live.' },
        {
          kind: 'flow', section: 'How a change ships',
          steps: [
            {
              stage: '0. Roadmap and strategy',
              title: 'Where it goes next',
              text: 'I set the direction. claude/roadmap.md says where it is heading; claude/todo.md holds the open work and priorities.',
              more: 'I decide what Dungeon Tracker becomes next; Claude never builds its own ideas unasked. When a batch lands, the planning hub reads the closed Ready: issues and refreshes the to-do list.',
              me: true,
            },
            {
              stage: '1. Plan',
              title: 'Coordinator',
              text: 'Owns the roadmap and the to-do. Plans the jobs and writes each start prompt.',
              more: 'The planning hub: owns claude/todo.md and claude/roadmap.md and writes the start prompt for every builder chat. Never builds.',
            },
            {
              stage: '1. Plan',
              title: 'Feedback hub',
              text: 'My test notes and ideas.',
              more: 'One rolling chat where I drop what I notice while testing; small fixes happen there, the rest becomes jobs.',
            },
            {
              stage: '2. Build',
              title: 'Builders',
              text: 'Up to six at once, never on the same files.',
              more: 'Each builder chat works on its own branch from the latest staging and runs only the tests for its area. Up to six run in parallel, never two on the same files, so their work never collides.',
              chips: [
                { title: 'Evidence gate', text: 'Tests and screenshots first.', more: 'npm run check and tools/verify.sh with the tests for its area, plus screenshots, before a job counts as done.' },
                { title: 'Restart rule', text: 'Fails twice, fresh branch.' },
                { title: 'Art assets', text: 'Made with Nano Banana.', me: true },
              ],
            },
            {
              stage: '3. Two risk lanes',
              title: 'Fast lane',
              tag: 'Low risk',
              tone: 'fast',
              text: 'Copy, tests and device-only UI land on staging on their own. Checked: tests and screenshots.',
              more: 'Tier 1: tests, copy, docs and device-only UI. The builder lands it on staging itself, all its branches in one staging push. It still passes its area’s tests and screenshot checks first.',
            },
            {
              stage: '3. Two risk lanes',
              title: 'Guarded lane',
              tag: 'High risk',
              tone: 'guarded',
              me: true,
              text: 'Stored data, sign-in, permissions, privacy. Independent review, Gemini review, then my “merge” and “ship it”.',
              more: 'Tier 2: stored data, sign-in, accounts, permissions, server hooks, migrations, privacy or legal text, parked with a Ready: issue. A separate reviewer re-runs the tests and works through REVIEW.md’s checklist; Gemini adds a second review on sensitive changes. Nothing sensitive lands without my explicit “merge”, and nothing goes live without my “ship it”.',
            },
            {
              stage: '4. Ship',
              title: 'Merge desk',
              text: 'Lands tier 2 in batches.',
              more: 'The merge chat lands tier 2 work in small batches: one PR into staging, merged pinned to the tested head.',
            },
            {
              stage: '4. Ship',
              title: 'QA on staging',
              text: 'I QA-test every batch.',
              more: 'Every Ready: issue lists 5-minute phone checks. I QA-test the batch on staging.dungeontracker.com and only then say “ship it”.',
              me: true,
            },
            {
              stage: '4. Ship',
              title: 'Live',
              text: 'dungeontracker.com',
              more: 'After my QA, “ship it” promotes the same tested image from staging to dungeontracker.com.',
              me: true,
            },
          ],
        },
        {
          kind: 'note', section: 'Learning loop',
          title: 'Learning loop',
          text: 'Escaped bug, log the miss and the check, 2+ misses become a rule, unused rules are cut monthly. Tightened on 3 Dec 2026 after the AMS paper.',
          more: 'Every bug that escapes is logged with the check that would have caught it. A miss seen twice becomes a rule; rules nobody uses are cut each month.',
        },
        {
          kind: 'docs', section: 'The rulebook',
          title: 'The rulebook',
          items: [
            { name: 'CLAUDE.md', text: 'Read first by every chat: how changes ship, the two lanes and who does what.' },
            { name: 'README.md', text: 'Build, tests, shipping.' },
            { name: 'REVIEW.md', text: 'What a reviewer checks, the checklist a diff triggers, and the logged misses.' },
            { name: 'DESIGN.md', text: 'Design principles.' },
            { name: 'ponytail/SKILL.md', text: 'The smallest change that fully solves the job; nothing nobody asked for.' },
          ],
        },
      ],
    },
    {
      id: 'design',
      title: 'Design',
      blocks: [
        { kind: 'tldr', section: 'TL;DR', text: 'I set the concept and the brand, explore styles in Figma through its MCP, then build the design system the app runs on.' },
        {
          kind: 'cards', section: 'How I design',
          items: [
            { title: 'Concepts & brand direction', text: 'I come up with the concepts and brand direction: a tabletop companion with chart-paper Day and deep-sea Night themes.', me: true },
            { title: 'Style iteration with Figma MCP', text: "I use Figma's MCP to quickly explore and iterate different visual styles directly on the Figma canvas." },
            { title: 'Brand identity & design system', text: 'I pick the final brand identity and build the design system: d20 logo, typography, sixteen theme roles and DESIGN.md.', me: true },
            { title: 'AI-assisted UX & user flows', text: 'AI-assisted designs for the UX, user flows and customer journey, turning the design system into real screens before builders code them.' },
          ],
        },
        {
          kind: 'panels', section: 'Light and dark',
          items: [
            {
              title: 'Light: chart paper',
              text: 'The Day theme: a copper d20 and brass on parchment. Every colour is one of sixteen theme roles.',
              crop: { slide: 3, rect: [436, 138, 359, 505] },
            },
            {
              title: 'Dark: at sea',
              text: 'The Night theme: the d20 turns gold on deep navy. The same sixteen roles, with a second value each.',
              crop: { slide: 3, rect: [809, 138, 359, 505] },
            },
          ],
        },
      ],
    },
    {
      id: 'tech',
      title: 'Tech stack',
      blocks: [
        { kind: 'tldr', section: 'TL;DR', text: 'Plain JavaScript in the browser and PocketBase behind it, on my own Hetzner server. Staging first, strict CSP, daily backups.' },
        {
          kind: 'layers', section: 'Layer by layer',
          items: [
            {
              name: 'Front end',
              items: [
                { title: 'Sheet engine', text: 'Plain JavaScript, minified with esbuild. One engine runs every sheet and every look.' },
                { title: '3D dice', text: 'Dice roll in 3D with three.js. Fonts and three.js are self-hosted, so the app loads nothing from other sites.' },
                { title: 'Works offline', text: 'A service worker keeps what a page used, so a sheet opens offline. A deploy only downloads the files that changed.' },
              ],
            },
            {
              name: 'Back end',
              items: [
                { title: 'PocketBase', text: 'Runs accounts, the API and live sync. JS hooks hold the rules; headers and rate limits are Go middleware.' },
                { title: 'Live sync', text: 'Rolls, HP and the DM’s turn order reach every seat at the table through PocketBase realtime.' },
                { title: 'D&D Beyond sync', text: 'A server hook fetches characters from D&D Beyond and caches each answer for 60 seconds.' },
              ],
            },
            {
              name: 'Data',
              items: [
                { title: 'SRD data tools', text: 'Python tools build the item list and both monster books from SRD 5.1 and 5.2 data, checked by a test.' },
                { title: 'Access rules', text: 'Who may read or write each record. Sharing is read-only and players only see their own table.' },
                { title: 'Daily backups', text: 'PocketBase backs up daily at 10:00 UTC and keeps 3; the server keeps copies for 14 days.' },
              ],
            },
            {
              name: 'Infra',
              items: [
                { title: 'AppInfra deploy', text: 'Each push builds an arm64 Docker image. AppInfra runs it behind Caddy on my Hetzner server.' },
                { title: 'Staging first', text: 'Live only takes an image whose staging run fully passed: tests, build, staging deploy and health check.' },
                { title: 'Strict CSP', text: 'The Content-Security-Policy only allows the app’s own scripts. Fonts, three.js and art are self-hosted.' },
              ],
            },
            {
              name: 'AI workflow',
              items: [
                { title: 'Claude builders', text: 'Claude builder chats write the code, up to six at once, never on the same files.' },
                { title: 'Evidence gate', text: 'Every job passes tools/verify.sh: the tests for its area plus screenshots, before it counts as done.' },
                { title: 'AI art pipeline', text: 'Painted tokens, props and effects come from an AI art pipeline with a QA step. More are on the way.' },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'timeline',
      title: 'Timeline',
      blocks: [
        {
          kind: 'timeline', section: 'Timeline',
          title: '9 weeks, built part-time',
          items: [
            { date: 'Early Oct', text: 'The idea. The first character sheets were claude.ai prototypes, eleven versions in all.' },
            { date: '22 Oct', text: 'First commits, and the web app went live the same day with 3D dice, dice sets and automatic deploys. The server and domain were set up the day before.' },
            { date: '23 Oct', text: 'One day after launch: five themes in light and dark, party sharing and offline play.' },
            { date: '29 Oct', text: 'The DM screen arrived, with rolls shared to the whole table.' },
            { date: '10 Nov', text: 'Enemies joined the DM screen, with the SRD monster book for 2014 and 2024.' },
            { date: '19 Nov', text: 'Map mode turned a tablet on the table into a shared battle map.' },
            { date: '25 Nov', text: 'The DM got a session journal.' },
            { date: '27 Nov', text: 'The claude.ai sheets were retired. Everything runs in the web app now.' },
            { date: 'Now', text: 'Public beta, eight looks, over 1,300 art assets, and still shipping.', now: true },
          ],
        },
      ],
    },
  ],
};

const GL: PhoneDeckData = {
  station: 'garden',
  prefix: 'gl',
  name: 'GardenLayer',
  cta: 'Open GardenLayer',
  code: false,
  slides: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          kind: 'hero', section: 'TL;DR',
          title: 'Plan every layer before you dig.',
          text: 'GardenLayer is a permaculture design platform: draw your land on a real map, place trees, beds and rows, and follow every plant from idea to harvest.',
        },
        {
          kind: 'status', section: 'Status',
          title: 'Live',
          url: 'gardenlayer.com',
          badges: ['Invite-only alpha', 'Desktop-first'],
          meta: '9 weeks, built part-time',
          more: 'Live at gardenlayer.com as an invite-only alpha. Built desktop-first, because designing land needs a big screen. Every change lands on staging first.',
        },
        {
          kind: 'cards', section: 'Features',
          items: [
            {
              title: 'Map editor',
              bullets: ['Beds, rows and trees on a real map', 'Terrain, water flow and catchment', 'Share with your designer, with a role for each person'],
              more: 'The map editor runs on MapLibre: draw beds, rows and trees on real map tiles, then share the design with a role per person.',
            },
            {
              title: 'Drone mapping',
              bullets: ['Drone photos placed accurately on the map', 'Stitched into one map layer', 'Flight planner'],
              more: 'Drone photos land on the map and are stitched into one layer. The flight planner plans the next flight.',
            },
            {
              title: 'Plants',
              bullets: ['Plant database with filters', 'Each plant tracked from idea to planted', 'AI planting assistant'],
              more: 'Each plant moves through idea, planned, bought, planted and on the land, with an AI assistant to help you choose.',
            },
            {
              title: 'Harvest',
              bullets: ['Harvest calendar', 'Calendar feed and export', 'Log what the garden gives back'],
              more: 'The harvest calendar shows what is coming and works as a calendar feed. Logs show what the garden gives back.',
            },
          ],
        },
        {
          kind: 'quote', section: 'Why I built it',
          title: 'Why I built it',
          text: "This project grew out of three problems I ran into on my own land:\n\n1. Deciding which trees and plants belonged where.\n2. Keeping a living plan that tracks harvests over time.\n3. Collaborating with my permaculture designer without emailing files back and forth.\n\nGardenLayer solves all three and is now in invite-only alpha with real gardeners and designers. It has also become my testing ground for shipping a full-stack product with AI agents.",
        },
        { kind: 'role', section: 'My role', text: ROLE, more: `${ROLE_MORE} Claude agents write the code.` },
      ],
    },
    {
      id: 'build',
      title: 'Build process',
      blocks: [
        { kind: 'tldr', section: 'TL;DR', text: 'A coordinator chat plans, up to six Claude agents build, and nothing goes live without tests, screenshots and my QA on staging.' },
        {
          kind: 'flow', section: 'How a change ships',
          steps: [
            {
              stage: '0. Roadmap and strategy',
              title: 'Owned by the Coordinator',
              text: 'PROJECT-BRIEF.md holds the goals and phases, TODO.md is the one to-do list, LAUNCH-PLAN.md what waits until launch. A morning check-in sets the top 3 priorities.',
              more: 'After a batch with two or more tier 3 jobs, a milestone review looks at only the changed code, ranked Fix now, Next batch or Leave.',
              me: true,
            },
            {
              stage: '1. Plan',
              title: 'Coordinator',
              text: 'Roadmap, plan, start prompts.',
              more: 'Owns the roadmap, TODO.md’s plan and every start prompt. Never builds or merges; bundles related jobs into one builder chat.',
            },
            {
              stage: '1. Plan',
              title: 'Feedback chat',
              text: 'My notes from testing.',
              more: 'My one rolling chat while I use the app: every remark gets a one-line ack and is built at its smallest useful size.',
            },
            {
              stage: '1. Plan',
              title: 'Design hub',
              text: 'Designs it first, in Figma.',
              more: 'New features are designed first in the GardenLayer board in Figma, through the Figma connector, then handed to builders.',
              me: true,
            },
            {
              stage: '2. Build',
              title: 'Builders',
              text: 'Up to six build agents, never on shared files.',
              more: 'One branch per job. Up to six build agents run in parallel, only on slices that share no files, so their work never collides.',
              chips: [
                { title: 'Evidence gate', text: 'Tests and 2 to 4 screenshots.', more: 'Every Ready: issue ends with a Verified: block: what was tested and how, what is not verified, and 2 to 4 screenshots for visual changes.' },
                { title: 'Parked, not merged', text: 'A Ready: issue, never a PR.' },
              ],
            },
            {
              stage: '3. Two risk lanes',
              title: 'Fast lane',
              tag: 'Tier 1 and 2',
              tone: 'fast',
              text: 'UI, texts and docs, away from sign-in and data. Checked: design rules and screenshots.',
              more: 'Tier 1 (small, inline) and tier 2 (UI, texts, docs, features away from sign-in and data) follow the design rules, pass state tests and ship 2 to 4 screenshots.',
            },
            {
              stage: '3. Two risk lanes',
              title: 'Guarded lane',
              tag: 'Tier 3',
              tone: 'guarded',
              me: true,
              text: 'Sign-in, permissions, data, money, backups, deploy. Spec and review, an independent review, and I pick the options.',
              more: 'Merged in a batch of its own, never without an independent review. gl-spec writes a short spec and a fresh gl-review agent reviews it before anything is built. Hard-to-undo choices (data model, URLs, accounts) come to me as options; I pick before anything is built.',
            },
            {
              stage: '4. Ship',
              title: 'Merge chat',
              text: 'The only chat that opens PRs; lands batches on staging.',
              more: 'Builds batch PRs from every ready-to-merge issue, runs local CI and merges when green, pinned to the tested head. Scheduled merges run between 07:00 and 23:00 Paris time.',
            },
            {
              stage: '4. Ship',
              title: 'QA on staging',
              text: 'I QA-test every batch.',
              more: 'Automated screenshot runs cover phone and laptop, light and dark; I hand-check what needs a person, then click “Promote to live”.',
              me: true,
            },
            {
              stage: '4. Ship',
              title: 'Live',
              text: 'After “Promote to live”: gardenlayer.com',
              more: '“Promote to live” ships the same tested images to gardenlayer.com; rollback promotes the previous sha.',
              me: true,
            },
          ],
        },
        {
          kind: 'note', section: 'Learning loop',
          title: 'Learning loop',
          text: 'A miss gets a regression label, 2+ PRs make a new rule, and a weekly review proposes changes that I OK.',
          more: 'Every bug that reached staging or live gets a regression label. A pattern in 2+ PRs becomes a rule; the weekly checks review proposes new and removed rules and I OK the list.',
        },
        {
          kind: 'docs', section: 'The rulebook',
          title: 'The rulebook',
          items: [
            { name: 'CLAUDE.md', text: 'Read first by every chat: stakes, how work ships and the standing rules.' },
            { name: 'CHAT-WORKFLOW.md', text: 'Every chat role: Coordinator, builder, Feedback, Merge, reviews and the morning check-in.' },
            { name: 'BUILDER-START.md', text: 'Tiers and shipping.' },
            { name: 'VERIFY.md', text: 'Tests and the learning loop.' },
            { name: 'PIPELINE.md', text: 'gl-spec, gl-build and gl-review: the agents for sensitive work.' },
            { name: 'DESIGN-PRINCIPLES.md', text: 'Design rules.' },
          ],
        },
      ],
    },
    {
      id: 'design',
      title: 'Design',
      blocks: [
        { kind: 'tldr', section: 'TL;DR', text: 'I set the concept and the brand, explore styles in Figma through its MCP, then build the design system with light and dark themes.' },
        {
          kind: 'cards', section: 'How I design',
          items: [
            { title: 'Concepts & brand direction', text: 'I come up with the concepts and brand direction: a warm, Solarpunk-bold palette with cream Day and Humus Night themes.', me: true },
            { title: 'Style iteration with Figma MCP', text: "I use Figma's MCP to quickly explore and iterate different visual styles directly on the Figma canvas." },
            { title: 'Brand identity & design system', text: 'I pick the final brand identity and build the design system: logo, pigments, typography, custom icons and DESIGN-PRINCIPLES.md.', me: true },
            { title: 'AI-assisted UX & user flows', text: 'AI-assisted designs for the UX, user flows and customer journey, turning the design system into real screens before builders code them.' },
          ],
        },
        {
          kind: 'panels', section: 'Light and dark',
          items: [
            {
              title: 'Light: cream and pigments',
              text: 'The day theme: leaf, sunflower, terracotta and sky on cream, with near-black green for the text.',
              crop: { slide: 3, rect: [436, 131, 358, 512] },
            },
            {
              title: 'Dark: Humus night',
              text: 'The Humus night theme: the same pigments on deep green, with a night version of every icon.',
              crop: { slide: 3, rect: [810, 131, 358, 512] },
            },
          ],
        },
      ],
    },
    {
      id: 'tech',
      title: 'Tech stack',
      blocks: [
        { kind: 'tldr', section: 'TL;DR', text: 'SvelteKit and MapLibre in the browser, PostGIS for the land data and a Python worker for terrain. Staging first, one-step rollback.' },
        {
          kind: 'layers', section: 'Layer by layer',
          items: [
            {
              name: 'Front end',
              items: [
                { title: 'SvelteKit + TypeScript', text: 'The whole app, from the map editor to the settings pages.' },
                { title: 'MapLibre editor', text: 'Real map tiles, drawing tools and an undo history.' },
                { title: 'Save queue', text: 'The editor keeps its own copy of the design and a save queue, so edits feel instant and saves catch up.' },
              ],
            },
            {
              name: 'Back end',
              items: [
                { title: 'Better Auth', text: 'Sign-in and sessions; every request then runs the same chain of hooks.' },
                { title: 'Terrain worker', text: 'A Python worker does the heavy geo work, like terrain and water flow. Its jobs wait in a queue table in Postgres.' },
                { title: 'One check per write', text: 'Every write goes through one access check: a role check, a version check and a change-log entry, in one transaction.' },
              ],
            },
            {
              name: 'Data',
              items: [
                { title: 'Drizzle + PostGIS', text: 'Drizzle gives typed queries; PostGIS stores every boundary, bed and tree as real geometry.' },
                { title: 'Drone map layers', text: 'Stitched drone photos import as one map layer, placed accurately on the land.' },
                { title: 'Calendar feed', text: 'The harvest calendar is a feed you can subscribe to, or export.' },
              ],
            },
            {
              name: 'Infra',
              items: [
                { title: 'Hetzner Arm server', text: 'GardenLayer runs on a Hetzner Arm server.' },
                { title: 'Staging, then promote', text: 'Every change lands on staging first. “Promote to live” ships the same tested images.' },
                { title: 'One-step rollback', text: 'A rollback promotes the previous version, so a bad release is undone in one step.' },
              ],
            },
            {
              name: 'AI workflow',
              items: [
                { title: 'Claude build agents', text: 'Up to six build agents run in parallel, only on slices that share no files.' },
                { title: 'Designed in Figma', text: 'New features are designed first in the GardenLayer board in Figma, then handed to builders.' },
                { title: 'Evidence gate', text: 'Every Ready: issue ends with a Verified: block: what was tested and how, plus 2 to 4 screenshots for visual changes.' },
              ],
            },
          ],
        },
      ],
    },
    {
      id: 'timeline',
      title: 'Timeline',
      blocks: [
        {
          kind: 'timeline', section: 'Timeline',
          title: '9 weeks, built part-time',
          items: [
            { date: 'Early Oct', text: 'The idea, and the first prototypes of the app.' },
            { date: '20 Oct', text: 'Server and domain names set up, and the first commits.' },
            { date: '21 Oct', text: 'Design mode on the map, terrain and water flow, and the drone photo of La Poterie on the map.' },
            { date: '22 Oct', text: 'An AI assistant joined the app.' },
            { date: '23 Oct', text: 'A landing page, a try-out without an account, staging then live releases, and the invite-only alpha.' },
            { date: '30 Oct', text: 'The plant database arrived, with the AI planting assistant.' },
            { date: '11 Nov', text: 'Stitched drone maps import as one map layer.' },
            { date: '29 Nov', text: 'The harvest calendar became a calendar feed you can subscribe to or export.' },
            { date: '1 Dec', text: 'A drone flight planner, and a free trial.' },
            { date: 'Now', text: 'Invite-only alpha, and still shipping.', now: true },
          ],
        },
      ],
    },
  ],
};

const EV: PhoneDeckData = {
  station: 'ev',
  prefix: 'ev',
  name: 'EV Shortlist',
  cta: 'Visit EV Shortlist (coming soon)',
  code: true,
  slides: [
    {
      id: 'overview',
      title: 'Overview',
      blocks: [
        {
          kind: 'hero', section: 'TL;DR',
          title: 'Find an electric car that actually fits your trips.',
          text: 'EV Shortlist is a free, independent finder for used electric cars: real-world range, charging speed and used prices per country, each with its source. A finder, not a marketplace.',
        },
        {
          kind: 'status', section: 'Status',
          title: 'Working prototype',
          url: 'staging.evshortlist.com',
          badges: ['Prototype', 'Open source'],
          meta: 'Launch go/no-go under way',
          more: "The code is open source; the app isn't public yet. I walk the launch checklist and approve the three launch guides before the go.",
        },
        {
          kind: 'cards', section: 'Features',
          items: [
            {
              title: 'Hero finder',
              text: 'Set a budget, your furthest trip and how you charge, and the list of matching cars updates as you go.',
              crop: { slide: 0, rect: [40, 204, 500, 313] },
            },
            {
              title: 'Explore the catalogue',
              text: 'Model, generation and variant in one table.',
              more: 'Browse every EV from model down to variant, filter on what matters and open a detail page per car.',
            },
            {
              title: 'Range and charging',
              text: 'Real-world km, and km per 10 minutes.',
              more: 'Winter and mild range in real kilometres, and charging as kilometres added per 10 minutes, each with source and confidence.',
            },
            {
              title: 'Used prices per country',
              text: 'With a See listings link.',
              more: 'Price bands for 7 launch countries (NL, BE, DE, FR, ES, IT, UK), with a link to real listings.',
            },
            {
              title: 'Compare and shortlist',
              text: 'Up to 4 side by side.',
              more: 'Put up to four cars side by side and save a shortlist to come back to.',
            },
            {
              title: 'Every number has a source',
              text: 'Date, confidence and licence too.',
              more: 'Each figure traces to a fact with its source, date, confidence and licence, from 7 open data sources. Estimates are labelled.',
            },
            {
              title: 'A finder, not a marketplace',
              text: 'No ads, no listings of its own.',
              more: 'EV Shortlist sells nothing. Once you know which car fits, it points you to real listings.',
            },
          ],
        },
        {
          kind: 'stats', section: 'In numbers',
          items: [
            { value: '301', label: 'PRs merged', more: 'Merged pull requests in the EV Shortlist repo, each reviewed by a fresh agent before it landed.' },
            { value: '90', label: 'decisions logged', more: 'Every product and tech choice sits in DECISIONS.md with its date and reason, so a new chat never re-argues it.' },
            { value: '419', label: 'EVs in the catalogue', more: 'Variants on staging, each with range, charging and price figures that trace back to a source.' },
          ],
        },
        {
          kind: 'role', section: 'My role',
          text: ROLE,
          more: `${ROLE_MORE} Claude and Gemini agents write the code, in Claude Code and Google Antigravity.`,
        },
      ],
    },
    {
      id: 'build',
      title: 'Build process',
      blocks: [
        { kind: 'tldr', section: 'TL;DR', text: 'Goals live in markdown files, batch chats build, a fresh agent reviews every PR, and I QA on staging before the launch go/no-go.' },
        {
          kind: 'flow', section: 'How a change ships',
          steps: [
            {
              stage: '0. Roadmap and strategy',
              title: 'Goals and order',
              text: 'I set the goals and the order. Agents decide the small things themselves and log them; only money, launch, brand and scope questions come to me.',
              me: true,
              chips: [
                { title: 'ROADMAP.md', text: 'Phases with a status each; right now the public launch go/no-go is the active one.' },
                { title: 'QUESTIONS.md', text: 'Questions only I can answer, each with a recommended option, so agents keep working meanwhile.' },
                { title: 'DECISIONS.md', text: 'Every logged decision, with its date and the reason behind it.' },
                { title: 'BOARD.md', text: 'The board the coordinator owns: what is queued, running and done.' },
              ],
            },
            {
              stage: '1. Plan',
              title: 'Coordinator',
              text: 'The one long-lived chat. Owns the board, starts batch chats and merges reviewed PRs.',
              more: 'It owns BOARD.md and the task briefs, starts batch chats with a /start-batch prompt and merges reviewed PRs. It never builds.',
            },
            {
              stage: '1. Plan',
              title: 'Workstreams',
              text: 'Lanes: data pipeline, web app, catalogue, infra, plus UX.',
              more: 'Work is split into lanes: WS1 data pipeline, WS2 web app, WS3 catalogue, WS4 infra, plus UX. Each lane has its own start file and inbox.',
            },
            {
              stage: '1. Plan',
              title: 'Design hub',
              text: 'Screens are designed in the Figma Designer Hub before they are built.',
              more: 'Illustrations are made with Gemini’s Nano Banana.',
            },
            {
              stage: '2. Build',
              title: 'Batch chats',
              text: 'One task, one branch, one PR. Claude Code and Gemini in Google Antigravity both run them.',
              chips: [
                { title: 'Build agents', text: 'Several batch chats run side by side, each in a fresh session on its own task and branch.' },
                { title: 'Verified: line', text: 'Every commit ends with Verified: and how: end-to-end flows, screenshots or a release diff.' },
                { title: 'Loop guard', text: 'When a fix fails three rounds in a row, the chat stops, writes down what it tried and hands it to the coordinator.' },
              ],
            },
            {
              stage: '3. Review',
              title: 'Fresh review',
              tone: 'guarded',
              text: 'An agent that never saw the build reviews every PR. No one merges unreviewed work, their own PRs included.',
              more: 'Up to 3 fix rounds, then the coordinator steps in.',
              chips: [
                { title: 'REVIEW.md checklist', text: 'Read from main, so a PR can’t change the rules it is judged by. Only the checks the diff triggers run, each with evidence.' },
                { title: 'Connected-code check', text: 'The reviewer greps callers outside the diff and rates every finding must-fix, should-fix, nit or pre-existing.' },
                { title: 'Gate files in their own PR', text: 'CI, REVIEW.md, AGENTS.md and test config change only in a separate PR; gate-guard blocks mixed ones.' },
              ],
            },
            {
              stage: '3. Review',
              title: 'Screen check',
              tone: 'fast',
              text: 'Any change people can see gets screenshots at phone and laptop width in both themes, plus an axe accessibility scan against WCAG 2.2 AA.',
            },
            {
              stage: '4. Ship',
              title: 'Merge',
              text: '/merge-pr merges only when CI is green on the reviewed commit. Every merge deploys to staging.',
            },
            {
              stage: '4. Ship',
              title: 'QA on staging',
              text: 'I walk each batch on staging.evshortlist.com and send back what is off.',
              more: 'A QA chat also runs launch reviews against REVIEW.md.',
              me: true,
            },
            {
              stage: '4. Ship',
              title: 'Launch go/no-go',
              text: 'The public launch waits for my go, after a final QA walk and my OK on the three launch guides.',
              me: true,
            },
          ],
        },
        {
          kind: 'note', section: 'Learning loop',
          title: 'Learning loop',
          text: 'Every bug found after a merge gets a row in rules.md plus a test, CI job or REVIEW.md item that would have caught it. Each phase ends with a retro.',
        },
        {
          kind: 'docs', section: 'The rulebook',
          title: 'The rulebook',
          items: [
            { name: 'AGENTS.md', text: 'Read first by every agent: the repo map, engineering rules and how a change ships.' },
            { name: 'GEMINI.md', text: 'Translates the Claude-era mechanics into Antigravity rules and slash workflows like /start-batch, /fresh-review and /merge-pr.' },
            { name: 'REVIEW.md', text: 'The reviewer’s checklist. Each row names the incident that added it.' },
            { name: 'rules.md', text: 'Every rule with the miss that created it. Rules that never fire get pruned each phase.' },
            { name: 'CHATS.md', text: 'Every chat with its purpose and link, so any change traces back to the session that made it.' },
            { name: 'process/README.md', text: 'The one process doc: decide, don’t ask; verify and learn; the product bar.' },
          ],
        },
      ],
    },
    {
      id: 'design',
      title: 'Design',
      blocks: [
        { kind: 'tldr', section: 'TL;DR', text: 'I set a calm, readable direction, explore styles in Figma through its MCP, then build the brand kit and design system.' },
        {
          kind: 'cards', section: 'How I design',
          items: [
            { title: 'Concepts & brand direction', text: 'I come up with the concepts and brand direction: a calm Nordic light theme and graphite dark theme, both colour-blind safe.', me: true },
            { title: 'Style iteration with Figma MCP', text: "I use Figma's MCP to quickly explore and iterate different visual styles directly on the Figma canvas." },
            { title: 'Brand identity & design system', text: 'I pick the final brand identity and build the design system: wordmark, colours, Atkinson Hyperlegible type, EV symbols and tokens.json.', me: true },
            { title: 'AI-assisted UX & user flows', text: 'AI-assisted designs for the UX, user flows and customer journey, turning the design system into real screens before builders code them.' },
          ],
        },
        {
          kind: 'panels', section: 'Brand kit',
          items: [
            { title: 'Logo', text: 'The wordmark is outlined Bitter ExtraBold. The V of EV is a tick, with a sunflower sun above it.', crop: { slide: 2, rect: [440, 118, 354, 253] } },
            { title: 'Colours', text: 'Light theme: Nordic Daylight. Dark theme: Obsidian Graphite. Both built for WCAG 2.2 AA contrast.', crop: { slide: 2, rect: [806, 118, 354, 253] } },
            { title: 'Type', text: 'Atkinson Hyperlegible was designed for low-vision readers. Both fonts are self-hosted, so nothing calls a third party.', crop: { slide: 2, rect: [440, 383, 354, 253] } },
            { title: 'Symbols', text: 'A custom symbol set for EV terms: range, fast charging, plug types, battery health, voltage and more.', crop: { slide: 2, rect: [806, 383, 354, 253] } },
          ],
        },
      ],
    },
    {
      id: 'tech',
      title: 'Tech stack',
      blocks: [
        { kind: 'tldr', section: 'TL;DR', text: 'Next.js in the browser and a Python pipeline over 7 open data sources. Every number in the app traces back to its source.' },
        {
          kind: 'layers', section: 'Layer by layer',
          items: [
            {
              name: 'In the browser',
              items: [
                { title: 'Next.js 16 + React 19', text: 'Server-rendered pages keep the first load under 200 KB on the landing page and Explore.' },
                { title: 'Ariakit', text: 'Keyboard and screen-reader support for the hero brand picker and menus.' },
                { title: 'Strict CSP, own fonts', text: 'Fonts and assets come from EV Shortlist’s own origin, so the content security policy can stay strict.' },
              ],
            },
            {
              name: 'Data pipeline',
              items: [
                { title: 'Python pipeline', text: 'One command fetches every open source, normalises it, builds a release and runs QA.' },
                { title: 'Numbered releases', text: 'A release ships only if the catalogue changed and blocking QA passed; a bad one rolls back in one command.' },
                { title: 'JSON Schema', text: 'Every record follows one schema: make, model, generation, variant, market variant and fact.' },
              ],
            },
            {
              name: 'Sources and hosting',
              items: [
                { title: '7 open data sources', text: 'Every number traces to a fact with its source, date, confidence and licence. Estimates are labelled.' },
                { title: 'Hetzner Arm + Caddy', text: 'CI builds arm64 images and deploys staging to the AppInfra server behind Caddy.' },
                { title: 'Guarded checks', text: 'CI, REVIEW.md, tests and QA thresholds change only in a separate PR, so a feature can’t weaken its own checks.' },
              ],
            },
          ],
        },
      ],
    },
  ],
};

/** Keyed by the deck file prefix in decks.ts (dt, gl, ev). */
export const PHONE_DECKS: Record<string, PhoneDeckData> = { dt: DT, gl: GL, ev: EV };
