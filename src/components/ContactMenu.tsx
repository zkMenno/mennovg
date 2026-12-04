import { ReactNode, forwardRef } from 'react';
import { CONTACT_LINKS, ContactLink } from '../data/contact';

/**
 * "Get in touch" CTA (T-032 #77). It opens a centred popup, a twin of the Settings popup
 * (Hud.tsx owns the open state and the shared dialog shell). `variant="fab"` (phones):
 * floating bottom-right button for thumb reach.
 */
export const ContactButton = forwardRef<
  HTMLButtonElement,
  { variant?: 'header' | 'fab'; open: boolean; onClick: () => void }
>(function ContactButton({ variant = 'header', open, onClick }, ref) {
  return (
    <div className={`contact-menu${variant === 'fab' ? ' contact-menu--fab' : ''}`}>
      <button
        ref={ref}
        type="button"
        className={`hud-btn hud-btn--accent hud-btn--cta${open ? ' is-open' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={onClick}
      >
        {/* Icon slot: swap the emoji for a custom icon later. */}
        <span className="hud-icon" aria-hidden="true">👋</span>
        Get in touch
      </button>
    </div>
  );
});

/**
 * Rows of the Get in touch popup: one full-width link per channel, dashed dividers between.
 * Email is a mailto; the rest open in a new tab.
 */
export function ContactRows({ onPick }: { onPick: () => void }) {
  return (
    <ul className="contact-rows">
      {CONTACT_LINKS.map((link) => (
        <li key={link.label}>
          <a
            className="contact-row"
            href={link.href}
            target={link.external ? '_blank' : undefined}
            rel={link.external ? 'noopener noreferrer' : undefined}
            onClick={onPick}
          >
            <span className="contact-menu__icon" aria-hidden="true">
              {ICONS[link.icon]}
            </span>
            <span className="contact-row__text">
              <span className="contact-row__label">{link.label}</span>
              <span className="contact-row__detail">{link.detail}</span>
            </span>
          </a>
        </li>
      ))}
    </ul>
  );
}

const stroke = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 1.8,
  strokeLinecap: 'round' as const,
  strokeLinejoin: 'round' as const,
};

const ICONS: Record<ContactLink['icon'], ReactNode> = {
  email: (
    <svg viewBox="0 0 24 24" width="18" height="18">
      <rect x="3" y="5" width="18" height="14" rx="2.5" {...stroke} />
      <path d="m4 7 8 6 8-6" {...stroke} />
    </svg>
  ),
  linkedin: (
    <svg viewBox="0 0 24 24" width="18" height="18">
      <rect x="3" y="3" width="18" height="18" rx="3.5" {...stroke} />
      <path d="M8 10.5V16M8 7.6v.1M11.5 16v-5.5M11.5 13c0-1.7 1-2.6 2.3-2.6 1.4 0 2.2.9 2.2 2.6V16" {...stroke} />
    </svg>
  ),
  github: (
    <svg viewBox="0 0 24 24" width="18" height="18">
      <path d="m8 8-4 4 4 4M16 8l4 4-4 4M13.5 5l-3 14" {...stroke} />
    </svg>
  ),
  x: <span className="contact-menu__glyph">X</span>,
  resume: (
    <svg viewBox="0 0 24 24" width="18" height="18">
      <path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8l-5-5Z" {...stroke} />
      <path d="M14 3v5h5M9 13h6M9 17h4" {...stroke} />
    </svg>
  ),
};
