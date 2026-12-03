import { useEffect, useRef, useState } from 'react';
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
  onCycleLighting: () => void;
  onSetSoundMode: (mode: SoundMode) => void;
  showShortcuts: boolean;
  onToggleShortcuts: () => void;
  onResetCamera: () => void;
}

/** Isolated clock button so ticking time never re-renders App or the 3D Canvas. */
function LightingToggle({
  lightingMode,
  onCycleLighting,
}: {
  lightingMode: LightingMode;
  onCycleLighting: () => void;
}) {
  const [clock, setClock] = useState(() => formatHours(timeState.hours));

  useEffect(() => {
    setClock(formatHours(timeState.hours));
    if (lightingMode === 'day' || lightingMode === 'evening') return;
    const id = window.setInterval(() => {
      const next = formatHours(timeState.hours);
      setClock((prev) => (prev === next ? prev : next));
    }, 500);
    return () => window.clearInterval(id);
  }, [lightingMode]);

  const lightLabel =
    lightingMode === 'cycle'
      ? `🔄 Day cycle (${clock})`
      : lightingMode === 'auto'
        ? `🕒 Auto (${clock})`
        : lightingMode === 'day'
          ? '☀️ Afternoon'
          : '🌙 Evening';

  return (
    <button
      type="button"
      className="hud-btn hud-btn--toggle"
      onClick={onCycleLighting}
      title="Plays one day cycle, then follows your local time. Click to switch: Day cycle → Auto (your local time) → Afternoon → Evening"
    >
      {lightLabel}
    </button>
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
}: Pick<HudProps, 'soundMode' | 'soundPlaying' | 'onSetSoundMode' | 'showShortcuts' | 'onToggleShortcuts'>) {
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
        aria-label="Menu: sound and shortkeys"
        title="Sound & shortkeys"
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
  onCycleLighting,
  onSetSoundMode,
  showShortcuts,
  onToggleShortcuts,
  onResetCamera,
}: HudProps) {
  const isExterior = viewMode === 'exterior';

  return (
    <>
      <header className="hud-header">
        {/* The visible brand badge was removed (Menno, 3 Dec 2026); the page keeps its heading. */}
        <h1 className="sr-only">menno. Solarpunk Maker Studio</h1>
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
          <LightingToggle lightingMode={lightingMode} onCycleLighting={onCycleLighting} />
          <ContactMenu />
          <HudMenu
            soundMode={soundMode}
            soundPlaying={soundPlaying}
            onSetSoundMode={onSetSoundMode}
            showShortcuts={showShortcuts}
            onToggleShortcuts={onToggleShortcuts}
          />
        </div>
      </header>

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
