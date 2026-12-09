import { lazy, Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Hud, THEME_ORDER } from './components/Hud';
import { CloseButton } from './components/CloseButton';
import { useContent } from './data/contentStore';
import {
  CYCLE_SECONDS,
  INITIAL_THEME,
  LightingMode,
  isDuskOrNight,
  isNight,
  timeState,
  writeStoredTheme,
} from './scene/timeOfDay';
import { SceneErrorBoundary } from './components/SceneErrorBoundary';
import { STATIONS, StationId, ViewMode } from './data/stations';
import { GLIDE_DURATION } from './scene/cameraTiming';
import { detectInitialTier, QualityTier } from './scene/qualityTier';
import { soundscape } from './scene/soundscape';
import { SoundMode, readSoundMode, soundEffects, writeSoundMode } from './scene/soundEffects';
import { sceneBus } from './scene/sceneBus';
import { SceneIcon, SceneIconName } from './components/SceneIcon';
import { pinExpand } from './scene/pinExpand';
import { cameraMotion } from './scene/cameraMotion';

/** Must match the close transition on .tablet-backdrop--closing in index.css. */
const TABLET_CLOSE_MS = 180;
/** Must match the exit animation on .action-toast--closing in index.css. */
const PROP_TOAST_EXIT_MS = 150;

import { DetailDrawer } from './components/DetailDrawer';

const AdminOverlay = lazy(() => import('./admin/AdminOverlay').then((m) => ({ default: m.AdminOverlay })));

// T-036: three.js, the 3D scene and its helpers live in their own chunk. The fetch starts the
// moment this module runs (in parallel with the poster), so the shell and HUD never wait for it.
const studioChunk = import('./scene/StudioCanvas');
type StudioModule = Awaited<typeof studioChunk>;
let studioModule: StudioModule | null = null;
void studioChunk.then((m) => {
  studioModule = m;
});
const StudioCanvas = lazy(() => studioChunk);

/**
 * The 3D camera always starts on 'overview' (matching the static poster, so the background never jumps
 * when the 3D scene finishes loading), while About Me opens immediately in front of it on normal visits.
 */
const POSTER_CAPTURE =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('poster-capture');
const INITIAL_VIEW: ViewMode = 'overview';
/** Poster -> canvas crossfade; must match .boot-loader transition in index.html. */
const POSTER_FADE_MS = 300;

/** Admin UI only loads for a signed-in admin or the /admin login. */
function LazyAdmin() {
  const { isAdmin, showLoginModal } = useContent();
  if (!isAdmin && !showLoginModal) return null;
  return (
    <Suspense fallback={null}>
      <AdminOverlay />
    </Suspense>
  );
}

/**
 * `text-wrap: balance` shortens the lines but never shrinks the box, so a balanced 2-line
 * toast keeps its full max-width. Measure the real line boxes and pin the text width to the
 * widest line so the toast hugs its text (T-028 #55).
 */
function shrinkWrapText(el: HTMLElement | null) {
  if (!el) return;
  el.style.width = '';
  const range = document.createRange();
  range.selectNodeContents(el);
  const rects = Array.from(range.getClientRects()).filter((r) => r.width > 0);
  range.detach?.();
  if (rects.length < 2) return; // one line already shrink-wraps via width: fit-content
  const left = Math.min(...rects.map((r) => r.left));
  const right = Math.max(...rects.map((r) => r.right));
  el.style.width = `${Math.ceil(right - left) + 1}px`;
}

/** Pin priority when two collide (T-038): the expanded one, then About Me, then the projects. */
const PIN_PRIORITY = ['me', 'garden', 'dnd', 'ev'];
/** HUD pieces the pins keep clear of. */
const PIN_OBSTACLES = '.hud-actions, .hud-dock, .view-controls, .touch-hint, .action-toast';
const PIN_MARGIN = 6;
const PIN_EDGE_MARGIN = 12;

interface Box {
  l: number;
  t: number;
  r: number;
  b: number;
}
const hit = (a: Box, b: Box) =>
  a.l < b.r + PIN_MARGIN && a.r > b.l - PIN_MARGIN && a.t < b.b + PIN_MARGIN && a.b > b.t - PIN_MARGIN;

function currentTranslate(el: HTMLElement): { x: number; y: number } {
  const t = getComputedStyle(el).translate;
  if (!t || t === 'none') return { x: 0, y: 0 };
  const parts = t.split(/\s+/);
  return { x: parseFloat(parts[0] ?? '0') || 0, y: parseFloat(parts[1] ?? '0') || 0 };
}

/** After a trigger, keep laying out for this long so CSS transitions (hover grow, toast enter) settle. */
const PIN_SETTLE_MS = 500;
const PIN_WATCH = `.scene-pin-anchor, ${PIN_OBSTACLES}`;

