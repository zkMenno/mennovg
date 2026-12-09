import { CSSProperties, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { StationData, StationId } from '../data/stations';
import { useContent } from '../data/contentStore';
import { SlideDeck } from './SlideDeck';
import { AboutMe } from './AboutMe';
import { DECKS } from '../data/decks';
import dtMark from '../assets/logos/DungeonTracker_logo_d20-mark_dark-mode.webp';
import glMark from '../assets/pins/gardenlayer-mark.webp';
import evMark from '../assets/logos/ev-shortlist-mark.svg';
import { Icon } from './Icon';
import { useDialogFocusTrap } from './useDialogFocusTrap';
import '../styles/phone-sheet.css';

interface DetailDrawerProps {
  stationId: StationId | null;
  initialSlideId?: string | null;
  evening: boolean;
  onClose: () => void;
  onNavigateStation?: (station: StationId, slideId?: string) => void;
  /** False while the tablet plays its close animation; the parent unmounts it afterwards. */
  open?: boolean;
  /** Screen point the tablet grows from (the scene pin that opened it), if any. */
  origin?: { x: number; y: number } | null;
  /** True once the 3D Studio has compiled and painted its first frame behind the tablet. */
  studioReady?: boolean;
  /** 0–100 progress while the 3D Studio is loading behind About Me. */
  studioProgress?: number;
}

/**
 * Tactile wooden field-tablet popup (centered modal, click-outside / Esc to close).
 * Project stations lead with their interactive slide deck: the tabs are the four slides
 * (Overview, Build process, Design, Tech stack), designed in each project's Figma file.
 * About Me renders AboutMe (tabs plus a slim contact sidebar).
 */
export function DetailDrawer({
  stationId,
  initialSlideId = null,
  evening,
  onClose,
  onNavigateStation,
  open = true,
  origin = null,
  studioReady = true,
  studioProgress = 100,
}: DetailDrawerProps) {
  const { stations } = useContent();
  const station = stationId ? stations[stationId] : null;
  const deck = stationId ? DECKS[stationId] : undefined;
  const resolveSlide = () => {
    if (!deck || !initialSlideId) return 0;
    const idx = deck.slides.findIndex((s) => s.id === initialSlideId);
    return idx >= 0 ? idx : 0;
  };
  const [slide, setSlide] = useState(resolveSlide);
  const modalRef = useRef<HTMLElement>(null);
  // Mount in the closed pose, then flip to open on the next frame so the entrance actually
  // transitions. CSS transitions reverse from wherever they are, so open/close is interruptible.
  const [entered, setEntered] = useState(false);
  const [growFrom, setGrowFrom] = useState<string | undefined>(undefined);

  useEffect(() => {
    setSlide(resolveSlide());
  }, [stationId, initialSlideId]);

  useLayoutEffect(() => {
    const el = modalRef.current;
    // offsetLeft/Top ignore the entrance transform, so this is the tablet's resting box.
    if (el && origin) setGrowFrom(`${origin.x - el.offsetLeft}px ${origin.y - el.offsetTop}px`);
    else setGrowFrom(undefined);
  }, [origin, stationId]);

  useEffect(() => {
    let raf2 = 0;
    const raf1 = requestAnimationFrame(() => {
      raf2 = requestAnimationFrame(() => setEntered(true));
    });
    return () => {
      cancelAnimationFrame(raf1);
      cancelAnimationFrame(raf2);
    };
  }, []);

  const shown = Boolean(station) && open && entered;
  useDialogFocusTrap(modalRef, shown, '.drawer__close');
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
        tabIndex={-1}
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
                    <PrimaryProjectLink station={station} />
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
                      extraTools={<SecondaryProjectLinks station={station} />}
                    />
                  </div>
                </div>
              </div>
            ) : (
              <AboutMe
                station={station}
                evening={evening}
                onNavigateStation={onNavigateStation}
                onClose={onClose}
                studioReady={studioReady}
                studioProgress={studioProgress}
              />
            )}
          </div>
        )}
      </aside>
    </div>
  );
}

/** Per-project brand for the open-app button: own mark, colours and font (see index.css). */
const BRANDS: Partial<Record<StationId, { label: string; mark: string; className: string; tag?: string }>> = {
  dnd: { label: 'Open Dungeon Tracker', mark: dtMark, className: 'brand-btn--dt', tag: 'Beta' },
  garden: { label: 'Open GardenLayer', mark: glMark, className: 'brand-btn--gl', tag: 'Alpha' },
  ev: { label: 'Visit EV Shortlist', mark: evMark, className: 'brand-btn--ev', tag: 'Coming soon' },
};

/** Branded open-app button in the top-right corner of the title row. */
function PrimaryProjectLink({ station }: { station: StationData }) {
  const brand = BRANDS[station.id];
  const primary = station.links.find((l) => l.primary);
  if (!primary) return null;
  return (
    <div className="tablet-tabs__links">
      {brand ? (
        <a
          href={primary.href}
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
      ) : (
        <a href={primary.href} target="_blank" rel="noreferrer noopener" className="project-link">
          <Icon name="external" size={20} />
          <span>{primary.label}</span>
          <span aria-hidden="true">↗</span>
        </a>
      )}
    </div>
  );
}

/** Secondary links (e.g. View on GitHub) in the tab row, right of the Light/Dark slide switch. */
function SecondaryProjectLinks({ station }: { station: StationData }) {
  const secondary = station.links.filter((l) => !l.primary);
  if (secondary.length === 0) return null;
  return (
    <>
      {secondary.map((link) => (
        <a key={link.label} href={link.href} target="_blank" rel="noreferrer noopener" className="project-link">
          <Icon name={link.href.includes('github.com') ? 'repo' : 'external'} size={18} />
          <span>{link.label}</span>
          <span aria-hidden="true">↗</span>
        </a>
      ))}
    </>
  );
}
