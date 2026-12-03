import { CSSProperties, KeyboardEvent, PointerEvent, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Deck, Ratio, Rect, slideUrl } from '../data/decks';

const SIZE: Record<Ratio, [number, number]> = { '169': [1200, 675], '43': [1024, 768] };
/** Below this stage width the slides switch to the 4:3 layout with a readable notes list underneath. */
const PHONE_WIDTH = 560;
/** ~20% wider than the old 280 px tooltip. */
const TIP_WIDTH = 336;
/** Side arrows: button size + gap to the slide. Reserved on both sides so they never cover it. */
const ARROW = 44;
const ARROW_GAP = 14;
/** Paper mat drawn around the slide with box-shadow spread (index.css .deck__frame). */
const MAT = 8;
const SLIDE_MS = 280;
const SLIDE_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

/**
 * Interactive slide deck for a project popup: one Figma-exported WebP per slide, with focusable
 * hotspots over the cards that show their tooltip on hover, keyboard focus and tap (each hotspot
 * carries a small "?" badge so touch users can find them).
 * Full screen fills the tablet's screen, not the page.
 * Picks the 4:3 layout when the stage is narrower than 1.5 : 1, the 16:9 layout otherwise.
 * Pass `index` + `onIndexChange` when the popup picks the slide; the deck then shows the slide
 * tabs above the slide instead of its own title and dots.
 */
export function SlideDeck({
  deck,
  evening,
  index: controlledIndex,
  onIndexChange,
}: {
  deck: Deck;
  evening: boolean;
  index?: number;
  onIndexChange?: (i: number) => void;
}) {
  const [full, setFull] = useState(false);
  const [ownIndex, setOwnIndex] = useState(0);
  const controlled = controlledIndex !== undefined;
  const index = controlled ? controlledIndex : ownIndex;
  const setIndex = (i: number) => (controlled ? onIndexChange?.(i) : setOwnIndex(i));
  // A deck with its own defaultTheme opens in that theme whatever the site shows (DT dark, GL
  // light); otherwise the theme follows the scene when the deck opens. Either way it then stays
  // put (the scene's day cycle is 96 s) and the Light/Dark switch flips it for this deck only.
  const [night, setNight] = useState(deck.defaultTheme ? deck.defaultTheme === 'dark' : evening);
  return (
    <DeckBody
      deck={deck}
      full={full}
      onToggleFull={() => setFull((f) => !f)}
      index={index}
      setIndex={setIndex}
      night={night}
      setNight={setNight}
      controlled={controlled}
    />
  );
}

interface SlideAnim {
  /** Slide index that is currently shown (or arriving). */
  at: number;
  /** Slide index that is leaving, if a transition is running. */
  from: number | null;
  /** +1 = moving forward (new slide enters from the right), -1 = backward. */
  dir: number;
  /** Bumped on every change, so a stale "finished" callback can't clear a newer transition. */
  n: number;
}

