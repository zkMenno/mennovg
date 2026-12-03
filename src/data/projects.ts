import dtColours from '../assets/design/dungeontracker-colours.jpg';
import dtInUse from '../assets/design/dungeontracker-inuse.jpg';
import glDesktopHero from '../assets/design/gardenlayer-desktop-hero.webp';
import glDesktopMap from '../assets/design/gardenlayer-desktop-map.webp';
import glMobileMap from '../assets/design/gardenlayer-mobile-map.webp';
import gardenLogoLight from '../assets/logos/GardenLayer_logo_light-mode.png';
import gardenLogoDark from '../assets/logos/GardenLayer_logo_dark-mode.png';
import dtAttack from '../assets/screenshots/dungeontracker-attack.webp';
import dtDm from '../assets/screenshots/dungeontracker-dm.webp';
import dtVideo from '../assets/videos/dungeontracker.mp4';
import dtPoster from '../assets/videos/dungeontracker.webp';
import glVideo from '../assets/videos/gardenlayer.mp4';
import glPoster from '../assets/videos/gardenlayer.webp';
import evVideo from '../assets/videos/evshortlist.mp4';
import evPoster from '../assets/videos/evshortlist.webp';
import type { StationId } from './stations';

/**
 * Tabbed case-study content for every project station (Overview, Process,
 * Design, Tech Stack). The Overview tab reuses the station's own description,
 * stats, highlights and links from `stations.ts`.
 *
 * Demo clips in `src/assets/videos/` are recorded via `scripts/record-demos/`.
 * `design.comparison.shots` stays hidden until screenshots are added.
 */

export interface ProcessStep {
  title: string;
  detail: string;
  /** The Markdown file (or folder) that drives this step. */
  file?: string;
}

export interface CoreFile {
  name: string;
  role: string;
}

export interface DesignImage {
  src: string;
  alt: string;
  caption: string;
  /** Dark artwork reads better on a dark tile. */
  dark?: boolean;
}

export interface ProjectVideo {
  src: string;
  poster: string;
  width: number;
  height: number;
  ariaLabel: string;
  variant: 'phone' | 'desktop';
}

export interface GalleryItem {
  kind: 'video' | 'image';
  device: 'mobile' | 'desktop';
  label: string;
  caption: string;
  src: string;
  poster?: string;
  width?: number;
  height?: number;
  alt?: string;
}

export interface ProjectDetails {
  /** Who builds it, shown as a badge on the Process tab. */
  builtWith: string;
  video?: ProjectVideo;
  gallery?: {
    defaultDevice: 'mobile' | 'desktop';
    items: GalleryItem[];
  };
  process: {
    intro: string;
    steps: ProcessStep[];
    files: CoreFile[];
  };
  design: {
    intro: string;
    figmaUrl?: string;
    boards?: DesignImage[];
    palette?: { name: string; hex: string }[];
    type?: { role: string; family: string }[];
    comparison?: { intro: string; shots: DesignImage[] };
  };
  tech: { label: string; items: string[] }[];
}

