import { CSSProperties, KeyboardEvent, PointerEvent, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Deck, Ratio, Rect, slideUrl } from '../data/decks';

const SIZE: Record<Ratio, [number, number]> = { '169': [1200, 675], '43': [1024, 768] };
/** Below this stage width the slides are too small to read, so we show a text list instead. */
const PHONE_WIDTH = 560;
const TIP_WIDTH = 280;

/**
 * Interactive slide deck for a project popup: one Figma-exported WebP per slide, with focusable
 * hotspots over the cards that show their tooltip on hover, keyboard focus and tap.
 * Full screen fills the tablet's screen, not the page.
 * Picks the 4:3 layout when the stage is narrower than 1.5 : 1, the 16:9 layout otherwise.
 * Pass `index` + `onIndexChange` when the popup's tabs pick the slide; the deck then hides its
 * own title and dots and keeps only the arrows and tools.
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
  // Theme follows the scene when the deck opens, then stays put: the scene's day cycle is 90 s.
  const [night, setNight] = useState(evening);
  const body = (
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
  return body;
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
  const swipe = useRef<{ x: number; y: number } | null>(null);
  // Focus from a click shouldn't pin the tooltip before the click handler toggles it.
  const pointerFocus = useRef(false);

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

  const count = deck.slides.length;
  const slide = deck.slides[index];
  const theme = night ? 'night' : 'day';
  const phone = box.w > 0 && box.w < PHONE_WIDTH;
  const ratio: Ratio = phone || (box.h > 0 && box.w / box.h < 1.5) ? '43' : '169';
  const [W, H] = SIZE[ratio];
  const scale = box.w && box.h ? Math.min(box.w / W, box.h / H) : 0;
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
        {!controlled && (
          <p className="deck__title" aria-live="polite">
            <span className="deck__count">
              {index + 1} / {count}
            </span>
            {slide.title}
          </p>
        )}
        <div className="deck__nav">
        <button type="button" className="deck__arrow" onClick={() => go(index - 1)} disabled={index === 0} aria-label="Previous slide">
          ←
        </button>
        {!controlled && (
          <div className="deck__dots">
            {deck.slides.map((s, i) => (
              <button
                key={s.id}
                type="button"
                className={`deck__dot ${i === index ? 'is-active' : ''}`}
                onClick={() => go(i)}
                aria-label={`Slide ${i + 1}: ${s.title}`}
                aria-current={i === index ? 'true' : undefined}
              />
            ))}
          </div>
        )}
        <button
          type="button"
          className="deck__arrow"
          onClick={() => go(index + 1)}
          disabled={index === count - 1}
          aria-label="Next slide"
        >
          →
        </button>
        </div>
        <div className="deck__tools">
          <button
            type="button"
            className="deck__tool"
            onClick={() => setNight((n) => !n)}
            aria-label={night ? 'Show day theme' : 'Show night theme'}
          >
            {night ? '☀ Day' : '☾ Night'}
          </button>
          {!phone && (
            <button type="button" className="deck__tool" onClick={onToggleFull} aria-pressed={full}>
              {full ? 'Exit full screen' : 'Full screen'}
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
        {phone ? (
          <PhoneSlide deck={deck} index={index} theme={theme} />
        ) : (
          scale > 0 && (
            <div key={`${ratio}-${index}`} className="deck__slide" style={{ width: W * scale, height: H * scale }}>
              <img
                key={`${ratio}-${theme}-${index}`}
                className="deck__img"
                src={slideUrl(deck.prefix, ratio, theme, index)}
                alt=""
                draggable={false}
              />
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
                    key={spot.label}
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
                  />
                );
              })}
              {active !== null && spots[active] && (
                <Tooltip
                  id={tipId}
                  text={spots[active].spot.tip}
                  rect={spots[active].rect}
                  scale={scale}
                  slideW={W * scale}
                  slideH={H * scale}
                />
              )}
            </div>
          )
        )}
      </div>

      <p className="deck__hint">
        {phone ? 'Swipe for the next slide.' : 'Hover or tap a card for details. Arrow keys change slides.'} Numbers as of{' '}
        {deck.snapshot}.
      </p>
    </div>
  );
}

function Tooltip({
  id,
  text,
  rect,
  scale,
  slideW,
  slideH,
}: {
  id: string;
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
  const below = y + h + 120 < slideH || y < slideH / 2;
  const style: CSSProperties = below
    ? { left, width, top: Math.min(y + h + 8, slideH - 8) }
    : { left, width, bottom: slideH - y + 8 };
  return (
    <div id={id} role="tooltip" className="deck__tip" style={style}>
      {text}
    </div>
  );
}

function PhoneSlide({ deck, index, theme }: { deck: Deck; index: number; theme: 'day' | 'night' }) {
  const slide = deck.slides[index];
  return (
    <div className="deck__phone">
      <img className="deck__phone-img" src={slideUrl(deck.prefix, '43', theme, index)} alt="" draggable={false} />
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
