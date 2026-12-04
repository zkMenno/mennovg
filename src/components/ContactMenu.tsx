import { ReactNode, forwardRef } from 'react';
import { CONTACT_LINKS, ContactLink } from '../data/contact';
import { Icon } from './Icon';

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
        className={`cta-touch hud-btn--cta${open ? ' is-open' : ''}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={onClick}
      >
        <Icon name="mail" size={22} className="cta-touch__icon" />
        <span className="cta-touch__label">Get in touch</span>
        <Icon name="arrow-right" size={18} className="cta-touch__arrow" />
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
  email: <Icon name="mail" size={18} />,
  linkedin: (
    <svg viewBox="0 0 24 24" width="18" height="18">
      <rect x="3" y="3" width="18" height="18" rx="3.5" {...stroke} />
      <path d="M8 10.5V16M8 7.6v.1M11.5 16v-5.5M11.5 13c0-1.7 1-2.6 2.3-2.6 1.4 0 2.2.9 2.2 2.6V16" {...stroke} />
    </svg>
  ),
  github: <Icon name="repo" size={18} />,
  x: <span className="contact-menu__glyph">X</span>,
  resume: <Icon name="cv" size={18} />,
};
