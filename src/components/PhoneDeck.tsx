import {
  CSSProperties,
  HTMLAttributes,
  Fragment,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
  UIEvent as ReactUIEvent,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { slideUrl } from '../data/decks';
import { Block, Crop, Item, PhoneDeckData } from '../data/phoneDecks';
import { useContent } from '../data/contentStore';
import { Icon } from './Icon';
import dtLogoLight from '../assets/logos/DungeonTracker_logo_horizontal_light-mode.webp';
import dtLogoDark from '../assets/logos/DungeonTracker_logo_horizontal_dark-mode.webp';
import dtMarkLight from '../assets/logos/DungeonTracker_logo_d20-mark_light-mode.webp';
import dtMarkDark from '../assets/logos/DungeonTracker_logo_d20-mark_dark-mode.webp';
import glLogoLight from '../assets/logos/GardenLayer_logo_light-mode.webp';
import glLogoDark from '../assets/logos/GardenLayer_logo_dark-mode.webp';
import glMarkLight from '../assets/logos/GardenLayer_brandmark_light-mode.png';
import evMark from '../assets/logos/ev-shortlist-mark.svg';
import '../styles/phone-deck.css';

/**
 * Phones get the decks as real HTML (T-037, #95/#96, T-041 #119-#127) instead of the 16:9 slide
 * images: rendered inside the same device frame as About Me, with brand header logo, sticky
 * scrolling tabs, one vertical scroll per slide, horizontal swipe between slides, and a sticky
 * branded CTA bar. Content: src/data/phoneDecks.ts.
 *
 * Shown when the window is at most 640 px wide, or on a touch screen held in portrait.
 * Desktop and tablet (landscape) keep the image deck in SlideDeck.tsx.
 */
export const PHONE_DECK_QUERY =
  '(max-width: 640px), (pointer: coarse) and (orientation: portrait), (pointer: coarse) and (max-height: 520px)';

export function usePhoneDeck(): boolean {
  const get = () => typeof window !== 'undefined' && !!window.matchMedia?.(PHONE_DECK_QUERY).matches;
  const [on, setOn] = useState(get);
  useEffect(() => {
    const mq = window.matchMedia?.(PHONE_DECK_QUERY);
    if (!mq) return;
    const onChange = () => setOn(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return on;
}

const LOGOS: Record<string, { light: string; dark: string }> = {
  dt: { light: dtLogoLight, dark: dtLogoDark },
  gl: { light: glLogoLight, dark: glLogoDark },
};

const FRAME_W = 1200;
const FRAME_H = 675;
const SLIDE_MS = 300;
/** Minimum horizontal travel (px) to commit a swipe (#124). */
const SWIPE_MIN_PX = 50;
const AXIS_SLOP = 10;
const EDGE_RESIST = 0.3;

/** Slides that are not current: out of the tab order and the accessibility tree. */
const INERT = { inert: '' } as unknown as HTMLAttributes<HTMLElement>;

const reducedMotion = () =>
  typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

interface Drag {
  id: number;
  x: number;
  y: number;
  mode: 'pending' | 'drag' | 'scroll';
  base: number;
  dx: number;
}

export function PhoneDeck({
  data,
  initialNight,
  index,
  setIndex,
}: {
  data: PhoneDeckData;
  initialNight: boolean;
  index: number;
  setIndex: (i: number) => void;
}) {
  const { stations } = useContent();
  const station = stations[data.station];
  const primary = station?.links.find((l) => l.primary);
  const code = data.code ? station?.links.find((l) => l.href.includes('github.com')) : undefined;

  const [night, setNight] = useState(initialNight);
  const [dragPx, setDragPx] = useState<number | null>(null);
  const [lightbox, setLightbox] = useState<{ crop: Crop; title: string } | null>(null);
  const [tabOverflow, setTabOverflow] = useState({ left: false, right: false });
  // The CTA bar slides away while reading down and comes back on scroll-up or at the end (Menno, 9 Dec).
  const [ctaHidden, setCtaHidden] = useState(false);
  const lastScroll = useRef(0);

  const sheetRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);

  const count = data.slides.length;

  useEffect(() => {
    setCtaHidden(false);
    lastScroll.current = 0;
  }, [index]);

  const onSlideScroll = (e: ReactUIEvent<HTMLDivElement>) => {
    const el = e.target as HTMLElement;
    if (!el.classList?.contains('pd-slide')) return;
    const top = el.scrollTop;
    const delta = top - lastScroll.current;
    if (Math.abs(delta) < 6) return;
    lastScroll.current = top;
    const atEnd = top + el.clientHeight >= el.scrollHeight - 8;
    setCtaHidden(delta > 0 && top > 48 && !atEnd);
  };
  const theme = night ? 'night' : 'day';
  const headerLogo = LOGOS[data.prefix];

  // Put PhoneDeck inside the About Me device frame (#121) and stamp the brand on the modal (#127).
  // Use data-* attributes (not classList) so DetailDrawer re-renders never overwrite them.
  useLayoutEffect(() => {
    const el = sheetRef.current;
    const backdrop = el?.closest('.tablet-backdrop') as HTMLElement | null;
    const modal = el?.closest('.tablet-modal') as HTMLElement | null;
    if (backdrop) backdrop.dataset.phoneDeck = '1';
    if (modal) {
      modal.dataset.phoneDeck = '1';
      modal.dataset.deckBrand = data.prefix;
    }
    return () => {
      if (backdrop) delete backdrop.dataset.phoneDeck;
      if (modal) {
        delete modal.dataset.phoneDeck;
        delete modal.dataset.deckBrand;
      }
    };
  }, [data.prefix]);

  useEffect(() => {
    sheetRef.current?.focus({ preventScroll: true });
  }, []);

  const syncTabScroll = useCallback(() => {
    const row = tabsRef.current;
    if (!row) return;
    const left = row.scrollLeft > 2;
    const right = row.scrollLeft + row.clientWidth < row.scrollWidth - 2;
    setTabOverflow((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, []);

  // Keep the active tab in view inside the scrolling tab row (without scrolling the page).
  useLayoutEffect(() => {
    const row = tabsRef.current;
    const tab = row?.querySelector<HTMLElement>(`[data-i="${index}"]`);
    if (!row || !tab) return;
    const left = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
    row.scrollTo({ left: Math.max(0, left), behavior: reducedMotion() ? 'auto' : 'smooth' });
    syncTabScroll();
    const t = window.setTimeout(syncTabScroll, 320);
    return () => window.clearTimeout(t);
  }, [index, syncTabScroll]);

  useEffect(() => {
    const row = tabsRef.current;
    if (!row) return;
    syncTabScroll();
    const ro = new ResizeObserver(syncTabScroll);
    ro.observe(row);
    return () => ro.disconnect();
  }, [syncTabScroll]);

  const scrollTabs = (dir: -1 | 1) => {
    const row = tabsRef.current;
    if (!row) return;
    const step = Math.max(110, Math.round(row.clientWidth * 0.45));
    row.scrollBy({ left: dir * step, behavior: reducedMotion() ? 'auto' : 'smooth' });
  };

  // Prevent browser scroll/back-gesture from cancelling an active horizontal slide drag (#124).
  useEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const onTouchMove = (e: TouchEvent) => {
      if (drag.current?.mode === 'drag') e.preventDefault();
    };
    el.addEventListener('touchmove', onTouchMove, { passive: false });
    return () => el.removeEventListener('touchmove', onTouchMove);
  }, []);

  // Esc closes the full-screen image first, without also closing the deck.
  useEffect(() => {
    if (!lightbox) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      e.preventDefault();
      setLightbox(null);
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [lightbox]);

  const go = (i: number) => {
    const next = Math.max(0, Math.min(count - 1, i));
    if (next !== index) setIndex(next);
  };

  // --- Swipe (#124): 1:1 drag on clearly horizontal gestures (> 30 deg from vertical, > 50 px). ---
  const width = () => viewportRef.current?.clientWidth || 1;

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    let base = 0;
    const track = trackRef.current;
    if (track) {
      const m41 = new DOMMatrixReadOnly(getComputedStyle(track).transform).m41;
      const diff = m41 + index * width();
      base = Math.abs(diff) > 2 ? diff : 0;
    }
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, mode: 'pending', base, dx: 0 };
    if (Math.abs(base) > 2) {
      drag.current.mode = 'drag';
      setDragPx(base);
    }
  };

  const onPointerMove = (e: ReactPointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || d.mode === 'scroll') return;
    const dx = e.clientX - d.x;
    const dy = e.clientY - d.y;
    if (d.mode === 'pending') {
      if (Math.hypot(dx, dy) < AXIS_SLOP) return;
      // Require clearly horizontal movement (> 45 deg from vertical, strictly > 30 deg).
      if (Math.abs(dx) <= Math.abs(dy)) {
        d.mode = 'scroll';
        return;
      }
      d.mode = 'drag';
      try {
        viewportRef.current?.setPointerCapture(e.pointerId);
      } catch {
        /* pointer already released */
      }
    }
    let off = d.base + dx;
    // Rubber band past the first and last slide.
    if ((index === 0 && off > 0) || (index === count - 1 && off < 0)) off *= EDGE_RESIST;
    d.dx = off;
    setDragPx(off);
  };

  const endPointer = (e: ReactPointerEvent<HTMLDivElement>, cancelled: boolean) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (d.mode !== 'drag') {
      setDragPx(null);
      return;
    }
    let next = index;
    if (!cancelled && Math.abs(d.dx) > SWIPE_MIN_PX) {
      if (d.dx < 0) next = index + 1;
      else if (d.dx > 0) next = index - 1;
    }
    setDragPx(null);
    go(next);
  };

  const onKeyDown = (e: ReactKeyboardEvent<HTMLDivElement>) => {
    const t = e.target as HTMLElement;
    if (t.closest('input, textarea')) return;
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(index - 1);
    }
  };

  const dragging = dragPx !== null;
  const trackStyle: CSSProperties = {
    transform: `translate3d(calc(${-index * 100}% + ${dragging ? dragPx : 0}px), 0, 0)`,
    transition: dragging || reducedMotion() ? 'none' : `transform ${SLIDE_MS}ms cubic-bezier(0.22, 1, 0.36, 1)`,
  };

  // CTA brandmark left of the label (#120).
  // DT light CTA uses dark --sea (#1E4E68) -> lantern gold foil mark; dark CTA uses light --sea (#72B4CF) -> copper foil mark.
  const ctaMark =
    data.prefix === 'dt'
      ? night
        ? dtMarkLight
        : dtMarkDark
      : data.prefix === 'gl'
        ? glMarkLight
        : evMark;

  return (
    <div
      ref={sheetRef}
      className={`pd pd--${data.prefix} ${night ? 'pd--dark' : 'pd--light'}`}
      aria-label={`${data.name}: ${data.slides[index].title}`}
      tabIndex={-1}
      onKeyDown={onKeyDown}
    >
      <header className="pd-top">
        <div className="pd-top__bar">
          {headerLogo ? (
            <h2 className="pd-top__brand">
              <img
                className="pd-top__logo"
                src={night ? headerLogo.dark : headerLogo.light}
                alt={data.name}
                height={32}
              />
            </h2>
          ) : (
            <>
              <img className="pd-top__mark" src={evMark} alt="" width={28} height={28} />
              <h2 className="pd-top__name">{data.name}</h2>
            </>
          )}
          <button
            type="button"
            role="switch"
            aria-checked={night}
            aria-label="Dark mode"
            className="pd-icon-btn"
            onClick={() => setNight((n) => !n)}
          >
            <Icon name={night ? 'evening' : 'day'} size={22} />
          </button>
        </div>
        <div className={`pd-tabs-wrap ${tabOverflow.left ? 'has-left' : ''} ${tabOverflow.right ? 'has-right' : ''}`}>
          <div
            ref={tabsRef}
            className="pd-tabs"
            role="tablist"
            aria-label={`${data.name} slides`}
            onScroll={syncTabScroll}
          >
            {data.slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                data-i={i}
                id={`pd-tab-${s.id}`}
                aria-selected={i === index}
                aria-controls={`pd-panel-${s.id}`}
                tabIndex={i === index ? 0 : -1}
                className={`pd-tab ${i === index ? 'is-active' : ''}`}
                onClick={() => go(i)}
              >
                {s.title}
              </button>
            ))}
          </div>
          {tabOverflow.left && (
            <button
              type="button"
              className="pd-tabs__nav pd-tabs__nav--left"
              aria-label="Scroll tabs left"
              onClick={() => scrollTabs(-1)}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path
                  d="M15 6 9 12l6 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}
          {tabOverflow.right && (
            <button
              type="button"
              className="pd-tabs__nav pd-tabs__nav--right"
              aria-label="Scroll tabs right"
              onClick={() => scrollTabs(1)}
            >
              <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
                <path
                  d="m9 6 6 6-6 6"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </button>
          )}
        </div>
      </header>

      <div
        ref={viewportRef}
        className="pd-viewport"
        onScrollCapture={onSlideScroll}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={(e) => endPointer(e, false)}
        onPointerCancel={(e) => endPointer(e, true)}
      >
        <div ref={trackRef} className={`pd-track ${dragging ? 'is-dragging' : ''}`} style={trackStyle}>
          {data.slides.map((s, i) => (
            <section
              key={s.id}
              id={`pd-panel-${s.id}`}
              className="pd-slide"
              role="tabpanel"
              aria-labelledby={`pd-tab-${s.id}`}
              aria-hidden={i !== index}
              {...(i !== index ? INERT : {})}
            >
              <div className="pd-slide__inner">
                {s.blocks.map((b, k) => {
                  const view = (
                    <BlockView
                      block={b}
                      prefix={data.prefix}
                      theme={theme}
                      onZoom={(crop, title) => setLightbox({ crop, title })}
                    />
                  );
                  return b.section ? (
                    <section key={k} className="pd-sec">
                      <h3 className="pd-sec__title">{b.section}</h3>
                      {view}
                    </section>
                  ) : (
                    <Fragment key={k}>{view}</Fragment>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      </div>

      <footer className={`pd-cta ${ctaHidden ? 'pd-cta--hidden' : ''}`}>
        {primary && (
          <a className="pd-cta__primary" href={primary.href} target="_blank" rel="noreferrer noopener">
            <img className="pd-cta__mark" src={ctaMark} alt="" width={24} height={24} />
            <span className="pd-cta__label">{data.cta}</span>
            <span className="pd-cta__arrow" aria-hidden="true">
              ↗
            </span>
          </a>
        )}
        {code && (
          <a
            className="pd-cta__secondary"
            href={code.href}
            target="_blank"
            rel="noreferrer noopener"
            aria-label="Source code on GitHub (opens in new tab)"
            title="Source code on GitHub"
          >
            <Icon name="repo" size={22} />
          </a>
        )}
      </footer>

      {lightbox &&
        createPortal(
          <div
            className="pd-lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={lightbox.title}
            onClick={() => setLightbox(null)}
          >
            <button type="button" className="pd-icon-btn pd-lightbox__close" aria-label="Close image" autoFocus>
              <Icon name="close" size={22} />
            </button>
            <CropImage crop={lightbox.crop} prefix={data.prefix} theme={theme} className="pd-lightbox__img" />
            <p className="pd-lightbox__title">{lightbox.title}</p>
          </div>,
          document.body,
        )}
    </div>
  );
}

function CropImage({
  crop,
  prefix,
  theme,
  className,
}: {
  crop: Crop;
  prefix: string;
  theme: 'day' | 'night';
  className?: string;
}) {
  const [x, y, w, h] = crop.rect;
  const style: CSSProperties = {
    aspectRatio: `${w} / ${h}`,
    ['--pd-ratio' as string]: String(w / h),
    backgroundImage: `url("${slideUrl(prefix, '169', theme, crop.slide)}")`,
    backgroundSize: `${(FRAME_W / w) * 100}% auto`,
    backgroundPosition: `${(x / (FRAME_W - w)) * 100}% ${(y / (FRAME_H - h)) * 100}%`,
  };
  return <div className={`pd-crop ${className ?? ''}`} style={style} role="img" aria-hidden="true" />;
}

function More({ text }: { text?: string }) {
  const [open, setOpen] = useState(false);
  const bodyId = useId();
  if (!text) return null;
  return (
    <div className={`pd-more ${open ? 'is-open' : ''}`}>
      {open && (
        <div id={bodyId} className="pd-more__body">
          <p>{text}</p>
        </div>
      )}
      <button
        type="button"
        className="pd-more__btn"
        aria-expanded={open}
        aria-controls={bodyId}
        onClick={() => setOpen((o) => !o)}
      >
        <span>{open ? 'Less' : 'More'}</span>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path
            d="m7 10 5 5 5-5"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>
    </div>
  );
}

function MeBadge({ inline }: { inline?: boolean }) {
  return (
    <span
      className={inline ? 'pd-me pd-me--inline' : 'pd-me'}
      role="img"
      aria-label="My step"
      title="My step"
    >
      <Icon name="about" size={16} />
    </span>
  );
}

function ItemBody({ item }: { item: Item }) {
  return (
    <>
      {item.text && <p className="pd-card__text">{item.text}</p>}
      {item.bullets && (
        <ul className="pd-bullets">
          {item.bullets.map((b) => (
            <li key={b}>{b}</li>
          ))}
        </ul>
      )}
      {item.chips && (
        <ul className="pd-chips">
          {item.chips.map((c) => (
            <li key={c.title} className={`pd-chip ${c.me ? 'has-me' : ''}`}>
              <div className="pd-chip__head">
                <strong>{c.title}</strong>
              </div>
              {c.text && <p>{c.text}</p>}
              <More text={c.more} />
              {c.me && <MeBadge />}
            </li>
          ))}
        </ul>
      )}
      <More text={item.more} />
    </>
  );
}

function BlockView({
  block,
  prefix,
  theme,
  onZoom,
}: {
  block: Block;
  prefix: string;
  theme: 'day' | 'night';
  onZoom: (crop: Crop, title: string) => void;
}): ReactNode {
  // A section heading that repeats a block's own title replaces it.
  const ownTitle = (t: string) => block.section !== t;
  switch (block.kind) {
    case 'tldr':
      return (
        <div className="pd-card pd-tldr">
          <p>{block.text}</p>
        </div>
      );
    case 'hero':
      return (
        <div className="pd-hero">
          <h3 className="pd-hero__title">{block.title}</h3>
          <p className="pd-hero__text">{block.text}</p>
        </div>
      );
    case 'role':
      return (
        <div className="pd-card pd-role">
          <p className="pd-role__text">
            <MeBadge inline /> {block.text}
          </p>
          <More text={block.more} />
        </div>
      );
    case 'status':
      return (
        <div className="pd-card pd-status">
          <div className="pd-status__head">
            <span className="pd-status__dot" aria-hidden="true" />
            <h3 className="pd-card__title">{block.title}</h3>
          </div>
          <p className="pd-status__url">{block.url}</p>
          <div className="pd-badges">
            {block.badges.map((b) => (
              <span key={b} className="pd-badge">
                {b}
              </span>
            ))}
          </div>
          <p className="pd-status__meta">
            <Icon name="time" size={18} />
            {block.meta}
          </p>
          <More text={block.more} />
        </div>
      );
    case 'cards':
      return (
        <div className="pd-cards">
          {block.items.map((it) => (
            <article key={it.title} className={`pd-card ${it.me ? 'has-me' : ''}`}>
              {it.crop && (
                <button
                  type="button"
                  className="pd-crop-btn"
                  aria-label={`View ${it.title} full screen`}
                  onClick={() => onZoom(it.crop!, it.title)}
                >
                  <CropImage crop={it.crop} prefix={prefix} theme={theme} />
                </button>
              )}
              <div className="pd-card__head">
                <h3 className="pd-card__title">{it.title}</h3>
              </div>
              <ItemBody item={it} />
              {it.me && <MeBadge />}
            </article>
          ))}
        </div>
      );
    case 'quote':
      return (
        <div className="pd-card pd-story">
          {ownTitle(block.title) && <h3 className="pd-card__title">{block.title}</h3>}
          {block.text.split('\n\n').map((para, i) => (
            <p
              key={i}
              className="pd-card__text"
              style={{ whiteSpace: 'pre-line', ...(i > 0 ? { marginTop: '0.65em' } : {}) }}
            >
              {para}
            </p>
          ))}
        </div>
      );
    case 'stats':
      return (
        <div className="pd-stats">
          {block.items.map((s) => (
            <div key={s.label} className="pd-card pd-stat">
              <p className="pd-stat__value">{s.value}</p>
              <p className="pd-stat__label">{s.label}</p>
              <More text={s.more} />
            </div>
          ))}
        </div>
      );
    case 'timeline':
      return (
        <div className="pd-timeline-wrap">
          <h3 className="pd-section-title">{block.title}</h3>
          <ol className="pd-timeline">
            {block.items.map((t) => (
              <li key={t.date} className={`pd-tl ${t.now ? 'is-now' : ''}`}>
                <span className="pd-tl__date">
                  {t.date}
                  {t.now && <span className="pd-tl__sub">4 Dec 2026</span>}
                </span>
                <span className="pd-tl__dot" aria-hidden="true" />
                <p className="pd-tl__text">{t.text}</p>
              </li>
            ))}
          </ol>
        </div>
      );
    case 'flow': {
      let last = '';
      return (
        <ol className="pd-flow">
          {block.steps.map((st, i) => {
            const showStage = st.stage !== last;
            last = st.stage;
            return (
              <li key={`${st.stage}-${st.title}`} className="pd-flow__item">
                {i > 0 && (
                  <span className="pd-flow__arrow" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="22" height="22">
                      <path
                        d="M12 4v15m-6-6 6 6 6-6"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />
                    </svg>
                  </span>
                )}
                {showStage && <p className="pd-flow__stage">{st.stage}</p>}
                <article className={`pd-card pd-step ${st.tone ? `pd-step--${st.tone}` : ''} ${st.me ? 'has-me' : ''}`}>
                  <div className="pd-card__head">
                    <h3 className="pd-card__title">{st.title}</h3>
                    {st.tag && <span className="pd-tag">{st.tag}</span>}
                  </div>
                  <ItemBody item={st} />
                  {st.me && <MeBadge />}
                </article>
              </li>
            );
          })}
        </ol>
      );
    }
    case 'note':
      return (
        <div className="pd-card pd-note">
          {ownTitle(block.title) && <h3 className="pd-card__title">{block.title}</h3>}
          <p className="pd-card__text">{block.text}</p>
          <More text={block.more} />
        </div>
      );
    case 'docs':
      return (
        <div className="pd-docs">
          {ownTitle(block.title) && <h3 className="pd-section-title">{block.title}</h3>}
          <ul>
            {block.items.map((d) => (
              <li key={d.name} className="pd-doc">
                <code>{d.name}</code>
                <p>{d.text}</p>
              </li>
            ))}
          </ul>
        </div>
      );
    case 'panels':
      return (
        <div className="pd-panels">
          {block.items.map((p) => (
            <figure key={p.title} className="pd-card pd-panel">
              <button
                type="button"
                className="pd-crop-btn"
                aria-label={`View ${p.title} full screen`}
                onClick={() => onZoom(p.crop, p.title)}
              >
                <CropImage crop={p.crop} prefix={prefix} theme={theme} />
                <span className="pd-crop-btn__hint" aria-hidden="true">
                  Tap to enlarge
                </span>
              </button>
              <figcaption>
                <h3 className="pd-card__title">{p.title}</h3>
                <p className="pd-card__text">{p.text}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      );
    case 'layers':
      return (
        <ol className="pd-layers">
          {block.items.map((l, i) => (
            <li key={l.name} className="pd-card pd-layer">
              <h3 className="pd-layer__name">
                <span className="pd-layer__n">{i + 1}</span>
                {l.name}
              </h3>
              <dl>
                {l.items.map((it) => (
                  <div key={it.title} className="pd-layer__item">
                    <dt>{it.title}</dt>
                    <dd>{it.text}</dd>
                  </div>
                ))}
              </dl>
            </li>
          ))}
        </ol>
      );
  }
}
