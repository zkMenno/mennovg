import { ReactNode, useId } from 'react';

/**
 * Paper-cutout icons for the tablet screens: flat layered shapes in the studio palette, each
 * layer with a cream cut edge and a small offset shadow, like card stock glued on card stock.
 * Same visual language as the 3D scene (2D paper-cutout, tech meets nature). Inline SVG, so no
 * extra requests and nothing for the CSP to block.
 */

export type PaperIconName =
  | 'spark'
  | 'path'
  | 'toolbox'
  | 'chat'
  | 'mail'
  | 'resume'
  | 'linkedin'
  | 'github'
  | 'substack'
  | 'book'
  | 'laptop'
  | 'server'
  | 'globe'
  | 'code';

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

/** Every shape gets the cut-paper edge; layers are listed back to front. */
const edge = { stroke: P.cream, strokeWidth: 1.4, strokeLinejoin: 'round' as const };

const ICONS: Record<PaperIconName, ReactNode[]> = {
  spark: [
    <circle key="a" cx="24" cy="24" r="17" fill={P.sun} {...edge} />,
    <path key="b" d="M24 10l3.6 9.4L37 23l-9.4 3.6L24 36l-3.6-9.4L11 23l9.4-3.6z" fill={P.terra} {...edge} />,
    <circle key="c" cx="24" cy="23" r="3.2" fill={P.cream} />,
  ],
  path: [
    <rect key="a" x="7" y="7" width="34" height="34" rx="9" fill={P.sage} {...edge} />,
    <path key="b" d="M13 36c6-1 6-8 12-9s8-6 10-13" fill="none" stroke={P.paper} strokeWidth="5" strokeLinecap="round" />,
    <circle key="c" cx="13" cy="36" r="3.4" fill={P.terra} {...edge} />,
    <circle key="d" cx="25" cy="27" r="3.4" fill={P.sun} {...edge} />,
    <circle key="e" cx="35" cy="14" r="3.4" fill={P.cream} {...edge} />,
  ],
  toolbox: [
    <path key="a" d="M18 14v-3a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v3" fill="none" stroke={P.ink} strokeWidth="3" />,
    <rect key="b" x="7" y="14" width="34" height="25" rx="4" fill={P.terra} {...edge} />,
    <rect key="c" x="7" y="21" width="34" height="5" fill={P.terraDark} />,
    <rect key="d" x="20" y="19" width="8" height="9" rx="2" fill={P.sun} {...edge} />,
  ],
  chat: [
    <path key="a" d="M8 12a4 4 0 0 1 4-4h18a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H17l-6 5v-5a4 4 0 0 1-3-4z" fill={P.sky} {...edge} />,
    <path key="b" d="M40 22a4 4 0 0 0-4-4H22a4 4 0 0 0-4 4v9a4 4 0 0 0 4 4h9l6 5v-5a4 4 0 0 0 3-4z" fill={P.sun} {...edge} />,
    <circle key="c" cx="24" cy="26.5" r="1.6" fill={P.ink} />,
    <circle key="d" cx="29" cy="26.5" r="1.6" fill={P.ink} />,
    <circle key="e" cx="34" cy="26.5" r="1.6" fill={P.ink} />,
  ],
  mail: [
    <rect key="a" x="6" y="12" width="36" height="25" rx="4" fill={P.paper} {...edge} />,
    <path key="b" d="M7 14l17 13 17-13" fill={P.terra} {...edge} />,
    <circle key="c" cx="37" cy="13" r="5" fill={P.sage} {...edge} />,
  ],
  resume: [
    <path key="a" d="M12 6h17l8 8v28H12z" fill={P.cream} stroke={P.ink} strokeOpacity="0.18" strokeWidth="1.2" />,
    <path key="b" d="M29 6v8h8" fill={P.paper} {...edge} />,
    <rect key="c" x="16" y="20" width="16" height="2.6" rx="1.3" fill={P.ink} opacity="0.55" />,
    <rect key="d" x="16" y="26" width="13" height="2.6" rx="1.3" fill={P.ink} opacity="0.35" />,
    <rect key="e" x="16" y="32" width="15" height="2.6" rx="1.3" fill={P.ink} opacity="0.35" />,
    <path key="f" d="M30 30h8v12l-4-3-4 3z" fill={P.terra} {...edge} />,
  ],
  linkedin: [
    <rect key="a" x="7" y="7" width="34" height="34" rx="8" fill={P.skyDark} {...edge} />,
    <rect key="b" x="14" y="21" width="5" height="13" rx="1" fill={P.cream} />,
    <circle key="c" cx="16.5" cy="15.5" r="3" fill={P.cream} />,
    <path key="d" d="M23 34V21h4.6v2c1-1.5 2.7-2.4 4.7-2.4 3.4 0 4.7 2.2 4.7 5.8V34h-5v-7c0-1.8-.6-2.8-2.1-2.8S27.9 25.4 27.9 27v7z" fill={P.cream} />,
  ],
  github: [
    <rect key="a" x="7" y="7" width="34" height="34" rx="8" fill={P.ink} {...edge} />,
    <path key="b" d="M19 17l-6 7 6 7M29 17l6 7-6 7" fill="none" stroke={P.sun} strokeWidth="3.4" strokeLinecap="round" strokeLinejoin="round" />,
    <path key="c" d="M26 15l-4 18" stroke={P.cream} strokeWidth="3" strokeLinecap="round" />,
  ],
  substack: [
    <rect key="a" x="7" y="7" width="34" height="34" rx="8" fill={P.terra} {...edge} />,
    <rect key="b" x="15" y="14" width="18" height="3.4" rx="1" fill={P.cream} />,
    <rect key="c" x="15" y="20" width="18" height="3.4" rx="1" fill={P.cream} />,
    <path key="d" d="M15 26h18v10l-9-4.6-9 4.6z" fill={P.cream} />,
  ],
  book: [
    <path key="a" d="M24 14c-5-4-11-4-17-2v24c6-2 12-2 17 2z" fill={P.paper} {...edge} />,
    <path key="b" d="M24 14c5-4 11-4 17-2v24c-6-2-12-2-17 2z" fill={P.cream} {...edge} />,
    <path key="c" d="M30 30c0-6 3-10 8-11-1 6-4 10-8 11z" fill={P.sage} {...edge} />,
    <path key="d" d="M11 19h8M11 24h8" stroke={P.ink} strokeOpacity="0.35" strokeWidth="2" strokeLinecap="round" />,
  ],
  laptop: [
    <rect key="a" x="10" y="11" width="28" height="19" rx="2.5" fill={P.ink} {...edge} />,
    <rect key="b" x="13" y="14" width="22" height="13" rx="1" fill={P.sky} />,
    <path key="c" d="M5 33h38l-3 5H8z" fill={P.paper} {...edge} />,
    <path key="d" d="M22 24c0-4 2-6 5-7 0 4-2 6-5 7z" fill={P.sage} />,
  ],
  server: [
    <rect key="a" x="9" y="9" width="30" height="12" rx="3" fill={P.sage} {...edge} />,
    <rect key="b" x="9" y="24" width="30" height="12" rx="3" fill={P.sageDark} {...edge} />,
    <circle key="c" cx="15" cy="15" r="2" fill={P.sun} />,
    <circle key="d" cx="15" cy="30" r="2" fill={P.sun} />,
    <circle key="e" cx="37" cy="37" r="6" fill={P.sun} {...edge} />,
  ],
  globe: [
    <circle key="a" cx="24" cy="24" r="16" fill={P.sky} {...edge} />,
    <path key="b" d="M14 15c4 1 6 4 5 7s2 5 5 5 3 4 1 7c-3 1-6 0-9-2-3-4-4-11-2-17z" fill={P.sage} {...edge} />,
    <path key="c" d="M30 12c3 1 6 4 7 8-3 1-5-1-6-3s-2-3-1-5z" fill={P.sage} {...edge} />,
  ],
  code: [
    <rect key="a" x="6" y="10" width="36" height="28" rx="4" fill={P.ink} {...edge} />,
    <rect key="b" x="6" y="10" width="36" height="6" rx="3" fill={P.terra} />,
    <path key="c" d="M14 24l4 3-4 3M22 31h9" fill="none" stroke={P.sun} strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />,
  ],
};

export function PaperIcon({ name, size = 28, className = '' }: { name: PaperIconName; size?: number; className?: string }) {
  const id = useId().replace(/:/g, '');
  return (
    <svg
      className={`paper-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <filter id={`pi-${id}`} x="-20%" y="-20%" width="140%" height="140%">
          <feDropShadow dx="0.8" dy="1.6" stdDeviation="0.4" floodColor="#3a2816" floodOpacity="0.3" />
        </filter>
      </defs>
      {/* One shadow per layer, so every piece of card reads as cut and glued separately. */}
      {ICONS[name].map((layer, i) => (
        <g key={i} filter={`url(#pi-${id})`}>
          {layer}
        </g>
      ))}
    </svg>
  );
}
