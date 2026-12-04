import { CSSProperties, ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { StationData, StationId } from '../data/stations';
import { useContent } from '../data/contentStore';
import { SlideDeck } from './SlideDeck';
import { AboutMe } from './AboutMe';
import { DECKS } from '../data/decks';
import dtMark from '../assets/pins/dungeontracker-d20.webp';
import glMark from '../assets/pins/gardenlayer-mark.webp';
import evMark from '../assets/logos/ev-shortlist-mark.svg';
import { Icon } from './Icon';

interface DetailDrawerProps {
  stationId: StationId | null;
  evening: boolean;
  onClose: () => void;
  /** False while the tablet plays its close animation; the parent unmounts it afterwards. */
  open?: boolean;
  /** Screen point the tablet grows from (the scene pin that opened it), if any. */
  origin?: { x: number; y: number } | null;
}

/**
 * Tactile wooden field-tablet popup (centered modal, click-outside / Esc to close).
 * Project stations lead with their interactive slide deck: the tabs are the four slides
 * (Overview, Build process, Design, Tech stack), designed in each project's Figma file.
 * About Me renders AboutMe (tabs plus a slim contact sidebar).
 */
export function DetailDrawer({ stationId, evening, onClose, open = true, origin = null }: DetailDrawerProps) {
  const { stations } = useContent();
  const station = stationId ? stations[stationId] : null;
  const deck = stationId ? DECKS[stationId] : undefined;
  const [slide, setSlide] = useState(0);
  const modalRef = useRef<HTMLElement>(null);
  // Mount in the closed pose, then flip to open on the next frame so the entrance actually
  // transitions. CSS transitions reverse from wherever they are, so open/close is interruptible.
  const [entered, setEntered] = useState(false);
  const [growFrom, setGrowFrom] = useState<string | undefined>(undefined);

  useEffect(() => {
    setSlide(0);
  }, [stationId]);

  useLayoutEffect(() => {
    const el = modalRef.current;
    // offsetLeft/Top ignore the entrance transform, so this is the tablet's resting box.
    if (el && origin) setGrowFrom(`${origin.x - el.offsetLeft}px ${origin.y - el.offsetTop}px`);
    else setGrowFrom(undefined);
  }, [origin, stationId]);

  useEffect(() => {
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setEntered(true)));
    return () => cancelAnimationFrame(raf);
  }, []);

  const shown = Boolean(station) && open && entered;
  const modalStyle: CSSProperties | undefined = growFrom ? { transformOrigin: growFrom } : undefined;

  return (
    <div
      className={`tablet-backdrop ${deck ? 'tablet-backdrop--deck' : ''} ${shown ? 'tablet-backdrop--open' : ''} ${open ? '' : 'tablet-backdrop--closing'}`}
      aria-hidden={!shown}
      onClick={onClose}
    >
      <aside
        ref={modalRef}
        className={`tablet-modal tablet-modal--wide ${deck ? 'tablet-modal--deck' : ''} ${shown ? 'tablet-modal--open' : ''}`}
        style={modalStyle}
        role="dialog"
        aria-modal="true"
        aria-label={station ? `${station.title} details` : 'Station details'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tablet-bezel__bar">
          {/* No title in the bezel: a real tablet has no screen there (Menno, 3 Dec 2026). */}
          <span className="tablet-bezel__cam" aria-hidden="true" />
          <button type="button" className="drawer__close" onClick={onClose} aria-label="Close tablet">
            <Icon name="close" size={20} />
          </button>
        </div>

        {station && (
          <div className="tablet-screen">
            {deck ? (
              <div className="tablet-body tablet-body--deck">
                <div className="tablet-scroll">
                  <div className="tablet-titlebar">
                    <h2 className="tablet-title">
                      <span className="tablet-title__project">{station.title}</span>
                      <span className="tablet-title__divider" aria-hidden="true" />
                      <span className="tablet-title__slide" aria-live="polite">
                        {deck.slides[slide]?.title}
                      </span>
                    </h2>
                    <ProjectLinks station={station} />
                  </div>
                  <div
                    className="tablet-panel"
                    role="tabpanel"
                    id="panel-deck"
                    aria-labelledby={`tab-${deck.slides[slide]?.id}`}
                  >
                    <SlideDeck
                      key={station.id}
                      deck={deck}
                      evening={evening}
                      index={slide}
                      onIndexChange={setSlide}
                      phoneHeader={(themeToggle) => (
                        <PhoneBar station={station} onClose={onClose} themeToggle={themeToggle} />
                      )}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <AboutMe station={station} />
            )}
          </div>
        )}
      </aside>
    </div>
  );
}

/** Per-project brand for the open-app button: own mark, colours and font (see index.css). */
const BRANDS: Partial<Record<StationId, { label: string; mark: string; className: string; tag?: string }>> = {
  dnd: { label: 'Open DungeonTracker', mark: dtMark, className: 'brand-btn--dt', tag: 'Beta' },
  garden: { label: 'Open GardenLayer', mark: glMark, className: 'brand-btn--gl', tag: 'Beta' },
  ev: { label: 'Visit EV Shortlist', mark: evMark, className: 'brand-btn--ev', tag: 'Coming soon' },
};

/** Phone sheet top bar (T-029): project name, Light/Dark, a small open-app button and the X. */
function PhoneBar({ station, onClose, themeToggle }: { station: StationData; onClose: () => void; themeToggle: ReactNode }) {
  const brand = BRANDS[station.id];
  const primary = station.links.find((l) => l.primary);
  return (
    <div className="deck-phonebar">
      <h2 className="deck-phonebar__name">{station.title}</h2>
      {themeToggle}
      {primary && (
        <a
          className={`deck-phonebar__app ${brand ? brand.className : ''}`}
          href={primary.href}
          target="_blank"
          rel="noreferrer noopener"
          aria-label={brand ? brand.label : `Open ${station.title}`}
          title={brand ? brand.label : `Open ${station.title}`}
        >
          {brand ? <img src={brand.mark} alt="" width={22} height={22} /> : <Icon name="external" size={20} />}
        </a>
      )}
      <button type="button" className="drawer__close deck-phonebar__close" onClick={onClose} aria-label="Close tablet">
        <Icon name="close" size={20} />
      </button>
    </div>
  );
}

/** The app itself, branded as that project, plus the code link, next to the title. */
function ProjectLinks({ station }: { station: StationData }) {
  if (station.links.length === 0) return null;
  const brand = BRANDS[station.id];
  const primary = station.links.find((l) => l.primary);
  return (
    <div className="tablet-tabs__links">
      {station.links.map((link) => {
        if (brand && link === primary) {
          return (
            <a
              key={link.label}
              href={link.href}
              target="_blank"
              rel="noreferrer noopener"
              className={`brand-btn ${brand.className}`}
            >
              <span className="brand-btn__mark">
                <img src={brand.mark} alt="" width={26} height={26} />
              </span>
              <span className="brand-btn__label">{brand.label}</span>
              {brand.tag && <span className="brand-btn__beta">{brand.tag}</span>}
              <span className="brand-btn__arrow" aria-hidden="true">
                ↗
              </span>
            </a>
          );
        }
        return (
          <a key={link.label} href={link.href} target="_blank" rel="noreferrer noopener" className="project-link">
            <Icon name={link.href.includes('github.com') ? 'repo' : 'external'} size={22} />
            <span>{link.label}</span>
            <span aria-hidden="true">↗</span>
          </a>
        );
      })}
    </div>
  );
}
