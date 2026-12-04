import { ReactNode, useEffect, useRef, useState } from 'react';
import { CONTACT_LINKS, ContactLink } from '../data/contact';
import { Icon } from './Icon';

/**
 * "Get in touch" dropdown in the top-right HUD. Closes on outside click and Esc.
 * `variant="fab"` (phones): floating bottom-right button, popup opens upward with a title row and close button.
 */
export function ContactMenu({ variant = 'header' }: { variant?: 'header' | 'fab' }) {
  const fab = variant === 'fab';
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        // Keep Esc from also closing an open station tablet underneath.
        e.stopPropagation();
        setOpen(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open]);

  return (
    <div className={`contact-menu${fab ? ' contact-menu--fab' : ''}`} ref={rootRef}>
      <button
        type="button"
        className={`hud-btn hud-btn--accent hud-btn--cta ${open ? 'is-open' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="hud-icon" aria-hidden="true"><Icon name="chat" /></span>
        Get in touch
      </button>

      {open && (
        <div className="contact-menu__panel" role="menu" aria-label="Contact options">
          {fab && (
            <div className="contact-menu__head">
              <span className="contact-menu__title">
                <span className="contact-menu__name">Menno van Ginkel</span>
                <span className="contact-menu__sub">Pick whatever channel suits you</span>
              </span>
              <button
                type="button"
                className="contact-menu__close"
                aria-label="Close contact options"
                onClick={() => setOpen(false)}
              >
                <Icon name="close" size={18} />
              </button>
            </div>
          )}
          {CONTACT_LINKS.map((link) => (
            <a
              key={link.label}
              role="menuitem"
              className="contact-menu__item"
              href={link.href}
              target={link.external ? '_blank' : undefined}
              rel={link.external ? 'noreferrer noopener' : undefined}
              onClick={() => setOpen(false)}
            >
              <span className="contact-menu__icon" aria-hidden="true">
                {ICONS[link.icon]}
              </span>
              <span className="contact-menu__text">
                <span className="contact-menu__label">{link.label}</span>
                <span className="contact-menu__detail">{link.detail}</span>
              </span>
            </a>
          ))}
        </div>
      )}
    </div>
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
