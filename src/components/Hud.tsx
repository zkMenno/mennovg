import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { ViewMode } from '../data/stations';
import { ContactMenu } from './ContactMenu';
import { LightingMode, formatHours, timeState } from '../scene/timeOfDay';
import type { SoundMode } from '../scene/soundEffects';

interface HudProps {
  viewMode: ViewMode;
  lightingMode: LightingMode;
  soundMode: SoundMode;
  /** True while the ambient soundscape is actually audible (Auto stops after one day cycle). */
  soundPlaying: boolean;
  showHint: boolean;
  onSetLightingMode: (mode: LightingMode) => void;
  onSetSoundMode: (mode: SoundMode) => void;
  showShortcuts: boolean;
  onToggleShortcuts: () => void;
  onResetCamera: () => void;
}

/** Phone layout (T-022b): header shows only the hamburger; Get in touch floats bottom-right. */
const COMPACT_QUERY = '(max-width: 768px)';

function useMediaQuery(query: string) {
  const [matches, setMatches] = useState(() =>
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia(query).matches
      : false,
  );
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return;
    const mql = window.matchMedia(query);
    const onChange = () => setMatches(mql.matches);
    onChange();
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [query]);
  return matches;
}

/** Shared outside-click + Esc close for the HUD popups. */
function usePopoverClose(open: boolean, close: () => void, rootRef: RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) close();
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        close();
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown, true);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown, true);
    };
  }, [open, close, rootRef]);
}

const LIGHTING_OPTIONS: { mode: LightingMode; icon: string; label: string; hint: string }[] = [
  { mode: 'cycle', icon: '🔄', label: 'Day cycle', hint: 'A full day in 96 s, then your local time' },
  { mode: 'auto', icon: '🕒', label: 'Auto', hint: 'Follows your local time' },
  { mode: 'day', icon: '☀️', label: 'Day', hint: 'Fixed afternoon light' },
  { mode: 'evening', icon: '🌙', label: 'Evening', hint: 'Fixed evening light' },
];

/**
 * Light popup (T-022c): pick Day cycle / Auto / Day / Evening, like Sound.
 * The live clock lives in here so ticking time never re-renders App or the 3D Canvas.
 */
