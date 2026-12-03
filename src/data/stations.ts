import gardenLogoLight from '../assets/logos/GardenLayer_logo_light-mode.png';
import gardenLogoDark from '../assets/logos/GardenLayer_logo_dark-mode.png';
import dtLogoLight from '../assets/logos/DungeonTracker_logo_horizontal_light-mode.png';
import dtLogoDark from '../assets/logos/DungeonTracker_logo_horizontal_dark-mode.png';
import dtMark from '../assets/pins/dungeontracker-d20.png';
import gardenMark from '../assets/pins/gardenlayer-mark.png';
import mennoAvatar from '../assets/photos/menno-avatar.jpg';
import mennoPortrait from '../assets/photos/menno-portrait.jpg';

export type StationId = 'me' | 'garden' | 'dnd' | 'ev';
export type ViewMode = 'exterior' | 'overview' | StationId;

export interface StationLink {
  label: string;
  href: string;
  primary?: boolean;
  external?: boolean;
}

export interface StationStat {
  label: string;
  value: string;
}

export interface TimelineEntry {
  date: string;
  title: string;
  detail: string;
}

/** Icon shown in the floating scene pin: a bundled image, or a built-in SVG glyph. */
export type StationPinIcon =
  | { kind: 'image'; src: string; round?: boolean }
  | { kind: 'ev' };

export interface StationData {
  id: StationId;
  navLabel: string;
  hoverVerb: string;
  pinIcon: StationPinIcon;
  /** Optional portrait shown next to the title in the tablet popup. */
  photo?: { src: string; alt: string };
  tag: string;
  title: string;
  subtitle: string;
  status: string;
  logo?: {
    light: string;
    dark: string;
    alt: string;
  };
  description: string;
  stats: StationStat[];
  highlights: string[];
  timeline?: TimelineEntry[];
  stack: string[];
  links: StationLink[];
  camera: {
    position: [number, number, number];
    target: [number, number, number];
  };
  labelPosition: [number, number, number];
}

export const EXTERIOR_CAMERA = {
  position: [15.4, 11.4, 16.0] as [number, number, number],
  target: [0.3, 1.3, 0.8] as [number, number, number],
};

export const OVERVIEW_CAMERA = {
  position: [8.8, 7.2, 9.2] as [number, number, number],
  target: [0.1, 0.9, 0.2] as [number, number, number],
};

