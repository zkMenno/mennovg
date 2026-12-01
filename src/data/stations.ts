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

export interface StationData {
  id: StationId;
  navLabel: string;
  tag: string;
  title: string;
  subtitle: string;
  status: string;
  description: string;
  stats: StationStat[];
  highlights: string[];
  stack: string[];
  links: StationLink[];
  /** Camera position & lookAt target when this station is focused */
  camera: {
    position: [number, number, number];
    target: [number, number, number];
  };
  /** World-space position of the floating 3D label */
  labelPosition: [number, number, number];
}

export const EXTERIOR_CAMERA = {
  position: [15.8, 12.2, 16.5] as [number, number, number],
  target: [0.4, 1.4, 0.8] as [number, number, number],
};

export const OVERVIEW_CAMERA = {
  position: [8.8, 7.2, 9.2] as [number, number, number],
  target: [0.1, 0.9, 0.2] as [number, number, number],
};

export const STATIONS: Record<StationId, StationData> = {
  me: {
    id: 'me',
    navLabel: 'About Me',
    tag: 'The Host',
    title: 'Menno',
    subtitle: 'Builder of practical tools, gardens & tabletop worlds',
    status: 'Available for interesting chats',
    description:
      'Welcome to my living room. I like turning messy, real-world problems into calm, opinionated web apps—whether that means planning a permaculture food forest, running smoother Dungeons & Dragons sessions, or comparing used electric cars with honest numbers.',
    stats: [
      { label: 'Active Builds', value: '3 Apps' },
      { label: 'Hosting', value: 'Self-hosted EU' },
      { label: 'Focus', value: 'Product & Systems' },
    ],
    highlights: [
      'Designs and ships end-to-end web products with AI-assisted engineering workflows',
      'Self-hosts everything on a lean Hetzner Arm VPS stack (AppInfra + Caddy + Postgres)',
      'Obsessed with clear data provenance, offline resilience, and zero-bloat UI',
      'Away from the screen: permaculture design, tabletop RPGs, and good coffee',
    ],
    stack: ['Product Design', 'TypeScript', 'Postgres + PostGIS', 'Self-Hosting', 'AI Workflows'],
    links: [
      { label: 'GitHub', href: 'https://github.com/zkMenno', primary: true, external: true },
      { label: 'LinkedIn', href: 'https://linkedin.com', external: true },
      { label: 'Resume (PDF)', href: '#resume', external: false },
      { label: 'Email Me', href: 'mailto:hello@mennovg.com', external: true },
    ],
    camera: {
      position: [1.5, 3.0, 6.0],
      target: [-1.7, 1.15, 1.75],
    },
    labelPosition: [-2.4, 2.35, 1.75],
  },
  garden: {
    id: 'garden',
    navLabel: 'GardenLayer',
    tag: 'Kitchen Island · Permaculture',
    title: 'GardenLayer',
    subtitle: 'Multi-user garden & permaculture site planner',
    status: 'Live in Production',
    description:
      'A collaborative map-first planner for gardens, smallholdings, and permaculture sites. Draw nested sectors, water systems, access paths, and plant guilds directly over high-resolution aerial imagery and terrain layers.',
    stats: [
      { label: 'Map Engine', value: 'MapLibre + IGN' },
      { label: 'Geometry', value: 'PostGIS 3.5' },
      { label: 'Collaboration', value: 'Multi-user RBAC' },
    ],
    highlights: [
      'Interactive Design Mode with undo/redo for plants, nested sectors, water, and access paths',
      'Shade maps, French cadastre parcel imports, terrain builds, and drone photo overlays',
      'Seasonal guides for harvest, pruning, and planting tips tailored to each site',
      'Built-in AI gardening assistant with project-scoped context',
    ],
    stack: ['SvelteKit', 'Svelte 5', 'TypeScript', 'PostgreSQL + PostGIS', 'Drizzle', 'MapLibre GL'],
    links: [
      { label: 'Open GardenLayer', href: 'https://app.gardenlayer.com', primary: true, external: true },
      { label: 'View on GitHub', href: 'https://github.com/zkMenno/GardenLayer', external: true },
    ],
    camera: {
      position: [1.5, 4.0, 2.2],
      target: [-1.45, 1.1, -1.65],
    },
    labelPosition: [-2.05, 2.55, -1.75],
  },
  dnd: {
    id: 'dnd',
    navLabel: 'DungeonTracker',
    tag: 'Dining Table · Tabletop RPG',
    title: 'DungeonTracker',
    subtitle: 'Fast, offline-first D&D 5e sheets, party tables & DM screen',
    status: 'Live in Production',
    description:
      'Built for real game nights around a table. Syncs character sheets from D&D Beyond, rolls 3D dice with automatic damage riders, shares live party state with the DM screen, and keeps working even when the basement Wi-Fi drops.',
    stats: [
      { label: 'Rulesets', value: '5e (2014 & 2024)' },
      { label: 'Offline', value: 'Full PWA Cache' },
      { label: 'Backend', value: 'PocketBase + Go' },
    ],
    highlights: [
      'One-tap dice rolls with built-in 3D dice, re-rolls, and class/species feature trackers',
      'Live party table & DM screen with SRD 5.1 / 5.2 monster book and encounter tools',
      'Selectable visual themes ("looks") with custom typography, textures, and dice styles',
      'Zero third-party bloat: self-hosted fonts, strict CSP, and fast mobile performance',
    ],
    stack: ['Vanilla JS Engine', 'Three.js Dice', 'PocketBase', 'Go', 'PWA Offline', 'Playwright'],
    links: [
      { label: 'Visit DungeonTracker', href: 'https://dungeontracker.com', primary: true, external: true },
      { label: 'View on GitHub', href: 'https://github.com/zkMenno/DungeonTracker', external: true },
    ],
    camera: {
      position: [5.3, 3.8, 5.9],
      target: [2.1, 0.95, 1.4],
    },
    labelPosition: [1.9, 2.35, 1.4],
  },
  ev: {
    id: 'ev',
    navLabel: 'EV Shortlist',
    tag: 'Office Corner · In Progress',
    title: 'EV Shortlist',
    subtitle: 'Find the right used EV, then the right car',
    status: 'Phase 0 Prototype',
    description:
      'A free, independent catalogue of electric cars for second-hand buyers across Europe. Every range and charging figure is traceable to its source, with side-by-side comparisons and direct links out to local marketplaces.',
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
    ],
    stack: ['Next.js', 'TypeScript', 'Python Pipeline', 'JSON Schema', 'Postgres + PostGIS'],
    links: [
      { label: 'View on GitHub', href: 'https://github.com/zkMenno/EV-Shortlist', primary: true, external: true },
    ],
    camera: {
      position: [4.5, 3.05, 0.9],
      target: [2.4, 1.35, -2.5],
    },
    labelPosition: [2.45, 2.55, -2.65],
  },
};

export const STATION_ORDER: StationId[] = ['me', 'garden', 'dnd', 'ev'];
