import {
  CSSProperties,
  HTMLAttributes,
  KeyboardEvent as ReactKeyboardEvent,
  PointerEvent as ReactPointerEvent,
  ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { slideUrl } from '../data/decks';
import { Block, Crop, Item, PhoneDeckData } from '../data/phoneDecks';
import { useContent } from '../data/contentStore';
import { Icon } from './Icon';
import dtMark from '../assets/pins/dungeontracker-d20.webp';
import glMark from '../assets/pins/gardenlayer-mark.webp';
import evMark from '../assets/logos/ev-shortlist-mark.svg';
import '../styles/phone-deck.css';

/**
 * Phones get the decks as real HTML (T-037, #95/#96) instead of the 16:9 slide images:
 * a full-screen sheet with a top bar, sticky tabs, one vertical scroll per slide, swipe between
 * slides and a sticky CTA bar. Content: src/data/phoneDecks.ts.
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

const MARKS: Record<string, string> = { dt: dtMark, gl: glMark, ev: evMark };
const FRAME_W = 1200;
const FRAME_H = 675;
const SLIDE_MS = 300;
const SWIPE_SHARE = 0.2;
const FLICK_SPEED = 0.45; // px per ms
const AXIS_SLOP = 8;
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
  samples: { x: number; t: number }[];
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
  const [entered, setEntered] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const [dragPx, setDragPx] = useState<number | null>(null);
  const [lightbox, setLightbox] = useState<{ crop: Crop; title: string } | null>(null);

  const anchorRef = useRef<HTMLSpanElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const viewportRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const tabsRef = useRef<HTMLDivElement>(null);
  const drag = useRef<Drag | null>(null);

  const count = data.slides.length;
  const theme = night ? 'night' : 'day';

  // Entrance: mount below the screen, rise on the next frame.
  useEffect(() => {
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setEntered(true)));
    sheetRef.current?.focus({ preventScroll: true });
    return () => cancelAnimationFrame(raf);
  }, []);

  // The tablet owns open/close (X, Esc, backdrop). Follow its closing state so the sheet leaves
  // with it instead of vanishing when DetailDrawer unmounts.
  useEffect(() => {
    const backdrop = anchorRef.current?.closest('.tablet-backdrop');
    if (!backdrop) return;
    const sync = () => setLeaving(backdrop.classList.contains('tablet-backdrop--closing'));
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(backdrop, { attributes: true, attributeFilter: ['class'] });
    return () => mo.disconnect();
  }, []);

  const close = () => {
    const btn = anchorRef.current?.closest('.tablet-modal')?.querySelector<HTMLButtonElement>('.drawer__close');
    btn?.click();
  };

  // Keep the active tab in view inside the scrolling tab row (without scrolling the page).
  useLayoutEffect(() => {
    const row = tabsRef.current;
    const tab = row?.querySelector<HTMLElement>(`[data-i="${index}"]`);
    if (!row || !tab) return;
    const left = tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2;
    row.scrollTo({ left: Math.max(0, left), behavior: reducedMotion() ? 'auto' : 'smooth' });
  }, [index]);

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

  // --- Swipe: 1:1 drag on the horizontal axis; vertical movement scrolls the slide. ---
  const width = () => viewportRef.current?.clientWidth || 1;

  const onPointerDown = (e: ReactPointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    // Catch a running slide transition where it is.
    let base = 0;
    const track = trackRef.current;
    if (track) {
      const m41 = new DOMMatrixReadOnly(getComputedStyle(track).transform).m41;
      base = m41 + index * width();
    }
    drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, mode: 'pending', base, dx: 0, samples: [] };
    if (Math.abs(base) > 1) {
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
      if (Math.abs(dx) < AXIS_SLOP && Math.abs(dy) < AXIS_SLOP) return;
      if (Math.abs(dy) >= Math.abs(dx)) {
        d.mode = 'scroll';
        return;
      }
      d.mode = 'drag';
      viewportRef.current?.setPointerCapture(e.pointerId);
    }
    let off = d.base + dx;
    // Rubber band past the first and last slide.
    if ((index === 0 && off > 0) || (index === count - 1 && off < 0)) off *= EDGE_RESIST;
    d.dx = off;
    d.samples.push({ x: e.clientX, t: e.timeStamp });
    if (d.samples.length > 6) d.samples.shift();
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
    const s = d.samples;
    const v = s.length > 1 ? (s[s.length - 1].x - s[0].x) / Math.max(1, s[s.length - 1].t - s[0].t) : 0;
    const share = d.dx / width();
    let next = index;
    if (!cancelled) {
      if (share < -SWIPE_SHARE || v < -FLICK_SPEED) next = index + 1;
      else if (share > SWIPE_SHARE || v > FLICK_SPEED) next = index - 1;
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

  const sheet = (
    <div
      ref={sheetRef}
      className={`pd pd--${data.prefix} ${night ? 'pd--dark' : 'pd--light'} ${entered && !leaving ? 'is-open' : ''}`}
      role="dialog"
      aria-modal="true"
      aria-label={`${data.name}: ${data.slides[index].title}`}
      tabIndex={-1}
      onKeyDown={onKeyDown}
    >
      <header className="pd-top">
        <div className="pd-top__bar">
          <img className="pd-top__mark" src={MARKS[data.prefix]} alt="" width={28} height={28} />
          <h2 className="pd-top__name">{data.name}</h2>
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
          <button type="button" className="pd-icon-btn" aria-label="Close" onClick={close}>
            <Icon name="close" size={22} />
          </button>
        </div>
        <div ref={tabsRef} className="pd-tabs" role="tablist" aria-label={`${data.name} slides`}>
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
      </header>

      <div
        ref={viewportRef}
        className="pd-viewport"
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
                {s.blocks.map((b, k) => (
                  <BlockView
                    key={k}
                    block={b}
                    prefix={data.prefix}
                    theme={theme}
                    onZoom={(crop, title) => setLightbox({ crop, title })}
                  />
                ))}
              </div>
            </section>
          ))}
        </div>
      </div>

      <footer className="pd-cta">
        {primary && (
          <a className="pd-cta__primary" href={primary.href} target="_blank" rel="noreferrer noopener">
            <span className="pd-cta__label">{data.cta}</span>
            <span className="pd-cta__arrow" aria-hidden="true">
              ↗
            </span>
          </a>
        )}
        {code && (
          <a className="pd-cta__secondary" href={code.href} target="_blank" rel="noreferrer noopener">
            <Icon name="repo" size={20} />
            <span>Open source code</span>
            <span className="pd-cta__arrow" aria-hidden="true">
              ↗
            </span>
          </a>
        )}
      </footer>

      {lightbox && (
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
        </div>
      )}
    </div>
  );

  return (
    <>
      <span ref={anchorRef} className="pd-anchor" aria-hidden="true" />
      {createPortal(sheet, document.body)}
    </>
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
  if (!text) return null;
  return (
    <details className="pd-more">
      <summary>
        <span>More</span>
        <svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true">
          <path d="m7 10 5 5 5-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </summary>
      <p>{text}</p>
    </details>
  );
}

function MeBadge() {
  return (
    <span className="pd-me">
      <Icon name="about" size={14} />
      Me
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
            <li key={c.title} className="pd-chip">
              <div className="pd-chip__head">
                <strong>{c.title}</strong>
                {c.me && <MeBadge />}
              </div>
              {c.text && <p>{c.text}</p>}
              <More text={c.more} />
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
  switch (block.kind) {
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
            <MeBadge /> {block.text}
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
            <article key={it.title} className="pd-card">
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
                {it.me && <MeBadge />}
              </div>
              <ItemBody item={it} />
            </article>
          ))}
        </div>
      );
    case 'quote':
      return (
        <figure className="pd-card pd-quote">
          <h3 className="pd-card__title">{block.title}</h3>
          <blockquote>“{block.text}”</blockquote>
        </figure>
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
                <article className={`pd-card pd-step ${st.tone ? `pd-step--${st.tone}` : ''}`}>
                  <div className="pd-card__head">
                    <h3 className="pd-card__title">{st.title}</h3>
                    {st.tag && <span className="pd-tag">{st.tag}</span>}
                    {st.me && <MeBadge />}
                  </div>
                  <ItemBody item={st} />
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
          <h3 className="pd-card__title">{block.title}</h3>
          <p className="pd-card__text">{block.text}</p>
          <More text={block.more} />
        </div>
      );
    case 'docs':
      return (
        <div className="pd-docs">
          <h3 className="pd-section-title">{block.title}</h3>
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
