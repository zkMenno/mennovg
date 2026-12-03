import { useEffect, useState } from 'react';
import { STATION_ORDER, STATIONS, ViewMode } from '../data/stations';
import { ContactMenu } from './ContactMenu';
import { LightingMode, formatHours, timeState } from '../scene/timeOfDay';

interface HudProps {
  viewMode: ViewMode;
  lightingMode: LightingMode;
  soundOn: boolean;
  showHint: boolean;
  onSelectView: (mode: ViewMode) => void;
  onCycleLighting: () => void;
  onToggleSound: () => void;
  showShortcuts: boolean;
  onToggleShortcuts: () => void;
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
      title="Cycle lighting: Day cycle (24 h in 96 s, 15 min/s) → Auto (your local time) → Afternoon → Evening"
    >
      {lightLabel}
    </button>
  );
}

export function Hud({
  viewMode,
  lightingMode,
  soundOn,
  showHint,
  onSelectView,
  onCycleLighting,
  onToggleSound,
  showShortcuts,
  onToggleShortcuts,
}: HudProps) {
  const isExterior = viewMode === 'exterior';

  return (
    <>
      <header className="hud-header">
        {/* The visible brand badge was removed (Menno, 3 Dec 2026); the page keeps its heading. */}
        <h1 className="sr-only">menno. Solarpunk Maker Studio</h1>
        <span aria-hidden="true" />

        <div className="hud-actions">
          <LightingToggle lightingMode={lightingMode} onCycleLighting={onCycleLighting} />
          <button
            type="button"
            className="hud-btn"
            onClick={onToggleSound}
            aria-pressed={soundOn}
            title={soundOn ? 'Mute sound effects & ambient audio' : 'Unmute sound effects & ambient audio'}
          >
            {soundOn ? '🔊 Sound' : '🔇 Sound'}
          </button>
          <button
            type="button"
            className="hud-btn"
            onClick={onToggleShortcuts}
            aria-expanded={showShortcuts}
            title="Keyboard shortcuts (?)"
          >
            ⌨︎
          </button>
          <ContactMenu />
        </div>
      </header>

      <nav className="hud-nav" aria-label="Portfolio navigation">
        <button
          type="button"
          className={`hud-nav__item ${viewMode === 'exterior' ? 'is-active' : ''}`}
          onClick={() => onSelectView('exterior')}
        >
          Overview
        </button>
        <button
          type="button"
          className={`hud-nav__item ${viewMode === 'overview' ? 'is-active' : ''}`}
          onClick={() => onSelectView('overview')}
        >
          Studio
        </button>
        <button
          type="button"
          className={`hud-nav__item ${viewMode === 'me' ? 'is-active' : ''}`}
          onClick={() => onSelectView('me')}
        >
          {STATIONS.me.navLabel}
        </button>

        <span className="hud-nav__sep" aria-hidden="true" />
        <span className="hud-nav__group-label" aria-hidden="true">Recent Builds</span>

        {STATION_ORDER.filter((id) => id !== 'me').map((id) => {
          const st = STATIONS[id];
          const featured = Boolean(st.pinBadge?.featured);
          return (
            <button
              key={id}
              type="button"
              className={`hud-nav__item ${featured ? 'hud-nav__item--featured' : ''} ${
                viewMode === id ? 'is-active' : ''
              }`}
              onClick={() => onSelectView(id)}
            >
              {featured && <span className="hud-nav__dot" aria-hidden="true" />}
              {st.navLabel}
            </button>
          );
        })}
      </nav>

      {showShortcuts && (
        <aside className="hud-shortcuts" aria-label="Keyboard shortcuts">
          <ul>
            <li><kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> <span>Walk around the studio</span></li>
            <li><kbd>Space</kbd> / <kbd>E</kbd> <span>Interact with nearby workbench or prop</span></li>
            <li><kbd>Space</kbd> + drag <span>Pan the view</span></li>
            <li><kbd>F</kbd> <span>Toggle studio / exterior view</span></li>
            <li><kbd>N</kbd> <span>Cycle time of day</span></li>
            <li><kbd>Esc</kbd> <span>Close / back to studio</span></li>
          </ul>
        </aside>
      )}

      {showHint && (isExterior || viewMode === 'overview') && (
        <p className="hud-hint" aria-live="polite">
          {isExterior
            ? 'Click the studio to explore Menno’s workspace & projects'
            : 'WASD to walk, Space to interact, ? for shortcuts'}
        </p>
      )}
    </>
  );
}