function LightingMenu({
  lightingMode,
  onSetLightingMode,
  compact = false,
}: {
  lightingMode: LightingMode;
  onSetLightingMode: (mode: LightingMode) => void;
  /** Phone header: icon + clock only. */
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const [clock, setClock] = useState(() => formatHours(timeState.hours));
  const close = useCallback(() => setOpen(false), []);
  usePopoverClose(open, close, rootRef);

  useEffect(() => {
    setClock(formatHours(timeState.hours));
    if (lightingMode === 'day' || lightingMode === 'evening') return;
    const id = window.setInterval(() => {
      const next = formatHours(timeState.hours);
      setClock((prev) => (prev === next ? prev : next));
    }, 500);
    return () => window.clearInterval(id);
  }, [lightingMode]);

  const current = LIGHTING_OPTIONS.find((o) => o.mode === lightingMode) ?? LIGHTING_OPTIONS[0];
  const showClock = lightingMode === 'cycle' || lightingMode === 'auto';

  return (
    <div className="hud-menu" ref={rootRef}>
      <button
        type="button"
        className={`hud-btn hud-btn--toggle hud-btn--pop ${open ? 'is-open' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Light: ${current.label}${showClock ? `, ${clock}` : ''}`}
        title="Light: day cycle, auto, day or evening (N cycles)"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="hud-icon" aria-hidden="true">{current.icon}</span>
        {!compact && <span>{current.label}</span>}
        {showClock && <span className="hud-btn__clock">{clock}</span>}
        <span className="hud-caret" aria-hidden="true" />
      </button>

      {open && (
        <div className="hud-menu__panel" role="menu" aria-label="Light">
          <span className="hud-menu__heading">Light</span>
          {LIGHTING_OPTIONS.map((o) => (
            <button
              key={o.mode}
              type="button"
              role="menuitemradio"
              aria-checked={lightingMode === o.mode}
              className={`hud-menu__item hud-menu__item--option ${lightingMode === o.mode ? 'is-active' : ''}`}
              onClick={() => {
                onSetLightingMode(o.mode);
                setOpen(false);
              }}
            >
              <span className="hud-icon" aria-hidden="true">{o.icon}</span>
              <span className="hud-menu__text">
                <span>{o.label}</span>
                <span className="hud-menu__hint">{o.hint}</span>
              </span>
              <span className="hud-menu__check" aria-hidden="true" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

const SOUND_OPTIONS: { mode: SoundMode; label: string; hint: string }[] = [
  { mode: 'auto', label: 'Auto', hint: 'On for one day cycle, then quiet' },
  { mode: 'on', label: 'On', hint: 'Always on' },
  { mode: 'off', label: 'Off', hint: 'Muted' },
];

/**
 * Hamburger menu in the top-right HUD: Sound (Auto / On / Off) and Shortkeys.
 * Icon slots are plain spans (`.hud-icon`) so custom icons can replace the emoji later.
 */
function HudMenu({
  soundMode,
  soundPlaying,
  onSetSoundMode,
  showShortcuts,
  onToggleShortcuts,
  compact = false,
}: Pick<HudProps, 'soundMode' | 'soundPlaying' | 'onSetSoundMode' | 'showShortcuts' | 'onToggleShortcuts'> & {
  /** Phone layout: no Shortkeys row (no keyboard). */
  compact?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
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
    <div className="hud-menu" ref={rootRef}>
      <button
        type="button"
        className={`hud-btn hud-btn--icon ${open ? 'is-open' : ''}`}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={compact ? 'Menu: sound' : 'Menu: sound and shortkeys'}
        title={compact ? 'Sound' : 'Sound & shortkeys'}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="hud-icon hud-icon--burger" aria-hidden="true">
          <span />
          <span />
          <span />
        </span>
      </button>

      {open && (
        <div className="hud-menu__panel" role="menu" aria-label="Settings">
          <div className="hud-menu__group" role="group" aria-label="Sound">
            <span className="hud-menu__label">
              <span className="hud-icon" aria-hidden="true">{soundPlaying ? '🔊' : '🔈'}</span>
              Sound
            </span>
            <div className="hud-seg">
              {SOUND_OPTIONS.map((o) => (
                <button
                  key={o.mode}
                  type="button"
                  role="menuitemradio"
                  aria-checked={soundMode === o.mode}
                  className={`hud-seg__btn ${soundMode === o.mode ? 'is-active' : ''}`}
                  title={o.hint}
                  onClick={() => onSetSoundMode(o.mode)}
                >
                  {o.label}
                </button>
              ))}
            </div>
          </div>
          {!compact && (
          <button
            type="button"
            role="menuitemcheckbox"
            aria-checked={showShortcuts}
            className="hud-menu__item"
            onClick={() => {
              onToggleShortcuts();
              setOpen(false);
            }}
          >
            <span className="hud-icon" aria-hidden="true">⌨️</span>
            Shortkeys
            <kbd className="hud-menu__kbd">?</kbd>
          </button>
          )}
        </div>
      )}
    </div>
  );
}

export function Hud({
  viewMode,
  lightingMode,
  soundMode,
  soundPlaying,
  showHint,
  onSetLightingMode,
  onSetSoundMode,
  showShortcuts,
  onToggleShortcuts,
  onResetCamera,
}: HudProps) {
  const isExterior = viewMode === 'exterior';
  const compact = useMediaQuery(COMPACT_QUERY);

  return (
    <>
      <header className="hud-header">
        {/* The visible brand badge was removed (Menno, 3 Dec 2026); the page keeps its heading. */}
        <h1 className="sr-only">menno. Solarpunk Maker Studio</h1>
        {compact ? (
          // Phone (T-022c): Reset view + Light popup + hamburger (Sound). Get in touch floats bottom-right.
          <div className="hud-actions hud-actions--compact">
            <button
              type="button"
              className="hud-btn hud-btn--compact"
              onClick={onResetCamera}
              title="Reset the camera to the default view"
            >
              <span className="hud-icon" aria-hidden="true">↺</span>
              Reset view
            </button>
            <LightingMenu compact lightingMode={lightingMode} onSetLightingMode={onSetLightingMode} />
            <HudMenu
              compact
              soundMode={soundMode}
              soundPlaying={soundPlaying}
              onSetSoundMode={onSetSoundMode}
              showShortcuts={showShortcuts}
              onToggleShortcuts={onToggleShortcuts}
            />
          </div>
        ) : (
          <>
            {/* Always-visible reset camera button (T-017), top-left corner, clear of the scene pins. */}
            <button
              type="button"
              className="hud-btn"
              style={{ pointerEvents: 'auto' }}
              onClick={onResetCamera}
              title="Reset the camera to the default view (R)"
            >
              ↺ Reset view
            </button>

            <div className="hud-actions">
              <LightingMenu lightingMode={lightingMode} onSetLightingMode={onSetLightingMode} />
              <ContactMenu />
              <HudMenu
                soundMode={soundMode}
                soundPlaying={soundPlaying}
                onSetSoundMode={onSetSoundMode}
                showShortcuts={showShortcuts}
                onToggleShortcuts={onToggleShortcuts}
              />
            </div>
          </>
        )}
      </header>

      {/* Phone: Get in touch floats bottom-right for thumb reach, opens a details popup. */}
      {compact && <ContactMenu variant="fab" />}

      {showShortcuts && (
        <aside className="hud-shortcuts" aria-label="Shortkeys">
          <ul>
            <li><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> <span>Walk around the studio</span></li>
            <li><kbd>Space</kbd> / <kbd>E</kbd> <span>Interact with nearby workbench or prop</span></li>
            <li><kbd>Space</kbd> + drag <span>Pan the view</span></li>
            <li><kbd>F</kbd> <span>Toggle studio / exterior view</span></li>
            <li><kbd>N</kbd> <span>Cycle time of day</span></li>
            <li><kbd>R</kbd> <span>Reset the camera</span></li>
            <li><kbd>Esc</kbd> <span>Close / back to studio</span></li>
          </ul>
        </aside>
      )}

      {showHint && (isExterior || viewMode === 'overview') && (
        <p className="hud-hint" aria-live="polite">
          {isExterior
            ? 'Click the studio to explore Menno’s workspace & projects'
            : 'WASD to walk, Space to interact, ? for shortkeys'}
        </p>
      )}
    </>
  );
}