export const PROJECTS: Partial<Record<StationId, ProjectDetails>> = {
  dnd: {
    builtWith: 'Claude Code (lead) · Figma Designer Hub (MCP) · Gemini & Codex via AGENTS.md',
    video: {
      src: dtVideo,
      poster: dtPoster,
      width: 544,
      height: 912,
      ariaLabel:
        'Looping phone demo of Dungeon Tracker browsing Corwin Tidewell’s Combat, Spells, and Stats tabs and adjusting Hit Points.',
      variant: 'phone',
    },
    gallery: {
      defaultDevice: 'mobile',
      items: [
        {
          kind: 'video',
          device: 'mobile',
          label: 'Live Demo',
          caption: 'Character sheet in action: Combat, Spells, Stats & Hit Points on phone',
          src: dtVideo,
          poster: dtPoster,
          width: 544,
          height: 912,
          alt: 'Looping phone demo of Dungeon Tracker',
        },
        {
          kind: 'image',
          device: 'mobile',
          label: 'Combat Roll',
          caption: 'Guided attack roll (d20 + modifier vs AC) with physical dice entry and advantage',
          src: dtAttack,
          width: 600,
          height: 1169,
          alt: 'Dungeon Tracker combat roll sheet showing a Dagger attack roll of 23 to hit vs AC',
        },
        {
          kind: 'image',
          device: 'mobile',
          label: 'DM Screen',
          caption: 'Live DM screen with party hit points, initiative order, and combat tabs',
          src: dtDm,
          width: 600,
          height: 1169,
          alt: 'Dungeon Tracker DM screen for Saltreach Crossing showing party hit points and initiative',
        },
        {
          kind: 'image',
          device: 'mobile',
          label: 'Light & Night',
          caption: 'Day parchment & “night at sea” dark mode on mobile',
          src: dtInUse,
          alt: 'Dungeon Tracker brand in use: landing hero and character sheet, light and night',
        },
        {
          kind: 'image',
          device: 'desktop',
          label: 'Brand & UI',
          caption: 'Landing hero & character sheet across light and dark themes',
          src: dtInUse,
          alt: 'Dungeon Tracker landing hero and character sheet',
        },
        {
          kind: 'image',
          device: 'desktop',
          label: 'Colour System',
          caption: 'Adventurer’s chart colour palette (all pairings pass WCAG AA)',
          src: dtColours,
          alt: 'Dungeon Tracker colour palette',
        },
      ],
    },
    process: {
      intro:
        'I don’t hand-write the code: I run multiple specialized agent hubs and act as the quality gate—handing engineering jobs to coding hubs and visual jobs to a dedicated Figma Designer Hub (via Figma MCP). A small set of Markdown files is the operating system for every session, so nothing depends on one chat’s memory.',
      steps: [
        {
          title: 'Figma Designer Hub (MCP) & Visuals',
          detail: 'A dedicated designer hub connected via Figma MCP handles UI components, UX flow mockups, designed screens, slide decks and technical docs. Artwork and imagery use Gemini / Nano Banana as the main generator, with Midjourney and open-source models via OpenRouter or Venice as backups.',
          file: 'DESIGN.md',
        },
        {
          title: 'Session inbox',
          detail: 'Each chat opens with the rules file and any open `handoff` issues on GitHub, so work picks up where it stopped.',
          file: 'CLAUDE.md',
        },
        {
          title: 'Build in lanes',
          detail: 'A fast lane for small fixes, a merge lane for bigger work. Branches come off staging and never push to main unasked.',
          file: 'CLAUDE.md',
        },
        {
          title: 'Verify like a player',
          detail: 'A script runs the real app with invented characters and screenshots every changed screen at phone and laptop width.',
          file: 'verify/SKILL.md',
        },
        {
          title: 'Independent review',
          detail: 'A reviewer that didn’t write the change runs only the checks the diff triggers, read from staging so a branch can’t loosen its own rules.',
          file: 'REVIEW.md',
        },
        {
          title: 'Ship',
          detail: 'Staging, then main, then a deploy to the shared self-hosted server. Every commit carries a `Verified:` trailer.',
        },
      ],
      files: [
        { name: 'CLAUDE.md', role: 'Single source of truth: lanes, verification loop, standing rules, voice' },
        { name: 'AGENTS.md', role: 'Adapter so Gemini, Codex and Antigravity follow the same rules' },
        { name: 'REVIEW.md', role: 'What a reviewer checks, and the checklist each diff triggers' },
        { name: 'DESIGN.md', role: 'Design principles for every page, from my own calls' },
        { name: 'CLEANUP.md', role: 'Dated temporary fallbacks kept on purpose' },
        { name: 'verify/SKILL.md', role: 'How to run the app, inspect screenshots and sign off' },
      ],
    },
    design: {
      intro:
        'The brand and every new screen live in the Figma file “Dungeon Tracker”: logo set, colour variables for Day and Night, text styles, components and 190 icons.',
      figmaUrl: 'https://www.figma.com/design/YW7SgtMdRKfDmxVHpqp2jM/Dungeon-Tracker?node-id=0-1&p=f&t=7bbikOB0KLOwFEwL-0',
      boards: [
        { src: dtInUse, alt: 'Dungeon Tracker brand in use: landing hero and character sheet, light and night', caption: 'In use: landing hero and the character sheet, light and “night at sea”' },
        { src: dtColours, alt: 'Dungeon Tracker colour palette, light and dark', caption: 'An adventurer’s chart: every text pairing passes WCAG AA' },
      ],
      type: [
        { role: 'Headings & logo', family: 'Alegreya SC' },
        { role: 'Body', family: 'Alegreya' },
        { role: 'Numbers', family: 'IBM Plex Mono' },
      ],
    },
    tech: [
      { label: 'App', items: ['Vanilla JS engine', 'Three.js 3D dice', 'Offline-first PWA'] },
      { label: 'Server & data', items: ['PocketBase (Go)', 'Server hooks', 'D&D Beyond character sync', 'SRD 5.1 / 5.2'] },
      { label: 'Hosting', items: ['Self-hosted EU', 'Hetzner Arm', 'Caddy', 'AppInfra deploys'] },
      { label: 'Design', items: ['Figma Designer Hub (MCP)', 'Claude Design (archived)'] },
      { label: 'Agents', items: ['Claude Code', 'Gemini', 'Codex', 'Antigravity'] },
    ],
  },

  garden: {
    builtWith: 'Claude Code (lead) · Figma Designer Hub (MCP) · spec, build & review subagents',
    video: {
      src: glVideo,
      poster: glPoster,
      width: 1280,
      height: 800,
      ariaLabel:
        'Looping desktop demo of GardenLayer showing the Les Trois Chênes permaculture site map, plant list, harvest calendar, and pruning calendar.',
      variant: 'desktop',
    },
    gallery: {
      defaultDevice: 'desktop',
      items: [
        {
          kind: 'video',
          device: 'desktop',
          label: 'Live Demo',
          caption: 'Permaculture site map, plant list, harvest & pruning calendars',
          src: glVideo,
          poster: glPoster,
          width: 1280,
          height: 800,
          alt: 'Looping desktop demo of GardenLayer',
        },
        {
          kind: 'image',
          device: 'desktop',
          label: 'Site Map',
          caption: 'Interactive layered garden map over aerial imagery',
          src: glDesktopMap,
          alt: 'GardenLayer desktop map view',
        },
        {
          kind: 'image',
          device: 'desktop',
          label: 'Landing',
          caption: 'GardenLayer public landing page & value proposition',
          src: glDesktopHero,
          alt: 'GardenLayer landing hero',
        },
        {
          kind: 'image',
          device: 'mobile',
          label: 'Field Map',
          caption: 'Mobile map & plant lookup designed for walking the land',
          src: glMobileMap,
          alt: 'GardenLayer mobile map view',
        },
      ],
    },
    process: {
      intro:
        'GardenLayer stores people’s gardens, accounts and money, so work runs across multiple specialized hubs: a Figma Designer Hub (via Figma MCP) for UI elements, UX flows, slide decks and technical documentation decks, and a coding hub with three purpose-built subagents (spec, build, review).',
      steps: [
        {
          title: 'Figma Designer Hub (MCP) & Visuals',
          detail: 'Hand out UI design elements, UX flow mockups, designed screens, slide decks and technical documentation decks via Figma MCP. Visuals use Gemini / Nano Banana as the main generator, with Midjourney and open-source models via OpenRouter or Venice as backups.',
        },
        {
          title: 'Spec risky work first',
          detail: 'Anything touching sign-in, permissions, stored data or money gets a two-page spec: decisions table, data model, build order. Hard-to-undo choices are left for me.',
          file: 'gl-spec.md',
        },
        {
          title: 'Build one slice',
          detail: 'A build agent works in its own worktree, makes the smallest complete change and files a ready-to-merge issue.',
          file: 'gl-build.md',
        },
        {
          title: 'Verify',
          detail: 'Run the change, then screenshot every page at 1440 and 390 px in light and dark.',
          file: 'docs/VERIFY.md',
        },
        {
          title: 'Fresh-eyes review',
          detail: 'A read-only reviewer sees only the diff and the spec section, and checks access, leaks, auth and data safety.',
          file: 'gl-review.md',
        },
        {
          title: 'Merge & deploy',
          detail: 'Merged changes deploy to the shared self-hosted server through AppInfra.',
        },
      ],
      files: [
        { name: 'CLAUDE.md', role: 'Canonical rules for every agent; wins on any clash' },
        { name: 'AGENTS.md', role: 'Entry point for Antigravity / Gemini and other agents' },
        { name: 'docs/PIPELINE.md', role: 'How work moves from brief to production' },
        { name: 'docs/CHAT-WORKFLOW.md', role: 'Roles, test levels and token budgets' },
        { name: 'docs/*-SPEC.md', role: 'One short spec per risky feature' },
        { name: '.claude/agents/gl-*.md', role: 'Briefs for the spec, build and review subagents' },
      ],
    },
    design: {
      intro:
        'A layered-soil seedling mark in forest green, leaf, sun and clay. The full brand board, UI components and UX flows live in Figma, and the light and dark logos switch with the site’s lighting.',
      figmaUrl: 'https://www.figma.com/design/X7HUDVXLlvu6c02vat1cOI/GardenLayer-board?node-id=0-1&p=f&t=iCRqBUtBPVIapgov-0',
      boards: [
        { src: gardenLogoLight, alt: 'GardenLayer logo, light mode', caption: 'Logo · light' },
        { src: gardenLogoDark, alt: 'GardenLayer logo, dark mode', caption: 'Logo · dark', dark: true },
      ],
      palette: [
        { name: 'Forest', hex: '#12301F' },
        { name: 'Leaf', hex: '#2F9E4F' },
        { name: 'Sun', hex: '#F2C230' },
        { name: 'Clay', hex: '#D9693F' },
      ],
    },
    tech: [
      { label: 'App', items: ['SvelteKit', 'Svelte 5', 'TypeScript'] },
      { label: 'Maps', items: ['MapLibre GL', 'IGN aerial imagery', 'French cadastre', 'Drone photo stitching'] },
      { label: 'Data', items: ['PostgreSQL + PostGIS', 'Drizzle ORM', 'Background worker'] },
      { label: 'Hosting', items: ['Self-hosted EU', 'Hetzner Arm', 'Caddy', 'AppInfra deploys'] },
      { label: 'Design', items: ['Figma Designer Hub (MCP)', 'Claude Design (archived)'] },
      { label: 'Agents', items: ['Claude Code', 'Subagents: spec · build · review'] },
    ],
  },

  ev: {
    builtWith: 'Gemini in Google Antigravity · Figma Designer Hub (MCP)',
    video: {
      src: evVideo,
      poster: evPoster,
      width: 1280,
      height: 800,
      ariaLabel:
        'Looping desktop demo of EV Shortlist filtering used electric cars by budget and 800V fast-charging architecture and adding a car to the compare tray.',
      variant: 'desktop',
    },
    gallery: {
      defaultDevice: 'desktop',
      items: [
        {
          kind: 'video',
          device: 'desktop',
          label: 'Live Demo',
          caption: 'Filtering used EVs by budget & 800V charging and comparing side by side',
          src: evVideo,
          poster: evPoster,
          width: 1280,
          height: 800,
          alt: 'Looping desktop demo of EV Shortlist',
        },
        {
          kind: 'image',
          device: 'desktop',
          label: 'Explore Table',
          caption: 'Instant filterable used-EV shortlist with real-world range & charge speed',
          src: evPoster,
          alt: 'EV Shortlist Explore table screenshot',
        },
      ],
    },
    process: {
      intro:
        'I’m building EV Shortlist across specialized hubs: Gemini in Google Antigravity runs engineering (one coordinator owns the board while batch chats ship code), paired with a Figma Designer Hub (via Figma MCP) for UI elements, UX flows, slide decks and technical documentation decks.',
      steps: [
        {
          title: 'Decide & log',
          detail: 'Product calls go into a numbered decision log (90+ decisions so far), so no agent re-argues a settled question.',
          file: 'DECISIONS.md',
        },
        {
          title: 'Coordinator & Designer Hub',
          detail: 'A coordinator conversation owns the board and task files, while the Figma Designer Hub (via MCP) handles UI components, UX flow mockups and documentation decks—using Gemini / Nano Banana as the main image generator, with Midjourney and open-source models via OpenRouter or Venice as backups.',
          file: 'BOARD.md',
        },
        {
          title: 'Batch conversations build',
          detail: 'A fresh conversation per batch claims its tasks: one task, one branch, one pull request. A loop guard stops dead ends after 3 tries.',
          file: '/start-batch',
        },
        {
          title: 'Verify',
          detail: 'Every commit ends with `Verified: <how>`, and the evidence goes in the pull request.',
          file: 'REVIEW.md',
        },
        {
          title: 'Fresh review',
          detail: 'A new agent that never saw the build reviews it. Nothing is self-reviewed.',
          file: '/fresh-review',
        },
        {
          title: 'Merge & hand off',
          detail: 'Merged work updates the board; open questions for me go into one file instead of interrupting.',
          file: 'QUESTIONS.md',
        },
      ],
      files: [
        { name: 'AGENTS.md', role: 'Canonical engineering rules every agent reads first' },
        { name: 'GEMINI.md', role: 'Antigravity adapter: translates the workflow to Gemini' },
        { name: 'DECISIONS.md', role: 'Numbered product and engineering decisions' },
        { name: 'BOARD.md', role: 'One screen: what’s happening, coordinator only' },
        { name: 'QUESTIONS.md', role: 'Questions waiting for me' },
        { name: '.agents/workflows/', role: 'Slash commands: start-coordinator, start-batch, fresh-review, merge-pr, handoff' },
      ],
    },
    design: {
      intro:
        'An editorial “ink and sky” palette with a sunflower accent: calm, trustworthy and readable, deliberately without orange.',
      palette: [
        { name: 'Ink', hex: '#16233A' },
        { name: 'Sky', hex: '#3B78AE' },
        { name: 'Action', hex: '#2F679C' },
        { name: 'Sunflower', hex: '#FFD166' },
        { name: 'Tint', hex: '#E8F1F9' },
        { name: 'Berry', hex: '#A1224A' },
      ],
      type: [
        { role: 'Headings', family: 'Bitter' },
        { role: 'Body', family: 'Atkinson Hyperlegible' },
        { role: 'Sketch notes', family: 'Patrick Hand' },
      ],
    },
    tech: [
      { label: 'App', items: ['Next.js', 'TypeScript'] },
      { label: 'Data pipeline', items: ['Python jobs', 'pg-boss scheduling', '7 open data sources', 'JSON Schema types'] },
      { label: 'Data', items: ['Postgres 17 + PostGIS', 'Versioned data releases'] },
      { label: 'Hosting', items: ['Self-hosted EU', 'Hetzner Arm', 'Caddy', 'CI → Arm image → SSH deploy'] },
      { label: 'Design', items: ['Figma Designer Hub (MCP)'] },
      { label: 'Agents', items: ['Gemini', 'Google Antigravity', 'Slash-command workflows'] },
    ],
  },
};
