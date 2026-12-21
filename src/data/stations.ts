import gardenLogoLight from '../assets/logos/GardenLayer_logo_light-mode.webp';
import gardenLogoDark from '../assets/logos/GardenLayer_logo_dark-mode.webp';
import dtLogoLight from '../assets/logos/DungeonTracker_logo_horizontal_light-mode.webp';
import dtLogoDark from '../assets/logos/DungeonTracker_logo_horizontal_dark-mode.webp';
import dtMark from '../assets/pins/dungeontracker-d20.webp';
import gardenMark from '../assets/pins/gardenlayer-mark.webp';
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
  text: string;
}

export type FocusCardId = 'product-building' | 'ai-qa' | 'ai-workflow';
export type ProofPart =
  | string
  | { label: string; href: string }
  | { label: string; station: StationId; slideId?: string };

/** About Me "Current focus" card: title, one line, small proof (with optional links). */
export interface FocusCard {
  id?: FocusCardId;
  title: string;
  line: string;
  proof: string;
  proofParts?: ProofPart[];
}

/** About Me "Past experience" row. */
export interface ExperienceEntry {
  role: string;
  org: string;
  years: string;
  line: string;
}

/** Icon shown in the floating scene pin: a bundled image, or a built-in SVG glyph. */
export type StationPinIcon =
  | { kind: 'image'; src: string; round?: boolean }
  | { kind: 'ev' };

