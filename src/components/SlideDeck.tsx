import {
  CSSProperties,
  FocusEvent,
  HTMLAttributes,
  KeyboardEvent,
  PointerEvent,
  ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { Deck, Ratio, Rect, slideUrl } from '../data/decks';
import './tablet.css';
import { Icon } from './Icon';
import { PhoneDeck, usePhoneDeck } from './PhoneDeck';
import { PHONE_DECKS } from '../data/phoneDecks';

const SIZE: Record<Ratio, [number, number]> = { '169': [1200, 675], '43': [1024, 768] };
/** Below this window width the tablet becomes a full-height phone sheet with the 4:3 slides. */
export const PHONE_WIDTH = 560;
/** ~20% wider than the old 280 px tooltip. */
const TIP_WIDTH = 336;
/** Side arrows sit outside the bezel: page margin + button + gap to the bezel, on both sides. */
const PAGE_GAP = 16;
const ARROW = 44;
const ARROW_GAP = 12;
const OUTSIDE = PAGE_GAP + ARROW + ARROW_GAP;
const MAX_TABLET_W = 1320;
const MIN_SLIDE_W = 360;
const SLIDE_MS = 280;
const SLIDE_EASE = 'cubic-bezier(0.22, 1, 0.36, 1)';
/** Two "?" badges (20 px) closer than this would overlap. */
const BADGE_GAP = 24;
/** Mouse leaving a card, badge or tooltip waits this long, so crossing the gap doesn't flicker. */
const HOVER_LEAVE_MS = 140;
/** Pointer travel below this is a tap (hotspot "?" still opens). */
const TAP_SLOP = 8;
/** Release past this share of the slide width, or flick faster than FLICK_SPEED, to change slide. */
const SWIPE_SHARE = 0.2;
const FLICK_SPEED = 0.45; // px per ms
const EDGE_RESIST = 0.3;
const MAX_ZOOM = 3;

/** Layers that are not the current slide: out of the tab order and the accessibility tree. */
const INERT = { inert: '' } as unknown as HTMLAttributes<HTMLDivElement>;

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const offsetPx = (el: HTMLElement) => new DOMMatrixReadOnly(getComputedStyle(el).transform).m41;

function useWindowSize() {
  const read = () => ({ w: window.innerWidth, h: window.innerHeight });
  const [size, setSize] = useState(read);
  useEffect(() => {
    const onResize = () => setSize(read());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);
  return size;
}

/**
 * Interactive slide deck for a project popup: one Figma-exported WebP per slide, with focusable
 * hotspots over the cards that show their tooltip on hover, keyboard focus and tap. Each hotspot
 * carries a small "?" badge and lives inside its slide's layer, so it moves with the slide.
 * Slides change with the arrows outside the bezel, the arrow keys, the tabs, or by dragging
 * (mouse and touch); all of them share one interruptible WAAPI motion.
 * Desktop and tablet: the slide fills the tablet screen side to side and the tablet sizes itself
 * around it. Phones: full-height sheet, 4:3 slides, swipe, dots and pinch to zoom.
 */
export function SlideDeck({
  deck,
  evening,
  index: controlledIndex,
  onIndexChange,
  extraTools,
}: {
  deck: Deck;
  evening: boolean;
  index?: number;
  onIndexChange?: (i: number) => void;
  extraTools?: ReactNode;
}) {
  const [ownIndex, setOwnIndex] = useState(0);
  const controlled = controlledIndex !== undefined;
  const index = controlled ? controlledIndex : ownIndex;
  const setIndex = (i: number) => (controlled ? onIndexChange?.(i) : setOwnIndex(i));
  // A deck with its own defaultTheme opens in that theme whatever the site shows (DT dark, GL
  // light); otherwise the theme follows the scene when the deck opens. Either way it then stays
  // put (the scene's day cycle is 120 s) and the Light/Dark switch flips it for this deck only.
  const [night, setNight] = useState(deck.defaultTheme ? deck.defaultTheme === 'dark' : evening);
  // T-037: phones (<= 640 px, or a touch screen in portrait) get the deck rebuilt in HTML.
  const phoneDeck = usePhoneDeck();
  const phoneData = PHONE_DECKS[deck.prefix];
  if (phoneDeck && phoneData) {
    return (
      <PhoneDeck
        data={phoneData}
        initialNight={night}
        index={Math.min(index, phoneData.slides.length - 1)}
        setIndex={setIndex}
      />
    );
  }
  return (
    <DeckBody
      deck={deck}
      index={index}
      setIndex={setIndex}
      night={night}
      setNight={setNight}
      controlled={controlled}
      extraTools={extraTools}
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

interface Gesture {
  id: number;
  x: number;
  y: number;
  mode: 'pending' | 'drag' | 'pan' | 'none';
  /** Slide offset (px) when the drag started: non-zero when a running transition was caught. */
  base: number;
  offset: number;
  samples: { x: number; t: number }[];
  tx0: number;
  ty0: number;
}

function DeckBody({
  deck,
  index,
  setIndex,
  night,
  setNight,
  controlled,
  extraTools,
}: {
  deck: Deck;
  index: number;
  setIndex: (i: number) => void;
  night: boolean;
  setNight: (fn: (n: boolean) => boolean) => void;
  controlled: boolean;
  extraTools?: ReactNode;
}) {
  const [pinned, setPinned] = useState<number | null>(null);
  const [hovered, setHovered] = useState<number | null>(null);
  const [boxW, setBoxW] = useState(0);
  // Width and height of everything around the slide (bezel, title row, tabs, paddings).
  const [chrome, setChrome] = useState({ w: 58, h: 230 });
  const [modal, setModal] = useState<HTMLElement | null>(null);
  // Neighbour slides are mounted while a drag (or its spring back) is in progress.
  const [held, setHeld] = useState(false);
  const win = useWindowSize();
  const viewportRef = useRef<HTMLDivElement>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const sheetRef = useRef<HTMLDivElement>(null);
  const zoomEl = useRef<HTMLDivElement | null>(null);
  const layerRefs = useRef(new Map<number, HTMLDivElement>());
  const gesture = useRef<Gesture | null>(null);
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const pinch = useRef<{ d0: number; z0: number; cx: number; cy: number } | null>(null);
  const zoom = useRef({ z: 1, tx: 0, ty: 0 });
  const springToken = useRef(0);
  const suppressClick = useRef(false);
  // Focus from a click shouldn't pin the tooltip before the click handler toggles it.
  const pointerFocus = useRef(false);
  // Pending hover clear (card, "?" badge and tooltip count as one hover target).
  const hoverTimer = useRef<number | undefined>(undefined);
  const hoverIn = (k: number) => {
    window.clearTimeout(hoverTimer.current);
    setHovered(k);
  };
  const hoverOut = (k: number) => {
    window.clearTimeout(hoverTimer.current);
    hoverTimer.current = window.setTimeout(() => setHovered((v) => (v === k ? null : v)), HOVER_LEAVE_MS);
  };
  useEffect(() => () => window.clearTimeout(hoverTimer.current), []);
  // Crossfade the images only when the Light/Dark switch flips, not on every slide change.
  const themeFlippedAt = useRef(0);

  // Which slide is arriving and which is leaving. Derived during render so the very first frame
  // after a change already has both layers (no flash of the new slide in place).
  const [anim, setAnim] = useState<SlideAnim>({ at: index, from: null, dir: 0, n: 0 });
  if (anim.at !== index) {
    setAnim({ at: index, from: anim.at, dir: index > anim.at ? 1 : -1, n: anim.n + 1 });
  }

  const count = deck.slides.length;
  const slide = deck.slides[index];
  const theme = night ? 'night' : 'day';
  const phone = win.w < PHONE_WIDTH;

  // --- Size: desktop and tablet fill the screen side to side and size the tablet around the
  // slide; phones fill the sheet's width.
  let ratio: Ratio;
  let slideW: number;
  if (phone) {
    ratio = '43';
    slideW = boxW;
  } else {
    const roomW = Math.max(0, Math.min(MAX_TABLET_W, win.w - 2 * OUTSIDE) - chrome.w);
    const roomH = Math.max(0, win.h - 2 * PAGE_GAP - chrome.h);
    ratio = roomH > 0 && roomW / roomH < 1.5 ? '43' : '169';
    const [w, h] = SIZE[ratio];
    slideW = Math.max(Math.min(MIN_SLIDE_W, roomW), Math.min(roomW, (roomH * w) / h));
  }
  const [W, H] = SIZE[ratio];
  const scale = slideW / W;
  const slideH = H * scale;
  const active = pinned ?? hovered;

  useLayoutEffect(() => {
    setModal((rootRef.current?.closest('.tablet-modal') as HTMLElement | null) ?? null);
  }, []);

  useLayoutEffect(() => {
    const el = viewportRef.current;
    if (!el) return;
    const ro = new ResizeObserver(([entry]) => setBoxW(entry.contentRect.width));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);

  // Tell the tablet how wide to be, where the slide's middle is, and which project brand owns it (#127).
  useLayoutEffect(() => {
    if (!modal) return;
    modal.dataset.deckBrand = deck.prefix;
    if (phone) modal.style.removeProperty('--deck-w');
    else modal.style.setProperty('--deck-w', `${Math.round(slideW + chrome.w)}px`);
    modal.style.setProperty('--slide-h', `${Math.round(slideH)}px`);
  }, [modal, deck.prefix, phone, slideW, slideH, chrome.w]);
  useEffect(
    () => () => {
      if (modal) {
        delete modal.dataset.deckBrand;
        modal.style.removeProperty('--deck-w');
        modal.style.removeProperty('--slide-h');
      }
    },
    [modal],
  );

  // Measure the chrome after every layout (title wrapping, fonts loading); converges in a step.
  useLayoutEffect(() => {
    if (phone || !modal) return;
    const measure = () => {
      const vp = viewportRef.current;
      const scroller = rootRef.current?.closest('.tablet-scroll') as HTMLElement | null;
      if (!vp || !scroller) return;
      const w = modal.offsetWidth - vp.clientWidth;
      const h = modal.offsetHeight - scroller.clientHeight + scroller.scrollHeight - vp.offsetHeight;
      setChrome((c) => (Math.abs(c.w - w) > 1 || Math.abs(c.h - h) > 1 ? { w, h } : c));
    };
    measure();
    const ro = new ResizeObserver(measure);
    const bar = rootRef.current?.querySelector('.deck__bar');
    const title = modal.querySelector('.tablet-titlebar');
    if (bar) ro.observe(bar);
    if (title) ro.observe(title);
    return () => ro.disconnect();
  });

  // Run the slide transition with the Web Animations API so it can be interrupted. Layers are
  // keyed by slide index, so a slide that is still on screen (mid-flight, at rest or dragged in)
  // keeps its element: both layers start from wherever they are now. Only a freshly mounted
  // slide starts off-screen on the side it comes from.
  const shownLayers = useRef(new Set<number>([index]));
  useLayoutEffect(() => {
    if (anim.from === null) return;
    const before = shownLayers.current;
    const incoming = layerRefs.current.get(anim.at);
    const leaving = layerRefs.current.get(anim.from);
    const opts: KeyframeAnimationOptions = { duration: SLIDE_MS, easing: SLIDE_EASE, fill: 'both' };
    const n = anim.n;
    const done = () => setAnim((a) => (a.n === n ? { ...a, from: null } : a));
    const wasShown = before.has(anim.at);
    const reset = (el?: HTMLElement) => {
      if (!el) return;
      el.getAnimations().forEach((a) => a.cancel());
      el.style.transform = '';
    };

    if (reducedMotion()) {
      const opacity = (el?: HTMLElement) => (el ? Number(getComputedStyle(el).opacity) : 1);
      const inFrom = wasShown ? opacity(incoming) : 0;
      const outFrom = opacity(leaving);
      reset(incoming);
      reset(leaving);
      leaving?.animate([{ opacity: outFrom }, { opacity: 0 }], { ...opts, easing: 'ease' });
      const a = incoming?.animate([{ opacity: inFrom }, { opacity: 1 }], { ...opts, easing: 'ease' });
      if (a) a.onfinish = done;
      else done();
      return;
    }

    // Current offset as a fraction of the layer width: running animation or drag position.
    const offset = (el?: HTMLElement) => (el && el.offsetWidth ? offsetPx(el) / el.offsetWidth : 0);
    const inFrom = wasShown ? offset(incoming) : anim.dir;
    const outFrom = offset(leaving);
    reset(incoming);
    reset(leaving);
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

  // Which slides are mounted: the current one, the one leaving, and both neighbours mid-drag.
  const mounted = new Set<number>([index]);
  if (anim.from !== null) mounted.add(anim.from);
  if (held) {
    if (index > 0) mounted.add(index - 1);
    if (index < count - 1) mounted.add(index + 1);
  }
  const order = [...mounted].sort((x, y) => x - y);
  // Runs after the transition effect above, so that effect still sees the previous set.
  useLayoutEffect(() => {
    shownLayers.current = new Set(order);
  });

  // Warm and decode every slide for the current ratio + theme so tab jumps and drags never flash blank.
  useEffect(() => {
    for (let i = 0; i < count; i++) {
      const img = new Image();
      img.src = slideUrl(deck.prefix, ratio, theme, deck.slides[i].fileIndex ?? i);
      void img.decode?.().catch(() => {});
    }
  }, [deck, count, ratio, theme]);

  // A new slide starts unzoomed.
  useEffect(() => {
    zoom.current = { z: 1, tx: 0, ty: 0 };
    frameRef.current?.classList.remove('is-zoomed');
    layerRefs.current.forEach((el) => {
      const z = el.firstElementChild as HTMLElement | null;
      if (z) z.style.transform = '';
    });
  }, [index, ratio]);

  // Pinch and zoomed panning are ours: keep the browser from scrolling or zooming the page.
  useEffect(() => {
    const el = frameRef.current;
    if (!el) return;
    const onMove = (e: TouchEvent) => {
      if (e.touches.length > 1 || zoom.current.z > 1.01 || gesture.current?.mode === 'drag') e.preventDefault();
    };
    el.addEventListener('touchmove', onMove, { passive: false });
    return () => el.removeEventListener('touchmove', onMove);
  }, []);

  // Only show "?" tooltips on the Build process slide (Menno, 4 Dec 2026); other slides speak for themselves.
  const spotsFor = (i: number) =>
    deck.slides[i].id !== 'build'
      ? []
      : deck.slides[i].hotspots
          .map((spot) => ({ spot, rect: ratio === '169' ? spot.r169 : spot.r43 }))
          .filter((s): s is { spot: (typeof slide.hotspots)[number]; rect: Rect } => Boolean(s.rect))
          // Biggest first so nested cards sit on top of their parent.
          .sort((a, b) => b.rect[2] * b.rect[3] - a.rect[2] * a.rect[3]);
  const spots = spotsFor(index);

  const go = (next: number) => {
    const target = Math.max(0, Math.min(count - 1, next));
    // A focused hotspot on the leaving slide goes inert; keep focus in the deck for arrow keys.
    const focused = document.activeElement;
    if (focused instanceof HTMLElement && focused.classList.contains('deck__spot')) {
      rootRef.current?.focus({ preventScroll: true });
    }
    setIndex(target);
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
    } else if (e.key === 'Escape' && active !== null) {
      e.stopPropagation();
      setPinned(null);
      setHovered(null);
    }
  };

  // --- Drag / swipe -------------------------------------------------------------------------
  const frameWidth = () => frameRef.current?.offsetWidth || 1;

  const placeLayers = (offset: number) => {
    const w = frameWidth();
    const place = (i: number, px: number) => {
      const el = layerRefs.current.get(i);
      if (el) el.style.transform = `translate3d(${px}px, 0, 0)`;
    };
    place(index, offset);
    place(index - 1, offset - w);
    place(index + 1, offset + w);
  };

  // Neighbours mount in the same commit that sets `held`: place them before the first paint.
  useLayoutEffect(() => {
    const g = gesture.current;
    if (held && g?.mode === 'drag' && !reducedMotion()) placeLayers(g.offset);
  }, [held]);

  const springBack = () => {
    const token = ++springToken.current;
    if (reducedMotion()) {
      setHeld(false);
      return;
    }
    const w = frameWidth();
    const opts: KeyframeAnimationOptions = { duration: SLIDE_MS, easing: SLIDE_EASE, fill: 'both' };
    let main: Animation | undefined;
    for (const [i, target] of [
      [index - 1, -w],
      [index, 0],
      [index + 1, w],
    ]) {
      const el = layerRefs.current.get(i);
      if (!el) continue;
      const from = offsetPx(el);
      el.getAnimations().forEach((a) => a.cancel());
      el.style.transform = '';
      const a = el.animate(
        [{ transform: `translateX(${from}px)` }, { transform: `translateX(${target}px)` }],
        opts,
      );
      if (i === index) main = a;
    }
    const finish = () => {
      if (springToken.current !== token) return;
      layerRefs.current.get(index)?.getAnimations().forEach((a) => a.cancel());
      setHeld(false);
    };
    if (main) main.onfinish = finish;
    else finish();
  };

  const startDrag = (g: Gesture, pointerId: number) => {
    g.mode = 'drag';
    suppressClick.current = true;
    springToken.current++;
    try {
      frameRef.current?.setPointerCapture(pointerId);
    } catch {
      /* pointer already gone */
    }
    frameRef.current?.classList.add('is-dragging');
    setPinned(null);
    setHovered(null);
    if (reducedMotion()) return;
    // Catch the slide wherever it is, including mid-transition.
    const cur = layerRefs.current.get(index);
    g.base = cur ? offsetPx(cur) : 0;
    g.offset = g.base;
    layerRefs.current.forEach((el) => el.getAnimations().forEach((a) => a.cancel()));
    // A slide leaving from further away (a tab jump) has no place among the neighbours.
    setAnim((a) => (a.from === null ? a : { ...a, from: null }));
    placeLayers(g.base);
    setHeld(true);
  };

  const setZoom = (z: number, tx: number, ty: number) => {
    const fw = frameRef.current?.offsetWidth ?? 0;
    const fh = frameRef.current?.offsetHeight ?? 0;
    const cx = Math.min(0, Math.max(fw - fw * z, tx));
    const cy = Math.min(0, Math.max(fh - fh * z, ty));
    zoom.current = { z, tx: cx, ty: cy };
    if (zoomEl.current) zoomEl.current.style.transform = z > 1.001 ? `translate(${cx}px, ${cy}px) scale(${z})` : '';
    frameRef.current?.classList.toggle('is-zoomed', z > 1.01);
  };

  const pinchPoints = () => {
    const rect = frameRef.current!.getBoundingClientRect();
    const [a, b] = [...pointers.current.values()];
    return {
      d: Math.hypot(a.x - b.x, a.y - b.y) || 1,
      mx: (a.x + b.x) / 2 - rect.left,
      my: (a.y + b.y) / 2 - rect.top,
    };
  };

  const startPinch = () => {
    const g = gesture.current;
    gesture.current = null;
    if (g?.mode === 'drag') springBack();
    frameRef.current?.classList.remove('is-dragging');
    suppressClick.current = true;
    setPinned(null);
    setHovered(null);
    for (const id of pointers.current.keys()) {
      try {
        frameRef.current?.setPointerCapture(id);
      } catch {
        /* ignore */
      }
    }
    const { d, mx, my } = pinchPoints();
    const { z, tx, ty } = zoom.current;
    // The content point under the fingers stays under the fingers.
    pinch.current = { d0: d, z0: z, cx: (mx - tx) / z, cy: (my - ty) / z };
  };

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    if (pointers.current.size === 0) suppressClick.current = false;
    pointers.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.current.size === 2 && e.pointerType === 'touch') {
      startPinch();
      return;
    }
    if (pointers.current.size > 1) return;
    gesture.current = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      mode: 'pending',
      base: 0,
      offset: 0,
      samples: [{ x: e.clientX, t: e.timeStamp }],
      tx0: zoom.current.tx,
      ty0: zoom.current.ty,
    };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const p = pointers.current.get(e.pointerId);
    if (!p) return;
    p.x = e.clientX;
    p.y = e.clientY;
    const pz = pinch.current;
    if (pz && pointers.current.size >= 2) {
      const { d, mx, my } = pinchPoints();
      const z = Math.min(MAX_ZOOM, Math.max(1, (pz.z0 * d) / pz.d0));
      setZoom(z, mx - pz.cx * z, my - pz.cy * z);
      return;
    }
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    const dx = e.clientX - g.x;
    const dy = e.clientY - g.y;
    if (g.mode === 'pending') {
      if (Math.hypot(dx, dy) < TAP_SLOP) return;
      if (zoom.current.z > 1.01) {
        g.mode = 'pan';
        suppressClick.current = true;
        try {
          frameRef.current?.setPointerCapture(e.pointerId);
        } catch {
          /* ignore */
        }
      } else if (Math.abs(dx) > Math.abs(dy)) {
        startDrag(g, e.pointerId);
      } else {
        // Mostly vertical: leave it to the page scroll.
        g.mode = 'none';
        return;
      }
    }
    if (g.mode === 'pan') {
      setZoom(zoom.current.z, g.tx0 + dx, g.ty0 + dy);
    } else if (g.mode === 'drag') {
      let off = g.base + dx;
      if ((off > 0 && index === 0) || (off < 0 && index === count - 1)) off *= EDGE_RESIST;
      g.offset = reducedMotion() ? dx : off;
      g.samples.push({ x: e.clientX, t: e.timeStamp });
      while (g.samples.length > 2 && e.timeStamp - g.samples[0].t > 100) g.samples.shift();
      if (!reducedMotion()) placeLayers(off);
    }
  };

  const endPointer = (e: PointerEvent<HTMLDivElement>, cancelled: boolean) => {
    pointers.current.delete(e.pointerId);
    if (pinch.current) {
      if (pointers.current.size < 2) {
        pinch.current = null;
        if (zoom.current.z < 1.05) setZoom(1, 0, 0);
        // A finger still down keeps panning from here.
        const [rest] = [...pointers.current.entries()];
        gesture.current = rest
          ? {
              id: rest[0],
              x: rest[1].x,
              y: rest[1].y,
              mode: 'pending',
              base: 0,
              offset: 0,
              samples: [],
              tx0: zoom.current.tx,
              ty0: zoom.current.ty,
            }
          : null;
      }
      return;
    }
    const g = gesture.current;
    if (!g || g.id !== e.pointerId) return;
    gesture.current = null;
    frameRef.current?.classList.remove('is-dragging');
    if (g.mode !== 'drag') return;
    const w = frameWidth();
    const first = g.samples[0];
    const last = g.samples[g.samples.length - 1];
    const v = last.t > first.t ? (last.x - first.x) / (last.t - first.t) : 0;
    const travel = reducedMotion() ? g.offset : g.offset - g.base;
    let dir = 0;
    if (!cancelled) {
      if (Math.abs(g.offset) > w * SWIPE_SHARE) dir = g.offset < 0 ? 1 : -1;
      else if (Math.abs(v) > FLICK_SPEED && Math.sign(v) === Math.sign(travel)) dir = v < 0 ? 1 : -1;
    }
    const next = index + dir;
    if (dir !== 0 && next >= 0 && next < count) {
      springToken.current++;
      setHeld(false);
      go(next);
    } else {
      springBack();
    }
  };

  const tipId = `deck-tip-${deck.prefix}`;
  const setLayer = (n: number) => (el: HTMLDivElement | null) => {
    if (el) layerRefs.current.set(n, el);
    else layerRefs.current.delete(n);
  };

  const layer = (i: number) => {
    const current = i === index;
    return (
      <div
        key={i}
        ref={setLayer(i)}
        className={`deck__layer ${current ? '' : 'deck__layer--off'}`}
        aria-hidden={current ? undefined : true}
        {...(current ? {} : INERT)}
      >
        <div
          className="deck__zoom"
          ref={(el) => {
            if (current) zoomEl.current = el;
          }}
        >
          <img
            key={`${ratio}-${theme}`}
            className={`deck__img ${performance.now() - themeFlippedAt.current < 400 ? 'deck__img--fade' : ''}`}
            src={slideUrl(deck.prefix, ratio, theme, deck.slides[i].fileIndex ?? i)}
            alt=""
            decoding="sync"
            draggable={false}
          />
          {(current ? spots : spotsFor(i)).map(({ spot, rect }, k, list) => {
            const [x, y, w, h] = rect;
            const style: CSSProperties = { left: x * scale, top: y * scale, width: w * scale, height: h * scale };
            const corner = badgeCorners(list.map((s) => s.rect), scale)[k];
            const spotClass = corner === 'tr' ? 'deck__spot' : `deck__spot deck__spot--badge-${corner}`;
            if (!current) {
              return (
                <span key={spot.label} className={spotClass} style={style} aria-hidden="true">
                  <span className="deck__spot-q">?</span>
                </span>
              );
            }
            return (
              <button
                key={spot.label}
                type="button"
                className={`${spotClass} ${active === k ? 'is-active' : ''}`}
                style={style}
                aria-label={spot.label}
                aria-describedby={active === k ? tipId : undefined}
                aria-expanded={pinned === k}
                onPointerEnter={(e) => {
                  if (e.pointerType === 'mouse' && gesture.current?.mode !== 'drag') hoverIn(k);
                }}
                onPointerLeave={(e) => {
                  if (e.pointerType === 'mouse') hoverOut(k);
                }}
                onPointerDown={() => {
                  pointerFocus.current = true;
                }}
                onFocus={() => {
                  if (!pointerFocus.current) setPinned(k);
                  pointerFocus.current = false;
                }}
                onBlur={(e: FocusEvent<HTMLButtonElement>) => {
                  if (sheetRef.current?.contains(e.relatedTarget as Node | null)) return;
                  setPinned((v) => (v === k ? null : v));
                }}
                onClick={(e) => {
                  pointerFocus.current = false;
                  // A second tap on the same card closes it.
                  if (pinned === k && e.detail > 0) {
                    setPinned(null);
                    (e.currentTarget as HTMLButtonElement).blur();
                  } else {
                    setPinned(k);
                  }
                }}
              >
                <span className="deck__spot-q" aria-hidden="true">
                  ?
                </span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const themeToggle = (compact: boolean) => (
    <button
      type="button"
      role="switch"
      aria-checked={night}
      aria-label="Dark slides"
      title={compact ? (night ? 'Dark slides' : 'Light slides') : undefined}
      className={`deck__switch ${compact ? 'deck__switch--compact' : ''}`}
      onClick={() => {
        themeFlippedAt.current = performance.now();
        setNight((n) => !n);
      }}
    >
      {!compact && (
        <span className={`deck__switch-text ${night ? '' : 'is-on'}`} aria-hidden="true">
          Light
        </span>
      )}
      <span className="deck__switch-track" aria-hidden="true">
        <span className="deck__switch-thumb" />
      </span>
      {!compact && (
        <span className={`deck__switch-text ${night ? 'is-on' : ''}`} aria-hidden="true">
          Dark
        </span>
      )}
    </button>
  );

  const activeSpot = active !== null ? spots[active] : undefined;

  return (
    <div
      ref={rootRef}
      className={`deck ${phone ? 'deck--phone' : ''}`}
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
        {!phone && (
          <div className="deck__tools">
            {themeToggle(false)}
            {extraTools}
          </div>
        )}
      </div>

      <div ref={viewportRef} className="deck__viewport" style={{ height: slideH }}>
        <div
          ref={frameRef}
          className="deck__frame"
          data-slide-theme={theme}
          style={{ width: slideW, height: slideH }}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={(e) => endPointer(e, false)}
          onPointerCancel={(e) => endPointer(e, true)}
          onClickCapture={(e) => {
            if (!suppressClick.current) return;
            suppressClick.current = false;
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          {/* Stable DOM order (by slide index) so a reversing slide keeps its element. */}
          <div className="deck__track">{order.map(layer)}</div>
          <p className="sr-only">{slide.lead}</p>
          {!phone && activeSpot && (
            <Tooltip
              id={tipId}
              label={activeSpot.spot.label}
              text={activeSpot.spot.tip}
              rect={activeSpot.rect}
              scale={scale}
              zoom={zoom.current}
              slideW={slideW}
              slideH={slideH}
              onPointerEnter={(e) => {
                if (e.pointerType === 'mouse' && hovered === active) window.clearTimeout(hoverTimer.current);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType === 'mouse' && active !== null) hoverOut(active);
              }}
            />
          )}
        </div>
      </div>

      {phone && (
        <div className="deck__dots" role="group" aria-label="Choose a slide">
          {deck.slides.map((s, i) => (
            <button
              key={s.id}
              type="button"
              className={`deck__dot ${i === index ? 'is-active' : ''}`}
              aria-label={`Slide ${i + 1}: ${s.title}`}
              aria-current={i === index ? 'true' : undefined}
              onClick={() => go(i)}
            />
          ))}
        </div>
      )}

      {phone && activeSpot && (
        <div
          ref={sheetRef}
          id={tipId}
          className="deck__sheet"
          role="dialog"
          aria-label={activeSpot.spot.label}
          tabIndex={-1}
        >
          <div className="deck__sheet-head">
            <strong className="deck__tip-label">{activeSpot.spot.label}</strong>
            <button
              type="button"
              className="deck__sheet-close"
              aria-label="Close details"
              onClick={() => {
                setPinned(null);
                setHovered(null);
                rootRef.current?.focus({ preventScroll: true });
              }}
            >
              <Icon name="close" size={18} />
            </button>
          </div>
          <p className="deck__tip-text">{activeSpot.spot.tip}</p>
        </div>
      )}

      {!phone &&
        modal &&
        createPortal(
          <>
            <button
              type="button"
              className="deck__arrow deck__arrow--outside deck__arrow--prev"
              onClick={() => go(index - 1)}
              disabled={index === 0}
              aria-label="Previous slide"
            >
              <Chevron dir="left" />
            </button>
            <button
              type="button"
              className="deck__arrow deck__arrow--outside deck__arrow--next"
              onClick={() => go(index + 1)}
              disabled={index === count - 1}
              aria-label="Next slide"
            >
              <Chevron dir="right" />
            </button>
          </>,
          modal,
        )}
    </div>
  );
}

type BadgeCorner = 'tr' | 'tl' | 'tc' | 'br' | 'bl';

/**
 * #84: where each hotspot's "?" badge goes. Later hotspots are drawn on top, so they keep the
 * default top-right corner; an earlier one whose badge would sit under another badge (nested
 * cards on a small phone slide) takes the first free corner or top centre, else the furthest one.
 */
function badgeCorners(rects: Rect[], scale: number): BadgeCorner[] {
  const order: BadgeCorner[] = ['tr', 'tl', 'tc', 'br', 'bl'];
  const point = ([x, y, w, h]: Rect, c: BadgeCorner) => [
    (c === 'tc' ? x + w / 2 : c === 'tr' || c === 'br' ? x + w : x) * scale,
    (c === 'br' || c === 'bl' ? y + h : y) * scale,
  ];
  const placed: number[][] = [];
  const out: BadgeCorner[] = new Array(rects.length).fill('tr');
  for (let k = rects.length - 1; k >= 0; k--) {
    const gap = (c: BadgeCorner) => {
      const [px, py] = point(rects[k], c);
      return Math.min(Infinity, ...placed.map(([qx, qy]) => Math.hypot(px - qx, py - qy)));
    };
    out[k] = order.find((c) => gap(c) >= BADGE_GAP) ?? order.reduce((a, c) => (gap(c) > gap(a) ? c : a));
    placed.push(point(rects[k], out[k]));
  }
  return out;
}

function Tooltip({
  id,
  label,
  text,
  rect,
  scale,
  zoom,
  slideW,
  slideH,
  onPointerEnter,
  onPointerLeave,
}: {
  id: string;
  label: string;
  text: string;
  rect: Rect;
  scale: number;
  zoom: { z: number; tx: number; ty: number };
  slideW: number;
  slideH: number;
  onPointerEnter?: (e: PointerEvent<HTMLDivElement>) => void;
  onPointerLeave?: (e: PointerEvent<HTMLDivElement>) => void;
}) {
  const [x, y, w, h] = [
    rect[0] * scale * zoom.z + zoom.tx,
    rect[1] * scale * zoom.z + zoom.ty,
    rect[2] * scale * zoom.z,
    rect[3] * scale * zoom.z,
  ];
  const width = Math.min(TIP_WIDTH, slideW - 16);
  const left = Math.max(8, Math.min(x + w / 2 - width / 2, slideW - width - 8));
  // Below the card when there's room, else above it, else (tall cards like the Design panels)
  // over the card's top. Never past the slide's edge: an overflowing tooltip changes the measured
  // tablet height, which resizes the slide and moves the tooltip again (render loop, T-033).
  const ROOM = 150;
  let below = true;
  let style: CSSProperties;
  if (y + h + 10 + ROOM <= slideH) {
    style = { left, width, top: y + h + 10 };
  } else if (y - 10 >= ROOM) {
    below = false;
    style = { left, width, bottom: slideH - y + 10 };
  } else {
    style = { left, width, top: Math.max(8, Math.min(y + 28, slideH - ROOM)) };
  }
  return (
    <div id={id} role="tooltip" className={`deck__tip ${below ? 'deck__tip--below' : 'deck__tip--above'}`}
      style={style}
      onPointerEnter={onPointerEnter}
      onPointerLeave={onPointerLeave}
    >
      <strong className="deck__tip-label">{label}</strong>
      <span className="deck__tip-text">{text}</span>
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
