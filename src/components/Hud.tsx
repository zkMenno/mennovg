import { useEffect, useRef, useState } from 'react';
import { ViewMode } from '../data/stations';
import { ContactMenu } from './ContactMenu';
import { CloseButton } from './CloseButton';
import { LightingMode, formatHours, timeState } from '../scene/timeOfDay';
import type { SoundMode } from '../scene/soundEffects';
import { Icon } from './Icon';

interface HudProps {
  viewMode: ViewMode;
  lightingMode: LightingMode;
  soundMode: SoundMode;
  /** True while the ambient soundscape is actually audible (Auto stops after one day cycle). */
  soundPlaying: boolean;
  showHint: boolean;
  onSetLighting: (mode: LightingMode) => void;
  onSetSoundMode: (mode: SoundMode) => void;
  /** Settings popup (hamburger, or the ? key). */
  showSettings: boolean;
  onToggleSettings: () => void;
  onCloseSettings: () => void;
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

/**
 * Theme order (T-028 #51), shared by the segmented toggle and the N key (App.tsx).
 * Internal modes keep their scene names: Light = 'day' (fixed afternoon), Dark = 'evening'.
 */
export const THEME_ORDER: LightingMode[] = ['cycle', 'day', 'evening', 'auto'];

const THEME_OPTIONS: Record<LightingMode, { label: string; hint: string }> = {
  cycle: { label: 'Day cycle', hint: 'Plays a full day in 96 seconds' },
  day: { label: 'Light', hint: 'Sunny afternoon' },
  evening: { label: 'Dark', hint: 'Evening, lamps on' },
  auto: { label: 'Auto', hint: 'Follows your local time' },
};

/** Isolated ticking clock so time never re-renders App or the 3D Canvas. */
function CycleClock() {
  const [clock, setClock] = useState(() => formatHours(timeState.hours));
  useEffect(() => {
    const id = window.setInterval(() => {
      const next = formatHours(timeState.hours);
      setClock((prev) => (prev === next ? prev : next));
    }, 250);
    return () => window.clearInterval(id);
  }, []);
  return <span className="theme-seg__clock">{clock}</span>;
}

const SOUND_OPTIONS: { mode: SoundMode; label: string; hint: string }[] = [
  { mode: 'auto', label: 'Auto', hint: 'On for one day cycle, then quiet' },
  { mode: 'on', label: 'On', hint: 'Always on' },
  { mode: 'off', label: 'Off', hint: 'Muted' },
];

const SHORTCUTS: { keys: string[]; label: string }[] = [
  { keys: ['W', 'A', 'S', 'D'], label: 'Walk around the studio' },
  { keys: ['Space', 'E'], label: 'Interact with a nearby workbench or prop' },
  { keys: ['Space + drag'], label: 'Pan the view' },
  { keys: ['F'], label: 'Toggle studio and exterior view' },
  { keys: ['N'], label: 'Next theme' },
  { keys: ['R'], label: 'Reset the camera' },
  { keys: ['?'], label: 'Open or close settings' },
  { keys: ['Esc'], label: 'Close, or back to the studio' },
];

const FOCUSABLE =
  'button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])';

/**
 * Settings popup (T-028 #49, #50): paper panel in the tablet family. X top-right, Esc and
 * click-outside close, focus trapped inside, focus returns to the hamburger on close.
 * Sections: Theme, Sound, Keyboard shortcuts (hidden on phones, where there is no keyboard).
 */
function SettingsPopup({
  compact,
  lightingMode,
  soundMode,
  soundPlaying,
  onSetLighting,
  onSetSoundMode,
  onResetCamera,
  onClose,
}: Pick<HudProps, 'lightingMode' | 'soundMode' | 'soundPlaying' | 'onSetLighting' | 'onSetSoundMode' | 'onResetCamera'> & {
  compact: boolean;
  onClose: () => void;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    // Focus the active theme segment so arrow-free Tab order starts inside the panel.
    const active = panelRef.current?.querySelector<HTMLElement>('.theme-seg__btn.is-active');
    (active ?? closeRef.current)?.focus();
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const panel = panelRef.current;
      if (!panel) return;
      if (e.key === 'Escape' || e.key === '?') {
        e.preventDefault();
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key === 'Tab') {
        const items = Array.from(panel.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
          (el) => el.offsetParent !== null,
        );
        if (items.length === 0) return;
        const first = items[0];
        const last = items[items.length - 1];
        const current = document.activeElement as HTMLElement | null;
        const inside = !!current && panel.contains(current);
        if (e.shiftKey && (current === first || !inside)) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && (current === last || !inside)) {
          e.preventDefault();
          first.focus();
        }
        e.stopPropagation();
        return;
      }
      // N still cycles the theme while the popup is open; other scene keys (WASD, F, R,
      // Space) stay inside the dialog so Space and Enter activate its buttons.
      if (e.key.toLowerCase() !== 'n') e.stopPropagation();
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if (e.key === ' ') e.stopPropagation();
    };
    window.addEventListener('keydown', onKeyDown, true);
    window.addEventListener('keyup', onKeyUp, true);
    return () => {
      window.removeEventListener('keydown', onKeyDown, true);
      window.removeEventListener('keyup', onKeyUp, true);
    };
  }, [onClose]);

  return (
    <div
      className="settings-backdrop"
      onPointerDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        ref={panelRef}
        className="settings-panel"
        role="dialog"
        aria-modal="true"
        aria-labelledby="settings-title"
      >
        <div className="settings-panel__head">
          <h2 id="settings-title" className="settings-panel__title">Settings</h2>
          <CloseButton ref={closeRef} label="Close settings" className="settings-panel__close" onClick={onClose} />
        </div>

        {compact && (
          <button
            type="button"
            className="settings-row-btn"
            onClick={() => {
              onResetCamera();
              onClose();
            }}
          >
            <span className="hud-icon" aria-hidden="true"><Icon name="reset" /></span>
            Reset view
          </button>
        )}

        <section className="settings-section" aria-labelledby="settings-theme">
          <h3 id="settings-theme" className="settings-section__title">Theme</h3>
          <div className="theme-seg" role="radiogroup" aria-labelledby="settings-theme">
            {THEME_ORDER.map((mode) => {
              const active = lightingMode === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  className={`theme-seg__btn${active ? ' is-active' : ''}`}
                  title={THEME_OPTIONS[mode].hint}
                  onClick={() => onSetLighting(mode)}
                >
                  {THEME_OPTIONS[mode].label}
                  {mode === 'cycle' && active && <CycleClock />}
                </button>
              );
            })}
          </div>
        </section>

        <section className="settings-section" aria-labelledby="settings-sound">
          <h3 id="settings-sound" className="settings-section__title">
            <span className="hud-icon" aria-hidden="true"><Icon name={soundPlaying ? 'sound-on' : 'sound-off'} /></span>
            Sound
          </h3>
          <div className="theme-seg theme-seg--3" role="radiogroup" aria-labelledby="settings-sound">
            {SOUND_OPTIONS.map((o) => (
              <button
                key={o.mode}
                type="button"
                role="radio"
                aria-checked={soundMode === o.mode}
                className={`theme-seg__btn${soundMode === o.mode ? ' is-active' : ''}`}
                title={o.hint}
                onClick={() => onSetSoundMode(o.mode)}
              >
                {o.label}
              </button>
            ))}
          </div>
        </section>

        {!compact && (
          <section className="settings-section" aria-labelledby="settings-keys">
            <h3 id="settings-keys" className="settings-section__title">Keyboard shortcuts</h3>
            <ul className="settings-keys">
              {SHORTCUTS.map((s) => (
                <li key={s.label}>
                  <span className="settings-keys__keys">
                    {s.keys.map((k) => (
                      <kbd key={k}>{k}</kbd>
                    ))}
                  </span>
                  <span className="settings-keys__label">{s.label}</span>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>
    </div>
  );
}

export function Hud({
  viewMode,
  lightingMode,
  soundMode,
  soundPlaying,
  showHint,
  onSetLighting,
  onSetSoundMode,
  showSettings,
  onToggleSettings,
  onCloseSettings,
  onResetCamera,
}: HudProps) {
  const isExterior = viewMode === 'exterior';
  const compact = useMediaQuery(COMPACT_QUERY);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  // Return focus to the hamburger whenever the popup closes (X, Esc, click-outside, ?).
  useEffect(() => {
    if (wasOpen.current && !showSettings) burgerRef.current?.focus();
    wasOpen.current = showSettings;
  }, [showSettings]);

  const burger = (
    <button
      ref={burgerRef}
      type="button"
      className={`hud-btn hud-btn--icon${showSettings ? ' is-open' : ''}`}
      aria-haspopup="dialog"
      aria-expanded={showSettings}
      aria-label="Settings: theme, sound and shortcuts"
      onClick={onToggleSettings}
    >
      <span className="hud-icon" aria-hidden="true">
        <Icon name="menu" size={20} />
      </span>
    </button>
  );

  return (
    <>
      <header className="hud-header">
        {/* The visible brand badge was removed (Menno, 3 Dec 2026); the page keeps its heading. */}
        <h1 className="sr-only">menno. Solarpunk Maker Studio</h1>
        <div className={`hud-actions${compact ? ' hud-actions--compact' : ''}`}>
          {!compact && (
            <>
              <button
                type="button"
                className="hud-btn hud-btn--reset"
                onClick={onResetCamera}
                aria-keyshortcuts="R"
              >
                <span className="hud-icon" aria-hidden="true"><Icon name="reset" /></span>
                Reset view
              </button>
              <ContactMenu />
            </>
          )}
          {burger}
        </div>
      </header>

      {/* Phone: Get in touch floats bottom-right for thumb reach, opens a details popup. */}
      {compact && <ContactMenu variant="fab" />}

      {showSettings && (
        <SettingsPopup
          compact={compact}
          lightingMode={lightingMode}
          soundMode={soundMode}
          soundPlaying={soundPlaying}
          onSetLighting={onSetLighting}
          onSetSoundMode={onSetSoundMode}
          onResetCamera={onResetCamera}
          onClose={onCloseSettings}
        />
      )}

      {showHint && (isExterior || viewMode === 'overview') && (
        <p className="hud-hint" aria-live="polite">
          {isExterior
            ? 'Click the studio to explore Menno’s workspace & projects'
            : 'WASD to walk, Space to interact, ? for settings'}
        </p>
      )}
    </>
  );
}