export interface StationData {
  id: StationId;
  navLabel: string;
  /** Short action shown on the scene pin and the cursor tip. */
  hoverVerb: string;
  /** One sentence the scene pin expands to on hover or keyboard focus. */
  pinDescription: string;
  pinIcon: StationPinIcon;
  /** Optional pill shown on the 3D scene pin & bottom nav to highlight recent flagship builds. */
  pinBadge?: { label: string; featured?: boolean };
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
  timelineIntro?: string;
  timeline?: TimelineEntry[];
  focusCards?: FocusCard[];
  experience?: ExperienceEntry[];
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

export interface CameraPreset {
  position: [number, number, number];
  target: [number, number, number];
  /** Vertical field of view in degrees. */
  fov: number;
}

/**
 * Load view = overview (T-038 #99): framed on Menno at his desk with the Studio around him.
 * The target sits ~0.8 m toward Menno from the room centre, so he lands in the middle third
 * on every landscape screen (projected x ~0.39 at 16:10, ~0.42 at 21:9).
 */
export const OVERVIEW_CAMERA: CameraPreset = {
  position: [8.67, 7.52, 10.22],
  target: [-0.47, 0.9, 0.77],
  fov: 38,
};

/**
 * Portrait screens (width <= height, same rule as the tall poster), #99 round 2 (Menno's phone
 * screenshot): close in on Menno at his desk, centred (projected x 0.50), with the robot, the
 * garden island and the D&D table around him. Same diagonal as desktop, wider lens. Pinch out
 * to see the whole Studio. Fixed FOV, so the 1:1 tall poster still frames exactly.
 */
export const OVERVIEW_CAMERA_PORTRAIT: CameraPreset = {
  position: [5.91, 7.79, 9.93],
  target: [-1.75, 0.9, 2.0],
  fov: 50,
};

/** Portrait rule shared with the poster (`max-aspect-ratio: 1/1` in index.html). */
export function isPortraitAspect(width: number, height: number): boolean {
  return width <= height;
}

export function overviewCameraFor(width: number, height: number): CameraPreset {
  return isPortraitAspect(width, height) ? OVERVIEW_CAMERA_PORTRAIT : OVERVIEW_CAMERA;
}

export const STATIONS: Record<StationId, StationData> = {
  me: {
    id: 'me',
    navLabel: 'About Me',
    hoverVerb: 'Talk to Menno',
    pinDescription:
      'Hello! I orchestrate AI agent teams to ship real products, with human judgement on UX, design, data and QA.\n\nCome say hi.',
    pinIcon: { kind: 'image', src: mennoAvatar, round: true },
    photo: { src: mennoPortrait, alt: 'Portrait of Menno van Ginkel' },
    tag: 'About: Builder Studio',
    title: 'Menno van Ginkel',
    subtitle: 'How I put agent teams and human judgement to work.',
    status: 'Open to roles & freelance',
    description:
      // About Me intro: blank line = new paragraph, **text** = bold (rendered by AboutMe.tsx).
      "Hey, I'm Menno. AI has been part of my working day since early 2023, and these days I **orchestrate AI agent teams to ship real products**, adding human judgement on UX, design, data and QA. So far I've shipped two live web apps, a third in prototype, and several AI knowledge bases (second brains).\n\nMy workflow and protocols to steer agent teams are constantly evolving. Every agent has a clear role: a coordinator plans the work, up to six builders code in parallel, and a merge desk reviews and merges the results if they pass. Sensitive changes get an independent review and my sign-off, and **a built-in learning loop turns every bug that sneaks past into a new rule** to improve the system.\n\nBefore this I worked across **data analysis, content marketing, design, and front-end** in climate tech, the EV sector, and web3. Different worlds, same curiosity: I love practical technology that nudges the future in a brighter direction.",
    stats: [],
    highlights: [],
    focusCards: [
      {
        id: 'product-building',
        title: 'Agent Orchestration',
        line: 'I orchestrate AI agent teams to take ideas from a rough sketch to a live product.\n\nI shape the product, design and UX; the agents write and verify the code.',
        proof: 'GardenLayer, Dungeon Tracker',
        proofParts: [
          { label: 'GardenLayer', href: 'https://gardenlayer.com' },
          ', ',
          { label: 'Dungeon Tracker', href: 'https://dungeontracker.com' },
        ],
      },
      {
        id: 'ai-qa',
        title: 'UX, QA & Data Engineering',
        line: 'I design and verify data pipelines, real user flows, and AI outputs, catching edge cases and turning them into clear fixes.\n\nNothing ships until both the numbers and the UX hold up in practice.',
        proof: 'QA beta tester at 0G.ai, 50+ issues',
        proofParts: ['QA beta tester at ', { label: '0G.ai', href: 'https://app.0g.ai' }, ', 50+ issues'],
      },
      {
        id: 'ai-workflow',
        title: 'Implementing AI workflows & shared knowledge bases',
        line: 'I help teams set up agent roles, risk lanes and review rules that actually hold up in day-to-day work.\n\nI also build shared Markdown knowledge bases that agents can read and keep fresh.',
        proof: 'The build process behind my apps',
        proofParts: [{ label: 'The build process behind my apps', station: 'garden', slideId: 'build' }],
      },
    ],
    experience: [
      {
        role: 'QA & UX Product Reviewer',
        org: '0G.ai (freelance)',
        years: 'Nov 2026',
        line: "Manual and automated QA and bug reporting for 0G's product suite (app.0g.ai): private model routing, onchain agents and multi-agent workflows, with dozens of beta issues and UX fixes.",
      },
      {
        role: 'Independent Agent Orchestrator & AI Implementor',
        org: 'Independent',
        years: 'Apr 2026 to present',
        line: 'Product owner, data architecture and QA for web apps built with AI coding agents (Claude & Gemini), including Python/PostGIS data pipelines, JSON Schema models, and agent-maintained Obsidian knowledge bases.',
      },
      {
        role: 'Content Marketing, Growth & Social Media Lead',
        org: 'Edge City (freelance)',
        years: 'Oct 2024 to Mar 2026',
        line: "Grew Edge City's X account from 3,700 to 10,000+ followers. Produced threads, blogs, monthly newsletters, video and podcast edits, and graphic design using AI tools.",
      },
      {
        role: 'Marketing Content Manager',
        org: 'dClimate (freelance)',
        years: 'Jan 2023 to Aug 2025',
        line: 'Wrote bi-weekly newsletters, blog posts and social media content with AI assistance. Ran QA and UX review of the refreshed website, plus video editing and graphic design.',
      },
      {
        role: 'Data Analyst, Electric Vehicles',
        org: 'RVO (Netherlands Enterprise Agency)',
        years: 'Mar 2019 to Mar 2022',
        line: 'End-to-end monthly statistical reporting on the Dutch EV market in SAS Visual Analytics and Excel, quoted in the news and used by the ministry for EV policy and subsidies.',
      },
      {
        role: 'Sustainability & Innovation Analyst',
        org: 'Freelance',
        years: 'Sep 2016 to Mar 2019',
        line: 'Researched and helped develop blockchain-based solutions for food supply chains with Common Source and Open Food Chain.',
      },
      {
        role: 'Front-End Developer & Graphic Designer',
        org: 'EF2',
        years: 'Mar 2011 to Sep 2013',
        line: 'Built Drupal websites, ran UI reviews and UX testing, and created graphic design for print and web.',
      },
    ],
    timelineIntro:
      "I've been tinkering with AI every day since early 2023. Here's how it grew from curious first prompts into shipping live apps with agent teams.",
    timeline: [
      { date: 'Late 2022', text: 'First tests with ChatGPT right at launch' },
      { date: 'Early 2023', text: 'Daily AI-assistance for copywriting and marketing' },
      { date: 'Late 2024', text: 'Custom instructions, a master prompt, and ChatGPT Projects' },
      { date: 'Early 2026', text: 'Switched to Claude as daily driver, first experiments with Claude Cowork' },
      { date: 'Mid 2026', text: 'Markdown file systems, Obsidian second brains, and Claude artifacts' },
      { date: 'Late 2026', text: 'Building and shipping live web apps with multi-model AI coding agents (Claude & Gemini)' },
    ],
    stack: [],
    links: [
      {
        label: 'Resume',
        href: 'https://docs.google.com/document/d/1SBAiWkowvqnd_c1PqCtAFBnLQki0r9CQMfhFpnH8Zck/edit?usp=sharing',
        external: true,
      },
      { label: 'LinkedIn', href: 'https://www.linkedin.com/in/mennovg/', external: true },
      { label: 'GitHub', href: 'https://github.com/zkMenno', external: true },
      { label: 'X', href: 'https://x.com/zkMenno', external: true },
    ],
    camera: {
      position: [1.5, 2.8, 5.7],
      target: [-2.1, 1.15, 1.65],
    },
    // In front of the desk with an upward stem, low (below the window line), left of the dog's nap spot
    // and clear of the GardenLayer pin (T-027).
    labelPosition: [-2.75, 0.2, 3.5],
  },
  garden: {
    id: 'garden',
    navLabel: 'GardenLayer',
    hoverVerb: 'Design your garden',
    pinDescription: 'My main product: a permaculture design platform, currently in invite-only alpha.',
    pinIcon: { kind: 'image', src: gardenMark },
    pinBadge: { label: 'INVITE-ONLY ALPHA', featured: true },
    tag: 'Recent Build: Live Web App',
    title: 'GardenLayer',
    subtitle: 'Multi-user garden & permaculture site planner',
    status: 'Live in Invite-only Alpha',
    logo: {
      light: gardenLogoLight,
      dark: gardenLogoDark,
      alt: 'GardenLayer',
    },
    description:
      'Design your permaculture garden on satellite imagery or your own drone photos. Plan every layer before you plant, grow food, and regenerate your land.',
    stats: [
      { label: 'Map Engine', value: 'MapLibre + IGN' },
      { label: 'Geometry', value: 'PostGIS 3.5' },
      { label: 'Design', value: 'Claude + Figma' },
    ],
    highlights: [
      'Aerial, terrain & cadastre layers',
      'Nested guilds, water & shade maps',
      'Live seasonal planting guides',
    ],
    stack: ['SvelteKit', 'Svelte 5', 'TypeScript', 'PostgreSQL + PostGIS', 'MapLibre GL', 'Figma + Claude Design'],
    links: [
      { label: 'Visit GardenLayer', href: 'https://gardenlayer.com', primary: true, external: true },
    ],
    camera: {
      position: [1.3, 3.85, 2.1],
      target: [-1.85, 1.05, -1.7],
    },
    labelPosition: [-2.05, 1.85, -1.5],
  },
  dnd: {
    id: 'dnd',
    navLabel: 'Dungeon Tracker',
    hoverVerb: 'Join the campaign',
    pinDescription: 'A side project that grew into an open-source D&D Beyond companion app.',
    pinIcon: { kind: 'image', src: dtMark },
    pinBadge: { label: 'OPEN SOURCE', featured: true },
    tag: 'Recent Build: Open-Source Web App',
    title: 'Dungeon Tracker',
    subtitle: 'Fast, offline-first D&D Beyond companion, party tables & DM screen',
    status: 'Live in Public Beta',
    logo: {
      light: dtLogoLight,
      dark: dtLogoDark,
      alt: 'Dungeon Tracker',
    },
    description:
      'Offline-first D&D Beyond companion with realistic 3D dice, live Dungeon Master tools, and a shared Map Mode. Built for real game nights at the table.',
    stats: [
      { label: 'Rulesets', value: '5e (2014 & 2024)' },
      { label: 'Offline', value: 'Full PWA Cache' },
      { label: 'Design', value: 'Claude + Figma' },
    ],
    highlights: [
      'One-tap 3D dice & damage riders',
      'Live party table & DM screen',
      'Selectable themes, works offline',
    ],
    stack: ['Vanilla JS Engine', 'Three.js Dice', 'PocketBase', 'Go', 'PWA Offline', 'Figma + Claude Design'],
    links: [
      { label: 'Visit Dungeon Tracker', href: 'https://dungeontracker.com', primary: true, external: true },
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
    hoverVerb: 'Inspect whiteboard',
    pinDescription: 'EV Shortlist: find a used electric car that fits your lifestyle, with real range and prices.',
    pinIcon: { kind: 'ev' },
    pinBadge: { label: 'PROTOTYPE', featured: false },
    tag: 'In Progress: Phase 0 Prototype',
    title: 'EV Shortlist',
    subtitle: 'Find the right used EV, then the right car',
    status: 'Phase 0 Prototype',
    description:
      'Independent European used-EV finder built on a Python + PostGIS data pipeline and canonical vehicle schema. Ingests open registries and real-world range, charging and price data with source-level provenance.',
    stats: [
      { label: 'Seed Catalogue', value: '40 Models' },
      { label: 'Open Sources', value: '7 Pipelines' },
      { label: 'Launch Markets', value: 'NL / DE / FR / BE / UK' },
    ],
    highlights: [
      'Real-world range & 10-min charge',
      'Every stat traced to its source',
      'Instant URL-shared compare tray',
    ],
    stack: ['Next.js', 'TypeScript', 'Python Pipeline', 'JSON Schema', 'Postgres + PostGIS'],
    links: [
      { label: 'Visit EV Shortlist', href: 'https://evshortlist.com', primary: true, external: true },
      { label: 'View code on GitHub', href: 'https://github.com/zkMenno/EV-Shortlist', external: true },
    ],
    camera: {
      position: [4.3, 2.95, 0.7],
      target: [2.45, 1.35, -2.85],
    },
    labelPosition: [2.45, 2.55, -2.65],
  },
};

export const STATION_ORDER: StationId[] = ['me', 'garden', 'dnd', 'ev'];