function DeckBody({
  deck,
  full,
  onToggleFull,
  index,
  setIndex,
  night,
  setNight,
  controlled,
}: {
  deck: Deck;
  full: boolean;
  onToggleFull: () => void;
  index: number;
  setIndex: (i: number) => void;
  night: boolean;
  setNight: (fn: (n: boolean) => boolean) => void;
  controlled: boolean;
}) {
  const [pinned, setPinned] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [box, setBox] = useState({ w: 0, h: 0 });
  const viewportRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const layerRefs = useRef(new Map<number, HTMLDivElement>());
  const swipe = useRef<{ x: number; y: number } | null>(null);
  // Focus from a click shouldn't pin the tooltip before the click handler toggles it.
  const pointerFocus = useRef(false);
  // Crossfade the images only when the Light/Dark switch flips, not on every slide change.
  const themeFlippedAt = useRef(0);

  // Which slide is arriving and which is leaving. Derived during render so the very first frame
  // after a change already has both layers (no flash of the new slide in place).
  const [anim, setAnim] = useState<SlideAnim>({ at: index, from: null, dir: 0, n: 0 });
  if (anim.at !== index) {
    setAnim({ at: index, from: anim.at, dir: index > anim.at ? 1 : -1, n: anim.n + 1 });
  }

  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      setBox({ w: width, h: height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    if (full) rootRef.current?.focus();
  }, [full]);

  // Run the slide transition with the Web Animations API so it can be interrupted. Layers are
  // keyed by slide index, so a slide that is still on screen (mid-flight or at rest) keeps its
  // element: both layers start from wherever they are now. Only a freshly mounted slide starts
  // off-screen on the side it comes from.
  const shownLayers = useRef(new Set<number>([index]));
  useLayoutEffect(() => {
    const before = shownLayers.current;
    shownLayers.current = new Set(anim.from === null ? [anim.at] : [anim.from, anim.at]);
    if (anim.from === null) return;
    const incoming = layerRefs.current.get(anim.at);
    const leaving = layerRefs.current.get(anim.from);
    const opts: KeyframeAnimationOptions = { duration: SLIDE_MS, easing: SLIDE_EASE, fill: 'both' };
    const n = anim.n;
    const done = () => setAnim((a) => (a.n === n ? { ...a, from: null } : a));
    const wasShown = before.has(anim.at);

    if (reducedMotion()) {
      const opacity = (el?: HTMLElement) => (el ? Number(getComputedStyle(el).opacity) : 1);
      const inFrom = wasShown ? opacity(incoming) : 0;
      const outFrom = opacity(leaving);
      incoming?.getAnimations().forEach((a) => a.cancel());
      leaving?.getAnimations().forEach((a) => a.cancel());
      leaving?.animate([{ opacity: outFrom }, { opacity: 0 }], { ...opts, easing: 'ease' });
      const a = incoming?.animate([{ opacity: inFrom }, { opacity: 1 }], { ...opts, easing: 'ease' });
      if (a) a.onfinish = done;
      else done();
      return;
    }

    // Current offset as a fraction of the layer width, including any running animation.
    const offset = (el?: HTMLElement) => {
      if (!el || !el.offsetWidth) return 0;
      return new DOMMatrixReadOnly(getComputedStyle(el).transform).m41 / el.offsetWidth;
    };
    const inFrom = wasShown ? offset(incoming) : anim.dir;
    const outFrom = offset(leaving);
    incoming?.getAnimations().forEach((a) => a.cancel());
    leaving?.getAnimations().forEach((a) => a.cancel());
    leaving?.animate(
      [{ transform: `translateX(${outFrom * 100}%)` }, { transform: `translateX(${-anim.dir * 100}%)` }],
      opts,
    );
    const a = incoming?.animate(
      [{ transform: `translateX(${inFrom * 100}%)` }, { transform: 'translateX(0)' }],
      opts,
    );
    if (a) a.onfinish = done;
    else done();
  }, [anim]);

  const count = deck.slides.length;
  const slide = deck.slides[index];
  const theme = night ? 'night' : 'day';
  const phone = box.w > 0 && box.w < PHONE_WIDTH;
  const sideSpace = phone ? 2 : 2 * (ARROW + ARROW_GAP + MAT);
  const room = { w: Math.max(0, box.w - sideSpace), h: Math.max(0, box.h - 2 * MAT) };
  const ratio: Ratio = phone || (room.h > 0 && room.w / room.h < 1.5) ? '43' : '169';
  const [W, H] = SIZE[ratio];
  // On a phone the slide is as wide as the screen and the page scrolls; elsewhere it fits the box.
  const scale = phone ? room.w / W : room.w && room.h ? Math.min(room.w / W, room.h / H) : 0;
  const active = pinned ?? hovered;
  // Hotspots that exist in this layout, biggest first so nested cards sit on top of their parent.
  const spots = slide.hotspots
    .map((spot) => ({ spot, rect: ratio === '169' ? spot.r169 : spot.r43 }))
    .filter((s): s is { spot: (typeof slide.hotspots)[number]; rect: Rect } => Boolean(s.rect))
    .sort((a, b) => b.rect[2] * b.rect[3] - a.rect[2] * a.rect[3]);

  // Warm the cache for the neighbouring slides so arrowing through feels instant.
  useEffect(() => {
    for (const i of [index - 1, index + 1]) {
      if (i < 0 || i >= count) continue;
      const img = new Image();
      img.src = slideUrl(deck.prefix, ratio, theme, i);
    }
  }, [deck.prefix, index, count, ratio, theme]);

  const go = (next: number) => {
    setIndex(Math.max(0, Math.min(count - 1, next)));
    setPinned(null);
    setHovered(null);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight') {
      e.preventDefault();
      go(index + 1);
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      go(index - 1);
    } else if (e.key === 'Escape') {
      if (active !== null) {
        e.stopPropagation();
        setPinned(null);
        setHovered(null);
      } else if (full) {
        e.stopPropagation();
        onToggleFull();
      }
    }
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType !== 'mouse') swipe.current = { x: e.clientX, y: e.clientY };
  };
  const onPointerUp = (e: PointerEvent<HTMLDivElement>) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) go(index + (dx < 0 ? 1 : -1));
  };

  const tipId = `deck-tip-${deck.prefix}`;
  const setLayer = (n: number) => (el: HTMLDivElement | null) => {
    if (el) layerRefs.current.set(n, el);
    else layerRefs.current.delete(n);
  };
  const layer = (i: number, leaving: boolean) => (
    <div key={i} ref={setLayer(i)} className="deck__layer" aria-hidden={leaving || undefined}>
      <img
        key={`${ratio}-${theme}`}
        className={`deck__img ${performance.now() - themeFlippedAt.current < 400 ? 'deck__img--fade' : ''}`}
        src={slideUrl(deck.prefix, ratio, theme, i)}
        alt=""
        draggable={false}
      />
    </div>
  );

  return (
    <div
      ref={rootRef}
      className={`deck ${full ? 'deck--full' : ''} ${phone ? 'deck--phone' : ''}`}
      role="region"
      aria-roledescription="carousel"
      aria-label={`${deck.name} slides`}
      tabIndex={-1}
      onKeyDown={onKeyDown}
    >
      <div className="deck__bar">
        {controlled ? (
          <div className="deck__tabs" role="tablist" aria-label={`${deck.name} slides`}>
            {deck.slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                id={`tab-${s.id}`}
                aria-selected={index === i}
                aria-controls="panel-deck"
                tabIndex={index === i ? 0 : -1}
                className={`tablet-tab ${index === i ? 'is-active' : ''}`}
                onClick={() => go(i)}
              >
                {s.title}
              </button>
            ))}
          </div>
        ) : (
          <p className="deck__title" aria-live="polite">
            <span className="deck__count">
              {index + 1} / {count}
            </span>
            {slide.title}
          </p>
        )}
        <div className="deck__tools">
          <button
            type="button"
            role="switch"
            aria-checked={night}
            aria-label="Dark slides"
            className="deck__switch"
            onClick={() => {
              themeFlippedAt.current = performance.now();
              setNight((n) => !n);
            }}
          >
            <span className={`deck__switch-text ${night ? '' : 'is-on'}`} aria-hidden="true">
              Light
            </span>
            <span className="deck__switch-track" aria-hidden="true">
              <span className="deck__switch-thumb" />
            </span>
            <span className={`deck__switch-text ${night ? 'is-on' : ''}`} aria-hidden="true">
              Dark
            </span>
          </button>
          {!phone && (
            <button
              type="button"
              className="deck__tool deck__tool--icon"
              onClick={onToggleFull}
              aria-pressed={full}
              aria-label={full ? 'Exit full screen' : 'Full screen'}
              title={full ? 'Exit full screen' : 'Full screen'}
            >
              {full ? <CollapseIcon /> : <ExpandIcon />}
              <span className="deck__tool-label">{full ? 'Exit full screen' : 'Full screen'}</span>
            </button>
          )}
        </div>
      </div>

      <div
        ref={viewportRef}
        className={`deck__viewport ${phone ? 'deck__viewport--phone' : ''}`}
        onPointerDown={onPointerDown}
        onPointerUp={onPointerUp}
      >
        {scale > 0 && (
          <div className="deck__stage">
            {!phone && (
              <button
                type="button"
                className="deck__arrow"
                onClick={() => go(index - 1)}
                disabled={index === 0}
                aria-label="Previous slide"
              >
                <Chevron dir="left" />
              </button>
            )}
            <div className="deck__frame" style={{ width: W * scale, height: H * scale }}>
              <div className="deck__track">
                {/* Stable DOM order (by slide index) so a reversing slide keeps its element. */}
                {(anim.from === null ? [index] : [anim.from, index].sort((x, y) => x - y)).map((i) =>
                  layer(i, i !== index),
                )}
              </div>
              <p className="sr-only">{slide.lead}</p>
              {spots.map(({ spot, rect }, i) => {
                const [x, y, w, h] = rect;
                const style: CSSProperties = {
                  left: x * scale,
                  top: y * scale,
                  width: w * scale,
                  height: h * scale,
                };
                return (
                  <button
                    key={`${index}-${spot.label}`}
                    type="button"
                    className={`deck__spot ${active === i ? 'is-active' : ''}`}
                    style={style}
                    aria-label={spot.label}
                    aria-describedby={active === i ? tipId : undefined}
                    aria-expanded={pinned === i}
                    onPointerEnter={(e) => e.pointerType === 'mouse' && setHovered(i)}
                    onPointerLeave={(e) => e.pointerType === 'mouse' && setHovered((v) => (v === i ? null : v))}
                    onPointerDown={() => {
                      pointerFocus.current = true;
                    }}
                    onFocus={() => {
                      if (!pointerFocus.current) setPinned(i);
                      pointerFocus.current = false;
                    }}
                    onBlur={() => setPinned((v) => (v === i ? null : v))}
                    onClick={(e) => {
                      pointerFocus.current = false;
                      // A second tap on the same card closes it.
                      if (pinned === i && e.detail > 0) {
                        setPinned(null);
                        (e.currentTarget as HTMLButtonElement).blur();
                      } else {
                        setPinned(i);
                      }
                    }}
                  >
                    <span className="deck__spot-q" aria-hidden="true">
                      ?
                    </span>
                  </button>
                );
              })}
              {active !== null && spots[active] && (
                <Tooltip
                  id={tipId}
                  label={spots[active].spot.label}
                  text={spots[active].spot.tip}
                  rect={spots[active].rect}
                  scale={scale}
                  slideW={W * scale}
                  slideH={H * scale}
                />
              )}
            </div>
            {!phone && (
              <button
                type="button"
                className="deck__arrow"
                onClick={() => go(index + 1)}
                disabled={index === count - 1}
                aria-label="Next slide"
              >
                <Chevron dir="right" />
              </button>
            )}
          </div>
        )}
      </div>

      {phone && <PhoneNotes deck={deck} index={index} />}

      <p className="deck__hint">
        {phone ? 'Tap a ? for details, swipe for the next slide.' : 'Hover a card or click its ? for details. Arrow keys change slides.'}{' '}
        Numbers as of {deck.snapshot}.
      </p>
    </div>
  );
}

