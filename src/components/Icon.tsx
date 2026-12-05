/**
 * menno.vg UI icon set (Figma: PORTFOLIO page, "menno.vg — Icons" board).
 * 24 px grid, 2 px round stroke in currentColor; at most one accent piece per icon,
 * coloured by --icon-accent (sage) or --icon-sun (sun gold), both set in index.css per theme.
 * Static inline SVG markup only (no scripts, no requests), so the strict CSP is unaffected.
 * Generated from the Figma source; edit there and regenerate rather than hand-editing paths.
 */

const ICONS = {
  'home': '<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-3.5a2 2 0 0 1 4 0V20z" stroke="none" style="fill:var(--icon-accent)"/>',
  'work': '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5" style="fill:var(--icon-accent);stroke:var(--icon-accent)"/>',
  'about': '<circle cx="12" cy="8" r="4" stroke="none" style="fill:var(--icon-accent)"/><path d="M5 20c.8-3.8 3.6-6 7-6s6.2 2.2 7 6"/>',
  'mail': '<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m3.5 7 8.5 6 8.5-6" style="stroke:var(--icon-accent)"/>',
  'cv': '<path d="M6 3h8l4 4v14H6z"/><path d="M14 3v4h4z" style="fill:var(--icon-accent);stroke:var(--icon-accent)"/><path d="M9 12h6M9 15.5h6M9 19h3"/>',
  'download': '<path d="M12 4v11"/><path d="m7.5 10.5 4.5 4.5 4.5-4.5"/><path d="M5 19.5h14" style="stroke:var(--icon-accent)"/>',
  'external': '<path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/><path d="M14 4h6v6M20 4l-9 9" style="stroke:var(--icon-accent)"/>',
  'arrow-right': '<path d="M4 12h15"/><path d="m14 6 6 6-6 6" style="stroke:var(--icon-accent)"/>',
  'menu': '<path d="M4.5 10.5C4.5 6.8 7.8 4.5 12 4.5s7.5 2.3 7.5 6z"/><path d="M3.5 13.2c1.4-1 2.8 1 4.2 0s2.8 1 4.3 0 2.8 1 4.3 0 2.8 1 4.2 0" style="stroke:var(--icon-accent)"/><path d="M4.5 16h15"/><path d="M5.5 16v1.2a2.3 2.3 0 0 0 2.3 2.3h8.4a2.3 2.3 0 0 0 2.3-2.3V16"/>',
  'close': '<path d="M6 6l12 12M18 6 6 18"/>',
  'copy': '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" style="stroke:var(--icon-accent)"/>',
  'link': '<path d="M10 14a4 4 0 0 0 5.66 0l3-3a4 4 0 0 0-5.66-5.66l-1 1"/><path d="M14 10a4 4 0 0 0-5.66 0l-3 3a4 4 0 0 0 5.66 5.66l1-1" style="stroke:var(--icon-accent)"/>',
  'calendar': '<rect x="4" y="5.5" width="16" height="14.5" rx="2"/><path d="M4 10h16M8.5 3.5v4M15.5 3.5v4"/><circle cx="15" cy="15" r="2" stroke="none" style="fill:var(--icon-accent)"/>',
  'day': '<circle cx="12" cy="12" r="4" stroke="none" style="fill:var(--icon-sun)"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
  'evening': '<path d="M20 14.5A8.5 8.5 0 1 1 9.5 4a9 9 0 0 0 10.5 10.5z"/><circle cx="17.5" cy="5.5" r="1.6" stroke="none" style="fill:var(--icon-sun)"/>',
  'ai-agent': '<path d="M11 3.5c.7 4.6 2.9 6.8 7.5 7.5-4.6.7-6.8 2.9-7.5 7.5-.7-4.6-2.9-6.8-7.5-7.5 4.6-.7 6.8-2.9 7.5-7.5z"/><circle cx="19" cy="18.5" r="1.8" stroke="none" style="fill:var(--icon-accent)"/>',
  'quality-gate': '<path d="M5 20.5V11a7 7 0 0 1 14 0v9.5"/><path d="M3 20.5h18"/><path d="m9 14 2 2 4-4" style="stroke:var(--icon-accent)"/>',
  'workflow': '<circle cx="6" cy="6" r="2.2"/><circle cx="18" cy="6" r="2.2"/><circle cx="12" cy="18" r="2.4" style="fill:var(--icon-accent);stroke:var(--icon-accent)"/><path d="M8.2 6h7.6M7.2 8l3.4 7.8M16.8 8l-3.4 7.8"/>',
  'code': '<path d="M8.5 7 3.5 12l5 5M15.5 7l5 5-5 5"/><path d="M13.5 5l-3 14" style="stroke:var(--icon-accent)"/>',
  'data': '<path d="M4 4v16h16"/><path d="M8.5 16v-4M12.5 16V8"/><path d="M16.5 16v-6" style="stroke:var(--icon-accent)"/>',
  'research': '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/><circle cx="10.5" cy="10.5" r="2.5" stroke="none" style="fill:var(--icon-accent)"/>',
  'design': '<path d="M12 3.5 17.5 10 15 17H9l-2.5-7z"/><path d="M12 3.5v7"/><circle cx="12" cy="12" r="1.6" stroke="none" style="fill:var(--icon-accent)"/><path d="M8.5 20.5h7"/>',
  'chat': '<path d="M5 4h14a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1h-8l-5 4v-4H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><circle cx="8.5" cy="10" r="1.2" stroke="none" style="fill:var(--icon-accent)"/><circle cx="12" cy="10" r="1.2" stroke="none" style="fill:var(--icon-accent)"/><circle cx="15.5" cy="10" r="1.2" stroke="none" style="fill:var(--icon-accent)"/>',
  'shipped': '<circle cx="12" cy="12" r="8.5"/><path d="m8.5 12.5 2.3 2.3 4.7-5" style="stroke:var(--icon-accent)"/>',
  'time': '<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2" style="stroke:var(--icon-accent)"/>',
  'gardenlayer': '<path d="M12 4 3.5 8.5 12 13l8.5-4.5z" style="fill:var(--icon-accent);stroke:var(--icon-accent)"/><path d="m3.5 12.5 8.5 4.5 8.5-4.5M3.5 16.5 12 21l8.5-4.5"/>',
  'ev-shortlist': '<path d="M3.5 15v-3l2.2-5h12.6l2.2 5v3z"/><path d="M6 15v2a1.5 1.5 0 0 0 3 0v-2M15 15v2a1.5 1.5 0 0 0 3 0v-2"/><path d="m13 8.6-2 2.6h2.5l-2 2.6" style="stroke:var(--icon-accent)"/>',
  'dungeon-tracker': '<path d="M12 3 19.8 7.5v9L12 21l-7.8-4.5v-9z"/><path d="M12 7.5 16.5 15h-9z" style="fill:var(--icon-accent);stroke:var(--icon-accent)"/><path d="M12 3v4.5M4.2 16.5 7.5 15M19.8 16.5 16.5 15"/>',
  'appinfra': '<rect x="4" y="4" width="16" height="7" rx="1.5"/><rect x="4" y="13" width="16" height="7" rx="1.5"/><circle cx="7.5" cy="7.5" r="1.1" stroke="none" style="fill:var(--icon-accent)"/><circle cx="7.5" cy="16.5" r="1.1" stroke="none" style="fill:var(--icon-accent)"/><path d="M11 7.5h5.5M11 16.5h5.5"/>',
  'repo': '<circle cx="6" cy="5" r="2"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="7" r="2" style="fill:var(--icon-accent);stroke:var(--icon-accent)"/><path d="M6 7v10M18 9v1a4 4 0 0 1-4 4h-4a4 4 0 0 0-4 3"/>',
  'seedling': '<path d="M12 21v-9"/><path d="M12 13c0-4-2.5-6-7-6 0 4 2.5 6 7 6z"/><path d="M12 11c0-3.5 2.3-6 7-6 0 3.8-2.4 6-7 6z" style="fill:var(--icon-accent);stroke:var(--icon-accent)"/><path d="M7.5 21h9"/>',
  'leaf': '<path d="M5 19C5 10 10 5 20 4c-1 10-6 15-15 15z"/><path d="M5 19l8-8" style="stroke:var(--icon-accent)"/>',
  'solar': '<path d="M4.5 9h15l2 8h-19z"/><path d="M12 9v8M3.5 13h17M12 17v3.5M8.5 20.5h7"/><circle cx="18" cy="4.5" r="2" stroke="none" style="fill:var(--icon-sun)"/>',
  'sunrise': '<path d="M7 18a5 5 0 0 1 10 0z" stroke="none" style="fill:var(--icon-sun)"/><path d="M3 18h18M12 5v3M5.6 8.6l1.6 1.6M18.4 8.6l-1.6 1.6"/>',
  'location': '<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11z"/><circle cx="12" cy="10" r="2.4" stroke="none" style="fill:var(--icon-accent)"/>',
  'explore': '<circle cx="12" cy="12" r="8.5"/><path d="m15.5 8.5-2 5-5 2 2-5z" style="fill:var(--icon-accent);stroke:var(--icon-accent)"/>',
  'reset': '<path d="M3.5 12a8.5 8.5 0 1 0 2.5-6L3.5 8.5"/><path d="M3.5 3.5v5h5" style="stroke:var(--icon-accent)"/>',
  'sound-on': '<path d="M4 9.5h3l5-4v13l-5-4H4z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.5a7.5 7.5 0 0 1 0 11" style="stroke:var(--icon-accent)"/>',
  'sound-off': '<path d="M4 9.5h3l5-4v13l-5-4H4z"/><path d="m16 9.5 5 5M21 9.5l-5 5" style="stroke:var(--icon-accent)"/>',
} as const;

export type IconName = keyof typeof ICONS;
export const ICON_NAMES = Object.keys(ICONS) as IconName[];

export function Icon({ name, size = 20, className = '', label }: { name: IconName; size?: number; className?: string; label?: string }) {
  return (
    <svg
      className={`mv-icon${className ? ` ${className}` : ''}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
      dangerouslySetInnerHTML={{ __html: ICONS[name] }}
    />
  );
}