/**
 * Keeps scene pins off each other and off the HUD (T-038, T-043): pins are placed in priority order
 * and a colliding pin is nudged up or down (and clamped cleanly inside the viewport); one that fits
 * nowhere is hidden until there is room (its prop stays tappable). An expanded phone pin is never
 * hidden and always stays clamped inside safe viewport margins.
 *
 * Runs only when something can change the layout: the camera moved (cameraMotion), a resize, a
 * pin expand, a pin transitionend, or a class/style/node change on a pin or HUD obstacle. Each
 * trigger keeps a rAF loop alive for PIN_SETTLE_MS; with the camera idle there is no per-frame work.
 */
function usePinLayout(enabled: boolean) {
  useEffect(() => {
    if (!enabled) return;
    let raf = 0;
    let settleUntil = 0;
    let disposed = false;
    const offsets = new Map<HTMLElement, { x: number; y: number }>();

    const layout = () => {
      // ---- Read phase: no DOM writes until every rect is in hand. ----
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const placed: Box[] = [];
      document.querySelectorAll<HTMLElement>(PIN_OBSTACLES).forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.width && r.height && getComputedStyle(el).visibility !== 'hidden') {
          placed.push({ l: r.left, t: r.top, r: r.right, b: r.bottom });
        }
      });
      const expandedId = pinExpand.get();
      const pins = Array.from(document.querySelectorAll<HTMLButtonElement>('.scene-pin[data-pin]'))
        .map((btn) => ({ btn, anchor: btn.parentElement as HTMLElement, id: btn.dataset.pin ?? '' }))
        .filter(({ anchor }) => anchor && anchor.style.visibility !== 'hidden' && anchor.style.opacity !== '0')
        .sort((a, b) => {
          const pa = a.id === expandedId ? -1 : PIN_PRIORITY.indexOf(a.id);
          const pb = b.id === expandedId ? -1 : PIN_PRIORITY.indexOf(b.id);
          return pa - pb;
        })
        .map(({ btn, anchor, id }) => {
          let box: Box;
          if (id === expandedId || !btn.classList.contains('scene-pin--hover')) {
            const r = btn.getBoundingClientRect();
            box = { l: r.left, t: r.top, r: r.right, b: r.bottom };
          } else {
            // Chip = label row + the pin padding, whatever the hover state.
            const row = (btn.querySelector('.scene-pin__row') ?? btn).getBoundingClientRect();
            const cs = getComputedStyle(btn);
            box = {
              l: row.left - parseFloat(cs.paddingLeft),
              t: row.top - parseFloat(cs.paddingTop),
              r: row.right + parseFloat(cs.paddingRight),
              b: row.bottom + parseFloat(cs.paddingBottom),
            };
          }
          // Read live computed translate so CSS transitions never corrupt the natural rect.
          const live = currentTranslate(anchor);
          return { anchor, id, box, live };
        });

      // ---- Compute phase. ----
      const HYSTERESIS_PX = 4;
      const writes: { anchor: HTMLElement; next: { x: number; y: number }; bumped: boolean }[] = [];
      for (const { anchor, id, box: measured, live } of pins) {
        const prev = offsets.get(anchor) ?? { x: 0, y: 0 };
        const isExpanded = id === expandedId;
        // Natural position (without the current live translate).
        const box = {
          l: measured.l - live.x,
          r: measured.r - live.x,
          t: measured.t - live.y,
          b: measured.b - live.y,
        };
        const h = box.b - box.t + PIN_MARGIN;
        // Clamp horizontally inside [PIN_EDGE_MARGIN, vw - PIN_EDGE_MARGIN].
        let rawShiftX = 0;
        if (box.r > vw - PIN_EDGE_MARGIN) rawShiftX = vw - PIN_EDGE_MARGIN - box.r;
        if (box.l + rawShiftX < PIN_EDGE_MARGIN) rawShiftX = PIN_EDGE_MARGIN - box.l;
        const shiftX = Math.round(rawShiftX);

        let rawClampY = 0;
        if (box.b > vh - PIN_EDGE_MARGIN) rawClampY = vh - PIN_EDGE_MARGIN - box.b;
        if (box.t + rawClampY < PIN_EDGE_MARGIN) rawClampY = PIN_EDGE_MARGIN - box.t;
        const clampY = Math.round(rawClampY);

        let chosen: { x: number; y: number } | null = null;
        // A collapsed pin whose stem tip is well off-screen would point at the wrong thing if
        // dragged back in: hide it. An expanded pin is always kept visible and clamped on screen.
        const centre = (box.l + box.r) / 2;
        const offscreenAnchor = !isExpanded && (centre < -32 || centre > vw + 32);

        const candidates: number[] = offscreenAnchor ? [] : [0, -h, h, -2 * h, 2 * h];
        if (isExpanded) {
          if (clampY !== 0) candidates.unshift(clampY);
          // Also try tucking directly above/below any obstacle that overlaps horizontally.
          const xL = box.l + shiftX;
          const xR = box.r + shiftX;
          for (const p of placed) {
            if (xL < p.r + PIN_MARGIN && xR > p.l - PIN_MARGIN) {
              candidates.push(p.t - PIN_MARGIN - box.b);
              candidates.push(p.b + PIN_MARGIN - box.t);
            }
          }
        }

        for (const dyRaw of candidates) {
          const dy = Math.round(dyRaw);
          const c = { l: box.l + shiftX, r: box.r + shiftX, t: box.t + dy, b: box.b + dy };
          if (c.t < PIN_EDGE_MARGIN || c.b > vh - PIN_EDGE_MARGIN) continue;
          if (placed.some((p) => hit(c, p))) continue;
          chosen = { x: shiftX, y: dy };
          // Hysteresis: if the previous integer nudge is within 4 px and still valid, keep it to prevent jitter.
          if (
            (prev.x !== 0 || prev.y !== 0) &&
            Math.abs(chosen.x - prev.x) <= HYSTERESIS_PX &&
            Math.abs(chosen.y - prev.y) <= HYSTERESIS_PX
          ) {
            const prevBox = { l: box.l + prev.x, r: box.r + prev.x, t: box.t + prev.y, b: box.b + prev.y };
            if (
              prevBox.t >= PIN_EDGE_MARGIN &&
              prevBox.b <= vh - PIN_EDGE_MARGIN &&
              !placed.some((p) => hit(prevBox, p))
            ) {
              chosen = prev;
              placed.push(prevBox);
              break;
            }
          }
          placed.push(c);
          break;
        }

        if (!chosen && isExpanded) {
          // Never drop viewport clamping on the expanded pin even if the viewport is very tight.
          chosen = { x: shiftX, y: clampY };
          placed.push({ l: box.l + shiftX, r: box.r + shiftX, t: box.t + clampY, b: box.b + clampY });
        }

        writes.push({ anchor, next: chosen ?? { x: 0, y: 0 }, bumped: !chosen && !isExpanded });
      }

      // ---- Write phase. ----
      for (const { anchor, next, bumped } of writes) {
        const prev = offsets.get(anchor) ?? { x: 0, y: 0 };
        if (anchor.classList.contains('scene-pin-anchor--bumped') !== bumped) {
          anchor.classList.toggle('scene-pin-anchor--bumped', bumped);
        }
        const rx = Math.round(next.x);
        const ry = Math.round(next.y);
        if (rx !== prev.x || ry !== prev.y) {
          anchor.style.translate = rx || ry ? `${rx}px ${ry}px` : '';
          offsets.set(anchor, { x: rx, y: ry });
        }
      }
      // Discard our own style/class writes so the MutationObserver never self-triggers an endless loop.
      observer.takeRecords();
    };

    const tick = () => {
      raf = 0;
      layout();
      if (performance.now() < settleUntil) raf = requestAnimationFrame(tick);
    };
    const schedule = () => {
      if (disposed) return;
      settleUntil = performance.now() + PIN_SETTLE_MS;
      if (!raf) raf = requestAnimationFrame(tick);
    };

    const touches = (n: Node) =>
      n instanceof Element && (n.matches(PIN_WATCH) || n.querySelector(PIN_WATCH) !== null);
    const observer = new MutationObserver((records) => {
      for (const rec of records) {
        if (rec.type === 'attributes') {
          // closest() walks up, so drei's per-frame transform on the Html wrapper (the anchor's
          // parent) and the cursor tip never match; pins, anchors and HUD obstacles do.
          if (rec.target instanceof Element && rec.target.closest(PIN_WATCH)) return schedule();
        } else if (Array.from(rec.addedNodes).some(touches) || Array.from(rec.removedNodes).some(touches)) {
          return schedule();
        }
      }
    });
    observer.observe(document.body, {
      subtree: true,
      childList: true,
      attributes: true,
      attributeFilter: ['class', 'style'],
    });
    const onTransitionEnd = (e: TransitionEvent) => {
      if (e.target instanceof Element && e.target.closest('.scene-pin')) schedule();
    };
    document.body.addEventListener('transitionend', onTransitionEnd, true);
    const unsubCamera = cameraMotion.subscribe(schedule);
    const unsubExpand = pinExpand.subscribe(schedule);
    window.addEventListener('resize', schedule);
    void document.fonts?.ready.then(schedule);
    schedule();

    return () => {
      disposed = true;
      if (raf) cancelAnimationFrame(raf);
      observer.disconnect();
      document.body.removeEventListener('transitionend', onTransitionEnd, true);
      unsubCamera();
      unsubExpand();
      window.removeEventListener('resize', schedule);
      document.querySelectorAll<HTMLElement>('.scene-pin-anchor').forEach((a) => {
        a.style.translate = '';
        a.classList.remove('scene-pin-anchor--bumped');
      });
    };
  }, [enabled]);
}

