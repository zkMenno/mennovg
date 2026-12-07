import { useId } from 'react';

/**
 * menno.vg logo: the Pixel sprout inside a leaf-green (#2f7a3e) rounded-square badge with warm-white (#f8f3ea) mark.
 * One leaf built from pixels, one grown smooth with a midrib and two side veins, on a stem rooted in a solder via.
 */
const LEAF_PIXEL = 'M42 66H66V72H84V80H98V92H108V106H116V124H120V142H96V138H76V130H62V120H52V106H46V88H42Z';
const LEAF_SMOOTH = 'M120 124C120 68 152 34 208 28C208 86 174 124 120 124Z';

export function BrandMark({ size = 32, className = '', label }: { size?: number; className?: string; label?: string }) {
  const id = `bm-${useId().replace(/:/g, '')}`;
  return (
    <svg
      className={`brand-mark${className ? ` ${className}` : ''}`}
      viewBox="0 0 240 240"
      width={size}
      height={size}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      focusable="false"
    >
      <rect width="240" height="240" rx="40" fill="#2f7a3e" />
      <g transform="translate(120 120) scale(0.77) translate(-125 -130.5)">
        <defs>
          <mask id={id} maskUnits="userSpaceOnUse" x="0" y="0" width="240" height="240">
            <rect width="240" height="240" fill="#fff" />
            <path d="M87.24 113.42L106.77 130.58" stroke="#000" strokeWidth="7" strokeLinecap="round" />
            <circle cx="82" cy="109" r="7" fill="#000" />
            <path d="M132 112C150 96 168 72 186 50" stroke="#000" strokeWidth="6" strokeLinecap="round" />
            <path d="M147 96C157 97 168 95 180 89M163 78C157 73 153.5 65 154 56" stroke="#000" strokeWidth="4.5" strokeLinecap="round" />
            <circle cx="120" cy="222" r="4.2" fill="#000" />
          </mask>
        </defs>
        <g mask={`url(#${id})`} fill="#f8f3ea">
          <path d="M120 214V128" stroke="#f8f3ea" strokeWidth="12" />
          <circle cx="120" cy="222" r="11" />
          <path d={LEAF_PIXEL} />
          <path d={LEAF_SMOOTH} />
        </g>
        <circle cx="82" cy="109" r="2.6" fill="#f8f3ea" />
      </g>
    </svg>
  );
}

/** Mark + wordmark: "menno" in Aladin (grown), ".vg" in DM Mono (built), split like the mark itself. */
export function BrandLockup({ size = 32, className = '' }: { size?: number; className?: string }) {
  return (
    <span className={`brand-lockup${className ? ` ${className}` : ''}`} style={{ fontSize: size * 0.72 }}>
      <BrandMark size={size} className="brand-lockup__mark" />
      <span className="brand-lockup__word">
        menno<span className="brand-lockup__tld">.vg</span>
      </span>
    </span>
  );
}
