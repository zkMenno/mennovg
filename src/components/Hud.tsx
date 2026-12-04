import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { ViewMode } from '../data/stations';
import { ContactButton, ContactRows } from './ContactMenu';
import { CloseButton } from './CloseButton';
import { LightingMode, formatHours, timeState } from '../scene/timeOfDay';
import type { SoundMode } from '../scene/soundEffects';
import { Icon } from './Icon';
import { CAMERA_GESTURE_EVENT, sendCameraCommand } from '../scene/cameraCommands';
import { BrandLockup } from './BrandMark';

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
  /** Go outside / back into the Studio (F on keyboards; a settings row on touch screens). */
  onToggleExterior: () => void;
  /** The first 3D frame is up: the touch hint may show. */
  sceneReady: boolean;
}

/**
 * Phone layout (T-022b, T-038): the menu and Get in touch sit bottom-right for one-handed use,
 * the view controls bottom-left. Landscape phones (short + touch) count as phones too.
 */
const COMPACT_QUERY = '(max-width: 768px), (pointer: coarse) and (max-height: 520px)';
/** Touch screens: no keyboard shortcuts or WASD hint; on-screen view controls instead. */
const TOUCH_QUERY = '(pointer: coarse)';
const TOUCH_HINT_KEY = 'mennovg:touch-hint';

function touchHintSeen(): boolean {
  try {
    return localStorage.getItem(TOUCH_HINT_KEY) === '1';
  } catch {
    return false;
  }
}