interface PropToastState {
  id: number;
  message: string;
  anchor: { x: number; y: number } | null;
  /** Paper icon of the prop that is talking, shown at the start of the toast (T-026). */
  icon?: SceneIconName;
  /** True while the exit animation plays, before the toast unmounts. */
  closing?: boolean;
}

export function App() {
  const [viewMode, setViewMode] = useState<ViewMode>(INITIAL_VIEW);
  // Light unless the visitor picked a theme before (T-032 #79).
  const [lightingMode, setLightingMode] = useState<LightingMode>(INITIAL_THEME);
  const [evening, setEvening] = useState<boolean>(() => isNight(timeState.hours));
  const [duskActive, setDuskActive] = useState<boolean>(() => isDuskOrNight(timeState.hours));
  const [qualityTier, setQualityTier] = useState<QualityTier>(() => detectInitialTier());
  const [soundMode, setSoundModeState] = useState<SoundMode>(() => readSoundMode());
  // Auto mode: ambience plays for one full day cycle after audio unlocks, then goes quiet.
  const [autoSoundDone, setAutoSoundDone] = useState(false);
  const [audioUnlocked, setAudioUnlocked] = useState(false);
  const [resetNonce, setResetNonce] = useState(0);
  const [cameraResetNonce, setCameraResetNonce] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [hoverVerb, setHoverVerb] = useState<string | null>(null);
  const [propToast, setPropToast] = useState<PropToastState | null>(null);

  const [sceneReady, setSceneReady] = useState(false);
  const [initialAboutOpen, setInitialAboutOpen] = useState(!POSTER_CAPTURE);
  const initialAboutOpenRef = useRef(initialAboutOpen);
  initialAboutOpenRef.current = initialAboutOpen;
  const [bootProgress, setBootProgress] = useState(24);
  useEffect(() => {
    if (sceneReady) {
      setBootProgress(100);
      return;
    }
    const onProgress = (e: Event) => {
      const pct = (e as CustomEvent<number>).detail;
      if (typeof pct === 'number') setBootProgress((prev) => Math.max(prev, pct));
    };
    window.addEventListener('mennovg:boot-progress', onProgress);
    const tick = window.setInterval(() => {
      setBootProgress((prev) => (prev < 58 ? prev + 4 : prev < 88 ? prev + 1 : prev));
    }, 350);
    return () => {
      window.removeEventListener('mennovg:boot-progress', onProgress);
      window.clearInterval(tick);
    };
  }, [sceneReady]);
  // Outdoor grounds mount on idle after the first frame; going outside waits for them (T-036).
  const [groundsReady, setGroundsReady] = useState(false);
  const pendingExteriorRef = useRef(false);

  const toastTimerRef = useRef<number | null>(null);
  const propToastOpenRef = useRef(false);
  const toastSeqRef = useRef(0);
  const pointerRef = useRef({ x: -999, y: -999, hasMoved: false });
  const lastPointerTapRef = useRef<{ x: number; y: number; time: number } | null>(null);
  const cursorTipRef = useRef<HTMLDivElement>(null);
  const propToastRef = useRef<HTMLDivElement>(null);

  const positionCursorTip = useCallback((x: number, y: number) => {
    const el = cursorTipRef.current;
    if (!el) return;
    const tipW = el.offsetWidth || 160;
    const tipH = el.offsetHeight || 34;
    const pad = 12;
    let tx = x + 16;
    let ty = y - tipH - 12;
    if (tx + tipW + pad > window.innerWidth) {
      tx = x - tipW - 14;
    }
    if (ty < pad) {
      ty = y + 20;
    }
    tx = Math.max(pad, Math.min(tx, window.innerWidth - tipW - pad));
    ty = Math.max(pad, Math.min(ty, window.innerHeight - tipH - pad));
    el.style.transform = `translate3d(${Math.round(tx)}px, ${Math.round(ty)}px, 0)`;
  }, []);

  const positionPropToast = useCallback((x: number, y: number) => {
    const el = propToastRef.current;
    if (!el) return;
    const toastW = el.offsetWidth || 240;
    const toastH = el.offsetHeight || 40;
    const pad = 12;
    // Place just below the click so it does not collide with the hover cursor tooltip above.
    let tx = x - toastW / 2;
    let ty = y + 22;
    if (ty + toastH + pad > window.innerHeight) {
      ty = y - toastH - 18;
    }
    tx = Math.max(pad, Math.min(tx, window.innerWidth - toastW - pad));
    ty = Math.max(pad, Math.min(ty, window.innerHeight - toastH - pad));
    el.style.transform = `translate3d(${Math.round(tx)}px, ${Math.round(ty)}px, 0)`;
  }, []);

  propToastOpenRef.current = !!propToast && !propToast.closing;

  // Scene toasts never auto-close (T-022): only the X button or Esc dismisses them.
  const closePropToast = useCallback(() => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    setPropToast((prev) => (prev && !prev.closing ? { ...prev, closing: true } : prev));
    toastTimerRef.current = window.setTimeout(() => {
      toastTimerRef.current = null;
      setPropToast((prev) => (prev?.closing ? null : prev));
    }, PROP_TOAST_EXIT_MS);
  }, []);

  useEffect(() => {
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      pointerRef.current.x = e.clientX;
      pointerRef.current.y = e.clientY;
      pointerRef.current.hasMoved = true;
      positionCursorTip(e.clientX, e.clientY);
    };
    const onPointerTap = (e: PointerEvent) => {
      lastPointerTapRef.current = { x: e.clientX, y: e.clientY, time: performance.now() };
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true, capture: true });
    window.addEventListener('pointerdown', onPointerTap, { passive: true, capture: true });
    window.addEventListener('pointerup', onPointerTap, { passive: true, capture: true });
    return () => {
      window.removeEventListener('pointermove', onPointerMove, { capture: true });
      window.removeEventListener('pointerdown', onPointerTap, { capture: true });
      window.removeEventListener('pointerup', onPointerTap, { capture: true });
    };
  }, [positionCursorTip]);

  // Lets the 3D hover outline show only while something is actually hoverable (T-019 #5).
  useEffect(() => {
    sceneBus.hoverActive = hoverVerb !== null;
  }, [hoverVerb]);

  useEffect(() => {
    if (hoverVerb && pointerRef.current.hasMoved) {
      positionCursorTip(pointerRef.current.x, pointerRef.current.y);
    }
  }, [hoverVerb, positionCursorTip]);

  useLayoutEffect(() => {
    if (!propToast) return;
    const textEl = propToastRef.current?.querySelector<HTMLElement>('.action-toast__text') ?? null;
    shrinkWrapText(textEl);
    if (!propToast.anchor) {
      const onResizeCentered = () => shrinkWrapText(textEl);
      window.addEventListener('resize', onResizeCentered);
      return () => window.removeEventListener('resize', onResizeCentered);
    }
    const { x, y } = propToast.anchor;
    positionPropToast(x, y);
    const onResize = () => {
      shrinkWrapText(textEl);
      positionPropToast(x, y);
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, [propToast, positionPropToast]);

  // Click/tap anywhere outside an open prop toast to close it (like normal popups), ignoring camera drags.
  useEffect(() => {
    if (!propToast || propToast.closing) return;
    let downPos: { x: number; y: number } | null = null;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target;
      if (target instanceof Node && propToastRef.current?.contains(target)) {
        downPos = null;
        return;
      }
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!downPos) return;
      const dx = e.clientX - downPos.x;
      const dy = e.clientY - downPos.y;
      downPos = null;
      if (Math.hypot(dx, dy) > 8) return;
      const target = e.target;
      if (target instanceof Node && propToastRef.current?.contains(target)) return;
      closePropToast();
    };
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('pointerup', onPointerUp, true);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('pointerup', onPointerUp, true);
    };
  }, [propToast, closePropToast]);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, []);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  // Safety net: never leave the loading screen up if WebGL or an asset stalls
  useEffect(() => {
    const fallback = window.setTimeout(() => setSceneReady(true), 12000);
    return () => window.clearTimeout(fallback);
  }, []);

  // Crossfade the poster loader into the live canvas once the first 3D frame is up, then quietly
  // preload click SFX so interactions are instant.
  useEffect(() => {
    if (!sceneReady) return;
    soundEffects.scheduleLazyPreload();
    const loader = document.getElementById('boot-loader');
    if (!loader) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    loader.classList.add('is-hidden');
    const removeTimer = window.setTimeout(() => loader.remove(), reduced ? 0 : POSTER_FADE_MS + 60);
    return () => {
      window.clearTimeout(removeTimer);
    };
  }, [sceneReady]);

  const handleGroundsReady = useCallback(() => {
    setGroundsReady(true);
    if (pendingExteriorRef.current) {
      pendingExteriorRef.current = false;
      setViewMode('exterior');
      setResetNonce((n) => n + 1);
    }
  }, []);

  useEffect(() => {
    timeState.mode = lightingMode;
  }, [lightingMode]);

  // Only re-render App when day/dusk/night booleans actually flip (not 4x/sec for the clock!).
  // The live HUD clock updates inside its own tiny isolated component.
  useEffect(() => {
    const interval = window.setInterval(() => {
      const nextEvening = isNight(timeState.hours);
      const nextDusk = isDuskOrNight(timeState.hours);
      setEvening((prev) => (prev === nextEvening ? prev : nextEvening));
      setDuskActive((prev) => (prev === nextDusk ? prev : nextDusk));
    }, 400);
    return () => window.clearInterval(interval);
  }, []);

  const cycleLighting = useCallback(() => {
    // Same order as the settings Theme toggle: Day cycle, Light, Dark, Auto (T-028 #51).
    setLightingMode((prev) => {
      const next = THEME_ORDER[(THEME_ORDER.indexOf(prev) + 1) % THEME_ORDER.length];
      writeStoredTheme(next);
      return next;
    });
  }, []);

  const pickLighting = useCallback((mode: LightingMode) => {
    // A manual pick is remembered and wins over the Light default on the next visit (T-032 #79).
    writeStoredTheme(mode);
    setLightingMode(mode);
  }, []);

  const setSoundMode = useCallback((mode: SoundMode) => {
    writeSoundMode(mode);
    setSoundModeState(mode);
    if (mode === 'auto') setAutoSoundDone(false);
  }, []);

  // SFX follow On/Auto; ambience follows On, or Auto until one day cycle has played.
  const ambienceOn = soundMode === 'on' || (soundMode === 'auto' && !autoSoundDone);
  const ambienceOnRef = useRef(ambienceOn);
  ambienceOnRef.current = ambienceOn;
  // Browsers only allow audio after a user gesture: unlock on the first click, tap or key.
  useEffect(() => {
    if (audioUnlocked) return;
    const unlock = () => {
      // Start inside the gesture itself (Safari only resumes audio there), then sync state.
      if (ambienceOnRef.current) soundscape.setEnabled(true);
      setAudioUnlocked(true);
    };
    window.addEventListener('pointerdown', unlock, { once: true, capture: true });
    window.addEventListener('keydown', unlock, { once: true, capture: true });
    return () => {
      window.removeEventListener('pointerdown', unlock, { capture: true });
      window.removeEventListener('keydown', unlock, { capture: true });
    };
  }, [audioUnlocked]);

  useEffect(() => {
    const muted = soundMode === 'off';
    soundEffects.setMuted(muted);
    soundscape.setSfxMuted(muted);
    soundscape.setEnabled(audioUnlocked && ambienceOn);
  }, [soundMode, ambienceOn, audioUnlocked]);

  useEffect(() => {
    if (soundMode !== 'auto' || autoSoundDone || !audioUnlocked) return;
    const t = window.setTimeout(() => setAutoSoundDone(true), CYCLE_SECONDS * 1000);
    return () => window.clearTimeout(t);
  }, [soundMode, autoSoundDone, audioUnlocked]);

  const handleDragChange = useCallback((dragging: boolean) => {
    setIsDragging(dragging);
  }, []);

  const [targetSlideId, setTargetSlideId] = useState<string | null>(null);
  const groundsReadyRef = useRef(groundsReady);
  groundsReadyRef.current = groundsReady;
  const selectView = useCallback((mode: ViewMode) => {
    setInitialAboutOpen(false);
    setTargetSlideId(null);
    // Outside before the grounds have mounted: stay put and glide out as soon as they are in.
    if (mode === 'exterior' && !groundsReadyRef.current) {
      pendingExteriorRef.current = true;
      return;
    }
    pendingExteriorRef.current = false;
    setViewMode(mode);
    setResetNonce((n) => n + 1);
    if (mode !== 'exterior' && mode !== 'overview') {
      soundscape.playSfx('click');
    }
  }, []);

  const navigateToStation = useCallback((station: StationId, slideId?: string) => {
    setInitialAboutOpen(false);
    pendingExteriorRef.current = false;
    setTargetSlideId(slideId ?? null);
    setViewMode(station);
    setResetNonce((n) => n + 1);
    soundscape.playSfx('click');
  }, []);

  // Reset camera (HUD button / R): glide back to the load view. Inside the Studio that is the
  // overview (closing any open station); outside it is the exterior shot.
  const resetCamera = useCallback(() => {
    setInitialAboutOpen(false);
    setViewMode((prev) => (prev === 'exterior' ? 'exterior' : 'overview'));
    setCameraResetNonce((n) => n + 1);
  }, []);

  const handleHoverChange = useCallback((hovering: boolean, verb?: string) => {
    setHoverVerb((prev) => {
      if (hovering) return verb ?? 'Inspect';
      return verb === undefined || prev === verb ? null : prev;
    });
  }, []);

  const handleInspectProp = useCallback(
    (message: string, icon?: SceneIconName, source: 'pointer' | 'keyboard' = 'pointer') => {
      let anchor: { x: number; y: number } | null = null;
      if (source === 'pointer') {
        const tap = lastPointerTapRef.current;
        if (tap && performance.now() - tap.time < 1500) {
          anchor = { x: tap.x, y: tap.y };
        } else if (pointerRef.current.hasMoved) {
          anchor = { x: pointerRef.current.x, y: pointerRef.current.y };
        }
      } else {
        const active = document.activeElement;
        if (active instanceof HTMLElement && active.closest('.scene-pin')) {
          const rect = active.getBoundingClientRect();
          anchor = { x: rect.left + rect.width / 2, y: rect.bottom };
        }
      }
      // Only ever one toast: a new prop replaces the current one (no auto-close).
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
      toastSeqRef.current += 1;
      setPropToast({ id: toastSeqRef.current, message, anchor, icon });
    },
    [],
  );

  const viewModeRef = useRef(viewMode);
  viewModeRef.current = viewMode;
  const [panHeld, setPanHeld] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const toggleSettings = useCallback(() => setShowSettings((v) => !v), []);
  const closeSettings = useCallback(() => setShowSettings(false), []);

  // Keyboard shortcuts: Space tap / E = interact with nearby workbench or prop,
  // Space + drag = pan, WASD/arrows = walk Menno, F = front door, N = next theme, ? = settings, Esc = back.
  useEffect(() => {
    const MOVE: Record<string, string> = {
      w: 'w', a: 'a', s: 's', d: 'd',
      arrowup: 'w', arrowleft: 'a', arrowdown: 's', arrowright: 'd',
    };
    let spaceDownAt = 0;
    let spaceDragged = false;

    const triggerNearbyInteraction = () => {
      if (!studioModule) return;
      const target = studioModule.nearestInteractable(sceneBus.mennoPos.x, sceneBus.mennoPos.z);
      if (!target) return;
      if (target.kind === 'station') {
        selectView(target.id);
      } else if (target.kind === 'dog') {
        soundEffects.play(sceneBus.dogSleeping ? 'dog-sleepy' : 'dog-bark');
        sceneBus.petDogNonce += 1;
      } else if (target.kind === 'door') {
        selectView('exterior');
      } else if (target.kind === 'prop') {
        if (target.sfx === 'printer3d') {
          soundEffects.play('printer3d');
        } else {
          soundscape.playSfx(target.sfx);
        }
        handleInspectProp(target.message, target.icon, 'keyboard');
      }
    };

    const typing = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement | null;
      return !!el && (el.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(el.tagName));
    };
    const onPointerMovePanCheck = (e: PointerEvent) => {
      if (sceneBus.panMode && e.buttons !== 0) {
        spaceDragged = true;
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (typing(e) || e.metaKey || e.ctrlKey || e.altKey) return;
      const key = e.key.toLowerCase();
      const mode = viewModeRef.current;
      const inside = mode !== 'exterior';
      const drawerOpen = initialAboutOpenRef.current || (inside && mode !== 'overview');

      if (e.key === 'Escape') {
        // Esc closes an open toast first, without also leaving the current view.
        if (propToastOpenRef.current) {
          closePropToast();
          return;
        }
        if (initialAboutOpenRef.current) {
          setInitialAboutOpen(false);
          return;
        }
        setViewMode((prev) => (prev === 'exterior' ? 'exterior' : 'overview'));
        return;
      }
      if (e.key === ' ' && !drawerOpen) {
        e.preventDefault();
        if (!e.repeat) {
          spaceDownAt = performance.now();
          spaceDragged = false;
          sceneBus.panMode = true;
          setPanHeld(true);
        }
        return;
      }
      if (MOVE[key] && inside && !drawerOpen) {
        e.preventDefault();
        sceneBus.moveKeys.add(MOVE[key]);
        return;
      }
      if (e.repeat) return;
      if (key === 'e' && inside && !drawerOpen) {
        triggerNearbyInteraction();
      } else if (key === 'f' && !drawerOpen) {
        e.preventDefault();
        selectView(inside ? 'exterior' : 'overview');
      } else if (key === 'n') {
        cycleLighting();
      } else if (key === 'r') {
        resetCamera();
      } else if (e.key === '?') {
        setShowSettings((v) => !v);
      }
    };
    const onKeyUp = (e: KeyboardEvent) => {
      const key = e.key.toLowerCase();
      if (e.key === ' ') {
        const wasTap = !spaceDragged && performance.now() - spaceDownAt < 350;
        const wasPanning = sceneBus.panMode;
        sceneBus.panMode = false;
        setPanHeld(false);
        const mode = viewModeRef.current;
        if (wasPanning && wasTap && mode === 'overview' && !initialAboutOpenRef.current) {
          triggerNearbyInteraction();
        }
      }
      if (MOVE[key]) sceneBus.moveKeys.delete(MOVE[key]);
    };
    const onBlur = () => {
      sceneBus.moveKeys.clear();
      sceneBus.panMode = false;
      setPanHeld(false);
    };
    window.addEventListener('pointermove', onPointerMovePanCheck, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('blur', onBlur);
    return () => {
      window.removeEventListener('pointermove', onPointerMovePanCheck);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('blur', onBlur);
    };
  }, [selectView, cycleLighting, handleInspectProp, resetCamera, closePropToast]);

  const activeStation: StationId | null = initialAboutOpen
    ? 'me'
    : viewMode === 'exterior' || viewMode === 'overview'
      ? null
      : viewMode;

  // An expanded phone pin collapses when a station opens or the view changes.
  useEffect(() => {
    pinExpand.set(null);
  }, [viewMode]);

  // A station's tablet hides the toast; drop it so a stale toast does not reappear when the tablet closes.
  useEffect(() => {
    if (!activeStation) return;
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = null;
    setPropToast(null);
  }, [activeStation]);

  // On initial load into About Me, paint the tablet immediately while the 3D Studio compiles at overview behind it.
  // Subsequent station clicks glide the camera first, then open the tablet once landed.
  const initialStation: StationId | null = POSTER_CAPTURE ? null : 'me';
  const [drawerStation, setDrawerStation] = useState<StationId | null>(initialStation);
  const skipInitialGlide = useRef(initialStation !== null);
  // Where the last click/tap in the scene landed, so the tablet can grow from that pin.
  const lastScenePointer = useRef<{ x: number; y: number; t: number } | null>(null);
  const [drawerOrigin, setDrawerOrigin] = useState<{ x: number; y: number } | null>(null);
  useEffect(() => {
    if (!activeStation) {
      skipInitialGlide.current = false;
      setDrawerStation(null);
      return;
    }
    if (skipInitialGlide.current) {
      skipInitialGlide.current = false;
      setDrawerStation(activeStation);
      return;
    }
    const p = lastScenePointer.current;
    setDrawerOrigin(p && performance.now() - p.t < 1500 ? { x: p.x, y: p.y } : null);
    setDrawerStation(null);
    const t = window.setTimeout(() => setDrawerStation(activeStation), GLIDE_DURATION * 1000 + 60);
    return () => window.clearTimeout(t);
  }, [activeStation]);

  // Hide the boot loader card behind the open About Me modal while keeping the poster as the backdrop.
  useEffect(() => {
    const loader = document.getElementById('boot-loader');
    if (loader) loader.classList.toggle('is-behind-modal', drawerStation !== null);
  }, [drawerStation]);

  // Keep the browser tab title in sync with the open project station.
  const baseTitleRef = useRef<string | null>(null);
  useEffect(() => {
    if (baseTitleRef.current === null) {
      baseTitleRef.current = document.title || 'Menno van Ginkel | AI-Native Product Builder';
    }
    if (drawerStation && drawerStation !== 'me') {
      document.title = `${STATIONS[drawerStation].title} | Menno van Ginkel`;
    } else {
      document.title = baseTitleRef.current;
    }
  }, [drawerStation]);

  // Keep the tablet mounted for its close animation (~180 ms), then unmount it.
  const [mountedStation, setMountedStation] = useState<StationId | null>(initialStation);
  useEffect(() => {
    if (drawerStation) {
      setMountedStation(drawerStation);
      return;
    }
    const t = window.setTimeout(() => setMountedStation(null), TABLET_CLOSE_MS + 60);
    return () => window.clearTimeout(t);
  }, [drawerStation]);

  usePinLayout(sceneReady && viewMode !== 'exterior');

  const cursorClass = isDragging
    ? 'cursor-grabbing'
    : panHeld
      ? 'cursor-grab'
      : hoverVerb !== null
      ? 'cursor-pointer'
      : 'cursor-grab';

  return (
    <main className={`app-shell ${evening ? 'theme-evening' : 'theme-day'}`}>
      <div
        className={`canvas-stage ${cursorClass}`}
        onPointerDownCapture={(e) => {
          lastScenePointer.current = { x: e.clientX, y: e.clientY, t: performance.now() };
          // A tap anywhere but a pin collapses the expanded phone pin (T-038 #100).
          if (!(e.target as HTMLElement).closest?.('.scene-pin')) pinExpand.set(null);
        }}
      >
        <SceneErrorBoundary onError={handleSceneReady}>
          <Suspense fallback={null}>
            <StudioCanvas
              initialViewMode={INITIAL_VIEW}
              viewMode={viewMode}
              evening={evening}
              duskActive={duskActive}
              resetNonce={resetNonce}
              cameraResetNonce={cameraResetNonce}
              qualityTier={qualityTier}
              onQualityTierChange={setQualityTier}
              onSelectView={selectView}
              onHoverChange={handleHoverChange}
              onDragChange={handleDragChange}
              onInspectProp={handleInspectProp}
              onFirstFrame={handleSceneReady}
              onGroundsReady={handleGroundsReady}
              sheetOpen={drawerStation !== null}
            />
          </Suspense>
        </SceneErrorBoundary>
      </div>

      <Hud
        viewMode={viewMode}
        lightingMode={lightingMode}
        soundMode={soundMode}
        soundPlaying={audioUnlocked && ambienceOn}
        onSetLighting={pickLighting}
        onSetSoundMode={setSoundMode}
        showSettings={showSettings}
        onToggleSettings={toggleSettings}
        onCloseSettings={closeSettings}
        onResetCamera={resetCamera}
        onToggleExterior={() => selectView(viewModeRef.current === 'exterior' ? 'overview' : 'exterior')}
        sceneReady={sceneReady}
      />

      {/* A hovered station already shows its expanded pin card: one label at a time (T-018). */}
      {hoverVerb && !activeStation && !isDragging && pointerRef.current.hasMoved && !sceneBus.hovered && (
        <div ref={cursorTipRef} className="cursor-tooltip" aria-hidden="true">
          {hoverVerb}
        </div>
      )}

      {propToast && !activeStation && (
        <div
          key={propToast.id}
          ref={propToastRef}
          className={`action-toast action-toast--message${propToast.anchor ? '' : ' action-toast--centered'}${
            propToast.closing ? ' action-toast--closing' : ''
          }`}
        >
          {propToast.icon && (
            <span className="action-toast__icon" aria-hidden="true">
              <SceneIcon name={propToast.icon} size={22} />
            </span>
          )}
          <span className="action-toast__text" role="status">
            {propToast.message}
          </span>
          <CloseButton label="Close message" className="action-toast__close" onClick={closePropToast} />
        </div>
      )}

      {mountedStation && (
        <Suspense fallback={null}>
          <DetailDrawer
            stationId={mountedStation}
            initialSlideId={targetSlideId}
            open={drawerStation !== null}
            origin={drawerOrigin}
            evening={evening}
            studioReady={sceneReady}
            studioProgress={bootProgress}
            onClose={() => selectView('overview')}
            onNavigateStation={navigateToStation}
          />
        </Suspense>
      )}

      <LazyAdmin />
    </main>
  );
}

export default App;
