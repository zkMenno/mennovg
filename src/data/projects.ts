import dtColours from '../assets/design/dungeontracker-colours.jpg';
import dtInUse from '../assets/design/dungeontracker-inuse.jpg';
import gardenLogoLight from '../assets/logos/GardenLayer_logo_light-mode.png';
import gardenLogoDark from '../assets/logos/GardenLayer_logo_dark-mode.png';
import type { StationId } from './stations';

/**
 * Tabbed case-study content for every project station (Overview, Process,
 * Design, Tech Stack). The Overview tab reuses the station's own description,
 * stats, highlights and links from `stations.ts`.
 *
 * To add later:
 * - `video`: drop an .mp4 (+ poster) in src/assets/videos/ and import it here.
 * - `design.comparison.shots`: screenshots (e.g. Dungeon Tracker vs D&D Beyond)
 *   in src/assets/design/. Sections without media stay hidden.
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

export interface ProjectDetails {
  /** Who builds it, shown as a badge on the Process tab. */
  builtWith: string;
  video?: { src: string; poster?: string };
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
    builtWith: 'Claude Code (lead) · Gemini & Codex via AGENTS.md',
    process: {
      intro:
        'I don’t hand-write the code: I direct AI agents and act as the quality gate. A small set of Markdown files is the operating system for every agent session, so each new chat starts with the same rules and nothing depends on one chat’s memory.',
      steps: [
        {
          title: 'Design in Figma',
          detail: 'New screens start in the Figma file, from its components, colour variables and text styles.',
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
      figmaUrl: 'https://www.figma.com/design/YW7SgtMdRKfDmxVHpqp2jM/Dungeon-Tracker',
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
      { label: 'Design', items: ['Figma', 'Claude Design (archived)'] },
      { label: 'Agents', items: ['Claude Code', 'Gemini', 'Codex', 'Antigravity'] },
    ],
  },

  garden: {
    builtWith: 'Claude Code (lead) with spec, build and review subagents',
    process: {
      intro:
        'GardenLayer stores people’s gardens, accounts and money, so risky work gets a written spec and a separate reviewer. Three purpose-built subagents (spec, build, review) each have their own Markdown brief.',
      steps: [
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
        'A layered-soil seedling mark in forest green, leaf, sun and clay. The light and dark logos switch with the site’s lighting.',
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
      { label: 'Agents', items: ['Claude Code', 'Subagents: spec · build · review'] },
    ],
  },

  ev: {
    builtWith: 'Gemini in Google Antigravity',
    process: {
      intro:
        'I’m building EV Shortlist with Gemini in Google Antigravity. One coordinator conversation owns the board; short-lived batch conversations do the work. Markdown files and slash-command workflows keep every conversation on the same rules.',
      steps: [
        {
          title: 'Decide & log',
          detail: 'Product calls go into a numbered decision log (90+ decisions so far), so no agent re-argues a settled question.',
          file: 'DECISIONS.md',
        },
        {
          title: 'Coordinator plans',
          detail: 'A single coordinator conversation keeps the board and writes task files for each batch.',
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
      { label: 'Agents', items: ['Gemini', 'Google Antigravity', 'Slash-command workflows'] },
    ],
  },
};
