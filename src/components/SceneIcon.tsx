import { ReactNode, useId } from 'react';

/**
 * Paper-cutout icons for the talking props in the scene (toast speakers). Same visual language
 * as PaperIcon: flat layered card shapes in the studio palette, each layer with a cream cut edge
 * and its own small offset shadow. Drawn on a 32 grid so they stay readable at 20 px.
 * Inline SVG only, so nothing for the CSP to block.
 */

export type SceneIconName =
  | 'dog'
  | 'doghouse'
  | 'cat'
  | 'gnome'
  | 'robot-mower'
  | 'car'
  | 'solar-charger'
  | 'humanoid-robot'
  | 'tv'
  | 'printer-3d'
  | 'd20'
  | 'beehive'
  | 'greenhouse'
  | 'sauna';

export const SCENE_ICON_NAMES: SceneIconName[] = [
  'dog',
  'doghouse',
  'cat',
  'gnome',
  'robot-mower',
  'car',
  'solar-charger',
  'humanoid-robot',
  'tv',
  'printer-3d',
  'd20',
  'beehive',
  'greenhouse',
  'sauna',
];

/** Copied from PaperIcon (not exported there); keep the two in sync. */
const P = {
  cream: '#fbf3e4',
  paper: '#f1e3c8',
  terra: '#c8694a',
  terraDark: '#a9563a',
  sage: '#6f8f62',
  sageDark: '#4d6a45',
  sun: '#e7b04a',
  sky: '#7fb0c9',
  skyDark: '#3f7393',
  ink: '#3a2c22',
};

/** Scene-only accents: the EV body and its glass, matching the 3D fastback. */
const CAR_BLUE = '#2f6ea8';
const CAR_GLASS = '#263849';