export const STATIONS: Record<StationId, StationData> = {
  me: {
    id: 'me',
    navLabel: 'About Me',
    hoverVerb: 'Talk to Menno',
    pinIcon: { kind: 'image', src: mennoAvatar, round: true },
    photo: { src: mennoPortrait, alt: 'Portrait of Menno van Ginkel' },
    tag: 'About · Builder Desk',
    title: 'Menno van Ginkel',
    subtitle: 'Second-brain & agentic knowledge architect · Indie builder',
    status: 'Open to consulting & collaborations',
    description:
      'I help organizations design second brains and agentic knowledge bases—turning scattered docs, notes, and institutional know-how into living systems that humans and AI agents can actually reason over, connected via agentic MCP workflows across tools like Figma, Google Workspace, and GitHub.',
    stats: [
      { label: 'Specialty', value: 'Agentic KBs & MCP' },
      { label: 'Indie Builds', value: '3 Web Apps' },
      { label: 'Hosting', value: 'Self-hosted EU' },
    ],
    highlights: [
      'Designs second-brain systems & agentic knowledge bases for organizations (structured memory, retrieval, and AI-assisted workflows)',
      'Runs multiple specialized agent hubs via MCP (coding hubs + a Figma Designer Hub for UI components, UX flows, slide decks & tech docs)',
      'Uses Gemini / Nano Banana as the main image generator across AI workflows, with Midjourney and open-source models via OpenRouter or Venice as backups',
      'Self-hosts everything on a lean Hetzner Arm VPS stack (AppInfra + Caddy + Postgres)',
    ],
    timeline: [
      {
        date: 'Nov 2022',
        title: 'First experiments with ChatGPT',
        detail: 'Started testing ChatGPT on launch week to explore what LLMs could actually do.',
      },
      {
        date: 'Jan 2023',
        title: 'Daily driver for copywriting & marketing',
        detail: 'Folded AI into everyday writing, positioning, and marketing work.',
      },
      {
        date: 'May 2024',
        title: 'Added Venice AI alongside ChatGPT',
        detail: 'Adopted Venice AI at launch as a privacy-first secondary system next to ChatGPT.',
      },
      {
        date: 'Dec 2024',
        title: 'Projects, master prompts & structured context',
        detail: 'Moved from one-off chats to ChatGPT Projects with custom instructions, richer context files, and a reusable master prompt.',
      },
      {
        date: 'Spring 2025',
        title: 'Deep Research, document analysis & Notion workflows',
        detail: 'Shifted to multi-step research pipelines, long-document synthesis, and structured Notion integrations.',
      },
      {
        date: 'Summer 2025',
        title: 'Visual & multi-model content pipelines',
        detail: 'Expanded into Midjourney image experiments, Venice Pro visual workflows, and repeatable content pipelines.',
      },
      {
        date: 'Feb 2026',
        title: 'Switched to Claude as daily driver',
        detail: 'Exported ChatGPT history and moved full-time to Claude for day-to-day thinking, writing, and system design.',
      },
      {
        date: 'Apr 2026',
        title: 'Claude Cowork, Markdown systems & Obsidian second brains',
        detail: 'Started building file-first knowledge bases in Obsidian, Claude Artifacts, Claude Design, and agentic MCP workflows.',
      },
      {
        date: 'Oct 2026',
        title: 'AI-assisted software development',
        detail: 'Began shipping full-stack web apps end-to-end with coding agents—GardenLayer, DungeonTracker, EV Shortlist, and self-hosted AppInfra.',
      },
    ],
    stack: [
      'Second Brains',
      'Agentic Knowledge Bases',
      'MCP (Figma · Google Suite)',
      'Gemini / Nano Banana',
      'Midjourney · OpenRouter · Venice',
      'Self-Hosting',
    ],
    links: [
      {
        label: 'LinkedIn',
        href: 'https://www.linkedin.com/in/mennovg/',
        primary: true,
        external: true,
      },
      {
        label: 'Resume',
        href: 'https://docs.google.com/document/d/1ATlf-6SjqPYJw80JMXzw02fpAdhrwMg0YyeET9B5_L8/edit?tab=t.0#heading=h.jk4v1648ih6h',
        external: true,
      },
      { label: 'GitHub', href: 'https://github.com/zkMenno', external: true },
    ],
    camera: {
      position: [1.5, 2.8, 5.7],
      target: [-2.1, 1.15, 1.65],
    },
    labelPosition: [-2.4, 2.4, 1.75],
  },
  garden: {
    id: 'garden',
    navLabel: 'GardenLayer',
    hoverVerb: 'Inspect Permaculture Plan',
    pinIcon: { kind: 'image', src: gardenMark },
    tag: 'Kitchen Island · Permaculture',
    title: 'GardenLayer',
    subtitle: 'Multi-user garden & permaculture site planner',
    status: 'Live in Production',
    logo: {
      light: gardenLogoLight,
      dark: gardenLogoDark,
      alt: 'GardenLayer',
    },
    description:
      'A collaborative map-first planner for gardens, smallholdings, and permaculture sites. Draw nested sectors, water systems, access paths, and plant guilds directly over high-resolution aerial imagery and terrain layers. Its branding and UI design were completely co-created with Claude in Claude Design and Figma.',
    stats: [
      { label: 'Map Engine', value: 'MapLibre + IGN' },
      { label: 'Geometry', value: 'PostGIS 3.5' },
      { label: 'Design', value: 'Claude + Figma' },
    ],
    highlights: [
      'Interactive Design Mode with undo/redo for plants, nested sectors, water, and access paths',
      'Shade maps, French cadastre parcel imports, terrain builds, and drone photo overlays',
      'Seasonal guides for harvest, pruning, and planting tips tailored to each site',
      'Brand identity & UI system co-created end-to-end with Claude in Claude Design and Figma',
    ],
    stack: ['SvelteKit', 'Svelte 5', 'TypeScript', 'PostgreSQL + PostGIS', 'MapLibre GL', 'Figma + Claude Design'],
    links: [
      { label: 'Open GardenLayer', href: 'https://app.gardenlayer.com', primary: true, external: true },
      { label: 'View on GitHub', href: 'https://github.com/zkMenno/GardenLayer', external: true },
    ],
    camera: {
      position: [1.3, 3.85, 2.1],
      target: [-1.85, 1.05, -1.7],
    },
    labelPosition: [-2.05, 1.85, -1.5],
  },
  dnd: {
    id: 'dnd',
    navLabel: 'DungeonTracker',
    hoverVerb: 'Join the D&D Table',
    pinIcon: { kind: 'image', src: dtMark },
    tag: 'Dining Table · Tabletop RPG',
    title: 'DungeonTracker',
    subtitle: 'Fast, offline-first D&D 5e sheets, party tables & DM screen',
    status: 'Live in Production',
    logo: {
      light: dtLogoLight,
      dark: dtLogoDark,
      alt: 'DungeonTracker',
    },
    description:
      'Built for real game nights around a table. Syncs character sheets from D&D Beyond, rolls 3D dice with automatic damage riders, shares live party state with the DM screen, and keeps working even when the basement Wi-Fi drops. Its branding and UI design were completely co-created with Claude in Claude Design and Figma.',
    stats: [
      { label: 'Rulesets', value: '5e (2014 & 2024)' },
      { label: 'Offline', value: 'Full PWA Cache' },
      { label: 'Design', value: 'Claude + Figma' },
    ],
    highlights: [
      'One-tap dice rolls with built-in 3D dice, re-rolls, and class/species feature trackers',
      'Live party table & DM screen with SRD 5.1 / 5.2 monster book and encounter tools',
      'Selectable visual themes ("looks") with custom typography, textures, and dice styles',
      'Brand identity & UI system co-created end-to-end with Claude in Claude Design and Figma',
    ],
    stack: ['Vanilla JS Engine', 'Three.js Dice', 'PocketBase', 'Go', 'PWA Offline', 'Figma + Claude Design'],
    links: [
      { label: 'Visit DungeonTracker', href: 'https://dungeontracker.com', primary: true, external: true },
      { label: 'View on GitHub', href: 'https://github.com/zkMenno/DungeonTracker', external: true },
    ],
    camera: {
      position: [5.1, 3.7, 5.7],
      target: [1.95, 0.95, 1.45],
    },
    labelPosition: [2.15, 0.35, 2.7],
  },
  ev: {
    id: 'ev',
    navLabel: 'EV Shortlist',
    hoverVerb: 'Inspect Whiteboard',
    pinIcon: { kind: 'ev' },
    tag: 'Whiteboard Corner · Prototyping',
    title: 'EV Shortlist',
    subtitle: 'Find the right used EV, then the right car',
    status: 'Phase 0 Prototype',
    description:
      'A free, independent catalogue of electric cars for second-hand buyers across Europe. Every range and charging figure is traceable to its source, with side-by-side comparisons and direct links out to local marketplaces. I’m building it with Gemini in Google Antigravity.',
    stats: [
      { label: 'Seed Catalogue', value: '40 Models' },
      { label: 'Open Sources', value: '7 Pipelines' },
      { label: 'Launch Markets', value: 'NL·DE·FR·BE·UK' },
    ],
    highlights: [
      'Canonical Model → Generation → Variant catalogue with versioned atomic data releases',
      'Real-world range (mild, winter, motorway) & km added per 10 minutes of fast charging',
      'Every number carries source, retrieval date, licence, and confidence rating',
      'Instant URL-persisted Explore table & 4-car compare tray with no sign-up required',
      'Built with Gemini in Google Antigravity: a coordinator conversation plus short-lived batch agents',
    ],
    stack: ['Next.js', 'TypeScript', 'Python Pipeline', 'JSON Schema', 'Postgres + PostGIS'],
    links: [
      { label: 'View on GitHub', href: 'https://github.com/zkMenno/EV-Shortlist', primary: true, external: true },
    ],
    camera: {
      position: [4.3, 2.95, 0.7],
      target: [2.45, 1.35, -2.85],
    },
    labelPosition: [2.45, 2.55, -2.65],
  },
};

export const STATION_ORDER: StationId[] = ['me', 'garden', 'dnd', 'ev'];
