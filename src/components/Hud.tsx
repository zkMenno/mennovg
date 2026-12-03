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
  onResetView: () => void;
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
      ? `🔄 Day cycle · ${clock}`
      : lightingMode === 'auto'
        ? `🕒 Auto · ${clock}`
        : lightingMode === 'day'
          ? '☀️ Afternoon'
          : '🌙 Evening';

  return (
    <button
      type="button"
      className="hud-btn hud-btn--toggle"
      onClick={onCycleLighting}
      title="Cycle lighting: Day cycle (24 h in 90 s) → Auto (your local time) → Afternoon → Evening"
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
  onResetView,
}: HudProps) {
  const isExterior = viewMode === 'exterior';

  return (
    <>
      <header className="hud-header">
        <div className="hud-brand">
          <h1 className="hud-brand__title">menno.</h1>
          <span className="hud-brand__sub">Solarpunk Living Room</span>
        </div>

        <div className="hud-actions">
          <button
            type="button"
            className="hud-btn"
            onClick={onResetView}
            title="Switch between Exterior and Living Room"
          >
            {isExterior ? 'Enter House' : 'Step Outside'}
          </button>
          <LightingToggle lightingMode={lightingMode} onCycleLighting={onCycleLighting} />
          <button
            type="button"
            className="hud-btn"
            onClick={onToggleSound}
            aria-pressed={soundOn}
            title={soundOn ? 'Turn ambient nature sounds & effects off' : 'Turn ambient nature sounds & effects on'}
          >
            {soundOn ? '🔊 Sound' : '🔇 Sound'}
          </button>
          <ContactMenu />
        </div>
      </header>

      <nav className="hud-nav" aria-label="Living room stations">
        <button
          type="button"
          className={`hud-nav__item ${viewMode === 'exterior' ? 'is-active' : ''}`}
          onClick={() => onSelectView('exterior')}
        >
          Property
        </button>
        <button
          type="button"
          className={`hud-nav__item ${viewMode === 'overview' ? 'is-active' : ''}`}
          onClick={() => onSelectView('overview')}
        >
          Living Room
        </button>
        {STATION_ORDER.map((id) => (
          <button
            key={id}
            type="button"
            className={`hud-nav__item ${viewMode === id ? 'is-active' : ''}`}
            onClick={() => onSelectView(id)}
          >
            {STATIONS[id].navLabel}
          </button>
        ))}
      </nav>

      {showHint && (isExterior || viewMode === 'overview') && (
        <p className="hud-hint" aria-live="polite">
          {isExterior
            ? 'Welcome to the property · Click the farmhouse to step inside'
            : 'Drag to orbit · Scroll to zoom · Click stations or props to explore'}
        </p>
      )}
    </>
  );
}