/** PaperIcon uses 1.4 on a 48 grid; 0.95 on a 32 grid renders the same width at equal size. */
const edge = { stroke: P.cream, strokeWidth: 0.95, strokeLinejoin: 'round' as const };
const line = { fill: 'none', strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

const ICONS: Record<SceneIconName, ReactNode[]> = {
  dog: [
    <path key="ears" d="M8.5 8C5 8.5 3 14 4 19.5c2 1.5 4.5-.5 5.5-3zM23.5 8c3.5.5 5.5 6 4.5 11.5-2 1.5-4.5-.5-5.5-3z" fill={P.terraDark} {...edge} />,
    <path key="head" d="M9 11c0-4.5 3-7 7-7s7 2.5 7 7v7c0 6-3 10-7 10s-7-4-7-10z" fill={P.sun} {...edge} />,
    <ellipse key="muzzle" cx="16" cy="21.5" rx="5" ry="4.6" fill={P.cream} {...edge} />,
    <g key="eyes" fill={P.ink}>
      <circle cx="12.6" cy="14" r="1.5" />
      <circle cx="19.4" cy="14" r="1.5" />
    </g>,
    <path key="nose" d="M13.4 18.6c0-.9 5.2-.9 5.2 0 0 1.1-1.6 2.4-2.6 2.4s-2.6-1.3-2.6-2.4z" fill={P.ink} />,
  ],
  doghouse: [
    <rect key="ground" x="3.5" y="26.5" width="25" height="3" rx="1.5" fill={P.sage} {...edge} />,
    <rect key="body" x="7" y="14" width="18" height="13" fill={P.terra} {...edge} />,
    <path key="roof" d="M3 16.5L16 5l13 11.5-2.2 1.8L16 8.8 5.2 18.3z" fill={P.sageDark} {...edge} />,
    <path key="door" d="M12 27v-5.5a4 4 0 0 1 8 0V27z" fill={P.ink} />,
    <rect key="plate" x="13" y="13" width="6" height="2.6" rx="1.1" fill={P.sun} {...edge} />,
  ],
  cat: [
    <path
      key="head"
      d="M6.5 25.5c-2.2-3.6-2.2-8.6-.2-11.6L7.2 3.5l6.8 5h4l6.8-5 .9 10.4c2 3 2 8-.2 11.6-2.6 2.8-6.3 4-9.5 4s-6.9-1.2-9.5-4z"
      fill={P.terra}
      {...edge}
    />,
    <path key="inner-ears" d="M9.3 7.3l.4 4.8 3-2.6zM22.7 7.3l-.4 4.8-3-2.6z" fill={P.paper} />,
    <g key="eyes" fill={P.sun} {...edge}>
      <ellipse cx="11.6" cy="17" rx="2.5" ry="2.3" />
      <ellipse cx="20.4" cy="17" rx="2.5" ry="2.3" />
    </g>,
    <g key="pupils" fill={P.ink}>
      <rect x="11" y="15.2" width="1.2" height="3.6" rx="0.6" />
      <rect x="19.8" y="15.2" width="1.2" height="3.6" rx="0.6" />
    </g>,
    <path key="nose" d="M14.4 21h3.2L16 22.9z" fill={P.paper} />,
    <path key="whiskers" d="M3 20.5l6 .8M3.5 24l5.6-1.2M29 20.5l-6 .8M28.5 24l-5.6-1.2" {...line} stroke={P.cream} strokeWidth="0.85" />,
  ],
  gnome: [
    <path key="body" d="M8 30c0-6 3.4-10 8-10s8 4 8 10z" fill={P.sage} {...edge} />,
    <path key="hat" d="M8.8 15.5C10.5 10 13 5 17.5 2c0 4 2.2 8.5 5.7 13.5z" fill={P.terra} {...edge} />,
    <rect key="brim" x="8" y="13.6" width="16" height="3.2" rx="1.6" fill={P.terraDark} {...edge} />,
    <circle key="face" cx="16" cy="18.4" r="3.6" fill={P.paper} {...edge} />,
    <path key="beard" d="M10.4 19c0 6.6 2.8 10.6 5.6 10.6s5.6-4 5.6-10.6c-1.8 1.8-3.8 2.2-5.6 2.2s-3.8-.4-5.6-2.2z" fill={P.cream} {...edge} />,
    <circle key="nose" cx="16" cy="19.6" r="1.7" fill={P.sun} {...edge} />,
  ],
  'robot-mower': [
    <path key="antenna" d="M19 15V9.5" {...line} stroke={P.ink} strokeWidth="1.4" />,
    <path key="shell" d="M3 23.5l2.4-5.6C6.2 16 7.8 15 10 15h10.5c3.4 0 6.4 2.8 8.5 8.5z" fill={P.sun} {...edge} />,
    <path key="vent" d="M9 19h11" {...line} stroke={P.ink} strokeOpacity="0.6" strokeWidth="1.6" />,
    <circle key="sensor" cx="19" cy="8.5" r="1.9" fill={P.sky} {...edge} />,
    <g key="wheels" fill={P.ink} {...edge}>
      <circle cx="9" cy="24.5" r="3.4" />
      <circle cx="24" cy="25.5" r="2.4" />
    </g>,
    <path key="grass" d="M1.5 29.5l1.2-3.4 1 1.8 1.2-3.2 1 3 .9-1.4.6 3.2zM27 29.5l1-3 .9 1.6 1-2.8.6 4.2z" fill={P.sage} />,
  ],
  car: [
    <path
      key="body"
      d="M3 22.2v-3.4c0-1 .6-1.6 1.6-1.9l8.6-4.6c1.6-1 3-1.5 5-1.5h2.6c1.8 0 3 .6 4 1.8l3.4 4c1.6.3 2.6 1.3 2.6 2.8v2.8c0 .8-.5 1.3-1.3 1.3H4.3c-.8 0-1.3-.5-1.3-1.3z"
      fill={CAR_BLUE}
      {...edge}
    />,
    <path key="glass" d="M10.2 16.3l4.3-3c1-.7 2.2-1 3.6-1h2.4c1.2 0 2 .4 2.7 1.2l2.7 2.8z" fill={CAR_GLASS} />,
    <rect key="light" x="27.2" y="18" width="2.6" height="1.6" rx="0.8" fill={P.sun} />,
    <g key="wheels" fill={P.ink} {...edge}>
      <circle cx="9" cy="23.4" r="3.2" />
      <circle cx="24.4" cy="23.4" r="3.2" />
    </g>,
    <g key="hubs" fill={P.paper}>
      <circle cx="9" cy="23.4" r="1.2" />
      <circle cx="24.4" cy="23.4" r="1.2" />
    </g>,
  ],
  'solar-charger': [
    <circle key="sun" cx="26" cy="6.5" r="3.6" fill={P.sun} {...edge} />,
    <rect key="post" x="11" y="15" width="3" height="14" fill={P.ink} {...edge} />,
    <path key="panel" d="M2.5 8.5h16.5l3.5 8.5H6z" fill={P.skyDark} {...edge} />,
    <path key="grid" d="M10.5 8.5l2.8 8.5M4.2 12.7h16.5" {...line} stroke={P.cream} strokeWidth="0.8" />,
    <rect key="box" x="17.5" y="19" width="10" height="10.5" rx="2" fill={P.sage} {...edge} />,
    <path key="bolt" d="M23.4 20.6l-3.4 4.6h2.4l-1 3 3.4-4.6h-2.4z" fill={P.sun} />,
  ],
  'humanoid-robot': [
    <path key="antenna" d="M16 7V3.6" {...line} stroke={P.ink} strokeWidth="1.4" />,
    <rect key="body" x="9.5" y="19" width="13" height="11" rx="3" fill={P.skyDark} {...edge} />,
    <g key="ears" fill={P.terra} {...edge}>
      <circle cx="7.6" cy="12.5" r="1.9" />
      <circle cx="24.4" cy="12.5" r="1.9" />
      <circle cx="16" cy="3" r="1.9" />
    </g>,
    <rect key="head" x="8.5" y="6.5" width="15" height="12" rx="3.4" fill={P.sky} {...edge} />,
    <rect key="visor" x="10.8" y="9.6" width="10.4" height="5" rx="2.5" fill={P.ink} />,
    <g key="eyes" fill={P.sun}>
      <circle cx="13.6" cy="12.1" r="1.3" />
      <circle cx="18.4" cy="12.1" r="1.3" />
      <circle cx="16" cy="24.4" r="1.9" />
    </g>,
  ],
  tv: [
    <path key="legs" d="M10 29l2-4.5M22 29l-2-4.5" {...line} stroke={P.ink} strokeWidth="1.8" />,
    <rect key="frame" x="3.5" y="6" width="25" height="19" rx="2.6" fill={P.ink} {...edge} />,
    <rect key="screen" x="6" y="8.5" width="20" height="14" rx="1.2" fill={P.skyDark} />,
    <path key="code" d="M8.8 12l2.2 1.6-2.2 1.6M13 15.2h6" {...line} stroke={P.sun} strokeWidth="1.4" />,
    <rect key="track" x="8.5" y="18.4" width="15" height="2.4" rx="1.2" fill={P.cream} />,
    <rect key="progress" x="8.5" y="18.4" width="9.5" height="2.4" rx="1.2" fill={P.sage} />,
  ],
  'printer-3d': [
    <path key="filament" d="M24.5 4.5c3 2 1 5-4.5 6.5" {...line} stroke={P.sage} strokeWidth="1.2" />,
    <path key="frame" d="M4 4h4v20H4zM24 4h4v20h-4zM4 3h24v3.4H4z" fill={P.ink} {...edge} />,
    <rect key="base" x="2.5" y="23.5" width="27" height="5.5" rx="1.4" fill={P.terraDark} {...edge} />,
    <path key="print" d="M11.5 23.5v-2.4h9v2.4zM12.5 21.1v-2.4h7v2.4z" fill={P.sage} {...edge} />,
    <path key="hotend" d="M12 9.5h8v4.6l-2.4 2.4v1.4h-3.2v-1.4L12 14.1z" fill={P.terra} {...edge} />,
    <circle key="spool" cx="24.5" cy="4.5" r="2.6" fill={P.sun} {...edge} />,
  ],
  d20: [
    <path key="hex" d="M16 2.5l11.7 6.75v13.5L16 29.5 4.3 22.75V9.25z" fill={P.terra} {...edge} />,
    <path key="lower" d="M9.6 20.4L16 29.5l6.4-9.1z" fill={P.terraDark} />,
    <path key="face" d="M16 9.6l6.4 10.8H9.6z" fill={P.sun} {...edge} />,
    <path
      key="facets"
      d="M16 9.6V2.5M16 9.6L4.3 9.25M16 9.6l11.7-.35M9.6 20.4L4.3 9.25M9.6 20.4l-5.3 2.35M22.4 20.4l5.3-11.15M22.4 20.4l5.3 2.35"
      {...line}
      stroke={P.cream}
      strokeWidth="0.9"
    />,
  ],
  beehive: [
    <rect key="stand" x="4.5" y="25.6" width="23" height="3.4" rx="1.2" fill={P.terraDark} {...edge} />,
    <path key="skep" d="M6 26C6 15.5 10.4 6 16 6s10 9.5 10 20z" fill={P.sun} {...edge} />,
    <path key="coils" d="M10.4 11.6h11.2M8.2 16.4h15.6M7 21.2h18" {...line} stroke={P.terraDark} strokeOpacity="0.55" strokeWidth="1.1" />,
    <path key="door" d="M13.2 26a2.8 2.8 0 0 1 5.6 0z" fill={P.ink} />,
    <ellipse key="wings" cx="26" cy="5.2" rx="2.4" ry="1.6" fill={P.cream} {...edge} />,
    <g key="bee">
      <ellipse cx="26" cy="8" rx="2.6" ry="1.9" fill={P.sun} {...edge} />
      <path d="M25.6 6.2v3.6" stroke={P.ink} strokeWidth="1.1" />
    </g>,
  ],
  greenhouse: [
    <rect key="ground" x="2" y="25.5" width="28" height="3.5" rx="1.5" fill={P.sage} {...edge} />,
    <path key="dome" d="M4 26a12 12 0 0 1 24 0z" fill={P.sky} {...edge} />,
    <path key="plant" d="M16 26c-3.4-2-3.6-5.4 0-7.6 3.6 2.2 3.4 5.6 0 7.6z" fill={P.sageDark} />,
    <path
      key="struts"
      d="M5.6 20h20.8M11.2 15h9.6M4 26l4-6 4 6 4-6 4 6 4-6 4 6M8 20l3.2-5 4.8 5 4.8-5 3.2 5M11.2 15L16 14l4.8 1"
      {...line}
      stroke={P.cream}
      strokeWidth="0.85"
    />,
  ],
  'sauna': [
    <path key="feet" d="M7 24l-1.6 5h4.2l1-5zM25 24l1.6 5h-4.2l-1-5z" fill={P.ink} />,
    <rect key="chimney" x="21.5" y="5.5" width="3" height="8" fill={P.ink} {...edge} />,
    <path key="steam" d="M22 3.6c-1.4-1 .2-2 1.2-2.4M26 4.6c-.8-1.4 .8-2.2 1.8-2.4" {...line} stroke={P.sky} strokeWidth="1.5" />,
    <rect key="barrel" x="2" y="12.5" width="28" height="13" rx="6.5" fill={P.terra} {...edge} />,
    <path key="staves" d="M4 16.8h24M3 21.2h26" stroke={P.terraDark} strokeWidth="1" />,
    <path key="hoops" d="M8 12.8v12.4M24 12.8v12.4" stroke={P.ink} strokeWidth="1.8" />,
  ],
};

export function SceneIcon({ name, size = 20, className = '' }: { name: SceneIconName; size?: number; className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg
      className={`scene-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        {/* PaperIcon shadow scaled to the 32 grid. userSpaceOnUse so bare lines (zero-width bbox) still render. */}
        <filter id={`si-${id}`} filterUnits="userSpaceOnUse" x="-4" y="-4" width="40" height="40">
          <feDropShadow dx="0.55" dy="1.05" stdDeviation="0.27" floodColor="#3a2816" floodOpacity="0.3" />
        </filter>
      </defs>
      {ICONS[name].map((layer, i) => (
        <g key={i} filter={`url(#si-${id})`}>
          {layer}
        </g>
      ))}
    </svg>
  );
}