function markTouchHintSeen() {
  try {
    localStorage.setItem(TOUCH_HINT_KEY, '1');
  } catch {
    /* storage blocked: the hint simply shows again next visit */
  }
}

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
  cycle: { label: 'Day cycle', hint: 'A full day every 2 minutes, on loop' },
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
 * Shared popup shell (T-028 #49, #50; reused by Get in touch in T-032 #77): paper panel in the
 * tablet family that follows the theme, blurred backdrop, script title, X top-right. Esc and
 * click-outside close, focus is trapped inside; the HUD returns focus to the opener on close.
 */
function HudDialog({
  id,
  title,
  closeLabel,
  initialFocus,
  className,
  closeKeys = ['Escape'],
  passKeys = [],
  onClose,
  children,
}: {
  id: string;
  title: string;
  closeLabel: string;
  /** Selector inside the panel to focus first; falls back to the X. */
  initialFocus?: string;
  className?: string;
  /** Keys that close the dialog (Settings also closes on ?). */
  closeKeys?: string[];
  /** Lower-case keys that still reach the scene while open (Settings lets N cycle the theme). */
  passKeys?: string[];
  onClose: () => void;
  children: ReactNode;
}) {
  const panelRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const closeKeysRef = useRef(closeKeys);
  closeKeysRef.current = closeKeys;
  const passKeysRef = useRef(passKeys);
  passKeysRef.current = passKeys;

  useEffect(() => {
    const first = initialFocus ? panelRef.current?.querySelector<HTMLElement>(initialFocus) : null;
    (first ?? closeRef.current)?.focus();
    // Only on open.
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const panel = panelRef.current;
      if (!panel) return;
      if (closeKeysRef.current.includes(e.key)) {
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
      // Other scene keys (WASD, F, R, Space) stay inside the dialog so Space and Enter
      // activate its controls.
      if (!passKeysRef.current.includes(e.key.toLowerCase())) e.stopPropagation();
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
        className={`settings-panel${className ? ` ${className}` : ''}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}-title`}
      >
        <div className="settings-panel__head">
          <h2 id={`${id}-title`} className="settings-panel__title">{title}</h2>
          <CloseButton ref={closeRef} label={closeLabel} className="settings-panel__close" onClick={onClose} />
        </div>
        {children}
      </div>
    </div>
  );
}

/** Settings popup: Theme, Sound, Keyboard shortcuts (hidden on phones, where there is no keyboard). */
function SettingsPopup({
  compact,
  lightingMode,
  soundMode,
  soundPlaying,
  onSetLighting,
  onSetSoundMode,
  onResetCamera,
  onClose,
  touch,
  isExterior,
  onToggleExterior,
}: Pick<HudProps, 'lightingMode' | 'soundMode' | 'soundPlaying' | 'onSetLighting' | 'onSetSoundMode' | 'onResetCamera' | 'onToggleExterior'> & {
  compact: boolean;
  touch: boolean;
  isExterior: boolean;
  onClose: () => void;
}) {
  return (
    <HudDialog
      id="settings"
      title="Settings"
      closeLabel="Close settings"
      initialFocus=".theme-seg__btn.is-active"
      closeKeys={['Escape', '?']}
      passKeys={['n']}
      onClose={onClose}
    >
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
      {touch && (
        // F has no touch equivalent besides finding the front door: one tap here.
        <button
          type="button"
          className="settings-row-btn"
          onClick={() => {
            onToggleExterior();
            onClose();
          }}
        >
          <span className="hud-icon" aria-hidden="true"><Icon name={isExterior ? 'home' : 'leaf'} /></span>
          {isExterior ? 'Back into the Studio' : 'Step outside'}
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

      {!compact && !touch && (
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
    </HudDialog>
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
  onToggleExterior,
  sceneReady,
}: HudProps) {
  const isExterior = viewMode === 'exterior';
  const compact = useMediaQuery(COMPACT_QUERY);
  const touch = useMediaQuery(TOUCH_QUERY);

  // One-time touch hint (T-038 #98): shows once the scene is up, goes on the first gesture, never again.
  const [touchHint, setTouchHint] = useState(false);
  useEffect(() => {
    if (!touch || !sceneReady || touchHintSeen()) return;
    setTouchHint(true);
    const dismiss = () => {
      setTouchHint(false);
      markTouchHintSeen();
    };
    window.addEventListener(CAMERA_GESTURE_EVENT, dismiss, { once: true });
    return () => window.removeEventListener(CAMERA_GESTURE_EVENT, dismiss);
  }, [touch, sceneReady]);
  const burgerRef = useRef<HTMLButtonElement>(null);
  const contactRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);
  const wasContactOpen = useRef(false);
  // Get in touch popup (T-032 #77). Only one popup at a time: opening it closes Settings,
  // and Settings opening (hamburger or ?) closes it.
  const [showContact, setShowContact] = useState(false);
  const closeContact = useCallback(() => setShowContact(false), []);
  const toggleContact = useCallback(() => {
    if (!showContact) onCloseSettings();
    setShowContact(!showContact);
  }, [showContact, onCloseSettings]);

  useEffect(() => {
    if (showSettings) setShowContact(false);
  }, [showSettings]);

  // Return focus to the hamburger whenever Settings closes (X, Esc, click-outside, ?).
  useEffect(() => {
    if (wasOpen.current && !showSettings && !showContact) burgerRef.current?.focus();
    wasOpen.current = showSettings;
  }, [showSettings, showContact]);

  // Return focus to the Get in touch button whenever its popup closes.
  useEffect(() => {
    if (wasContactOpen.current && !showContact && !showSettings) contactRef.current?.focus();
    wasContactOpen.current = showContact;
  }, [showContact, showSettings]);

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
        <h1 className="sr-only">menno. Solarpunk Maker Studio</h1>
        {/* Logo top-left (Menno, 4 Dec 2026): the Pixel sprout lockup; click returns to the overview. */}
        <a
          href="/"
          className="hud-logo"
          aria-label="menno.vg, back to the overview"
          onClick={(e) => {
            e.preventDefault();
            onResetCamera();
          }}
        >
          <BrandLockup size={compact ? 28 : 36} />
        </a>
        {!compact && (
        <div className="hud-actions">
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
              <ContactButton ref={contactRef} open={showContact} onClick={toggleContact} />
          </>
          {burger}
        </div>
        )}
      </header>

      {/* Phone: menu + Get in touch dock bottom-right for thumb reach (both popups open as bottom
          sheets); zoom + reset bottom-left. */}
      {compact && (
        <div className="hud-dock">
          {burger}
          <ContactButton ref={contactRef} variant="fab" open={showContact} onClick={toggleContact} />
        </div>
      )}
      {touch && (
        <div className="view-controls" role="group" aria-label="View">
          <button type="button" className="view-controls__btn" data-action="zoom-in" aria-label="Zoom in" onClick={() => sendCameraCommand('zoom-in')}>
            <span aria-hidden="true">+</span>
          </button>
          <button type="button" className="view-controls__btn" data-action="zoom-out" aria-label="Zoom out" onClick={() => sendCameraCommand('zoom-out')}>
            <span aria-hidden="true">{'\u2212'}</span>
          </button>
          <button type="button" className="view-controls__btn" data-action="reset" aria-label="Reset view" onClick={onResetCamera}>
            <Icon name="reset" size={18} />
          </button>
        </div>
      )}
      {touchHint && (
        <p className="touch-hint" role="status">
          Drag to look around, pinch to zoom
        </p>
      )}

      {showSettings && (
        <SettingsPopup
          compact={compact}
          lightingMode={lightingMode}
          soundMode={soundMode}
          soundPlaying={soundPlaying}
          onSetLighting={onSetLighting}
          onSetSoundMode={onSetSoundMode}
          onResetCamera={onResetCamera}
          touch={touch}
          isExterior={isExterior}
          onToggleExterior={onToggleExterior}
          onClose={onCloseSettings}
        />
      )}

      {showContact && (
        <HudDialog
          id="contact"
          title="Get in touch"
          closeLabel="Close Get in touch"
          initialFocus=".contact-row"
          className="settings-panel--contact"
          onClose={closeContact}
        >
          <ContactRows onPick={closeContact} />
        </HudDialog>
      )}

      {showHint && !touch && (isExterior || viewMode === 'overview') && (
        <p className="hud-hint" aria-live="polite">
          {isExterior
            ? 'Click the studio to explore Menno’s workspace & projects'
            : 'WASD to walk, Space to interact, ? for settings'}
        </p>
      )}
    </>
  );
}