function Tooltip({
  id,
  label,
  text,
  rect,
  scale,
  slideW,
  slideH,
}: {
  id: string;
  label: string;
  text: string;
  rect: Rect;
  scale: number;
  slideW: number;
  slideH: number;
}) {
  const [x, y, w, h] = rect.map((v) => v * scale);
  const width = Math.min(TIP_WIDTH, slideW - 16);
  const left = Math.max(8, Math.min(x + w / 2 - width / 2, slideW - width - 8));
  // Prefer below the card; flip above when the card sits in the lower part of the slide.
  const below = y + h + 140 < slideH || y < slideH / 2;
  const style: CSSProperties = below
    ? { left, width, top: Math.min(y + h + 10, slideH - 8) }
    : { left, width, bottom: slideH - y + 10 };
  return (
    <div id={id} role="tooltip" className={`deck__tip ${below ? 'deck__tip--below' : 'deck__tip--above'}`} style={style}>
      <strong className="deck__tip-label">{label}</strong>
      <span className="deck__tip-text">{text}</span>
    </div>
  );
}

/** Phone: the slide stays on top (with tappable "?" hotspots); the same text follows as a list. */
function PhoneNotes({ deck, index }: { deck: Deck; index: number }) {
  const slide = deck.slides[index];
  return (
    <div className="deck__phone">
      <p className="deck__phone-lead">{slide.lead}</p>
      <dl className="deck__phone-list">
        {slide.hotspots.map((spot) => (
          <div key={spot.label}>
            <dt>{spot.label}</dt>
            <dd>{spot.tip}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
}

function Chevron({ dir }: { dir: 'left' | 'right' }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="none" aria-hidden="true">
      <path
        d={dir === 'left' ? 'M14.5 5.5 8 12l6.5 6.5' : 'M9.5 5.5 16 12l-6.5 6.5'}
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ExpandIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
      <path
        d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CollapseIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" aria-hidden="true">
      <path
        d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
