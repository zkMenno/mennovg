import { STATION_ORDER, STATIONS, ViewMode } from '../data/stations';
import { ContactMenu } from './ContactMenu';
import { LightingMode, formatHours } from '../scene/timeOfDay';


interface HudProps {
  viewMode: ViewMode;
  lightingMode: LightingMode;
  clockHours: number;
  soundOn: boolean;
  onSelectView: (mode: ViewMode) => void;
  onCycleLighting: () => void;
  onToggleSound: () => void;
  onResetView: () => void;
}

export function Hud({
  viewMode,
  lightingMode,
  clockHours,
  soundOn,
  onSelectView,
  onCycleLighting,
  onToggleSound,
  onResetView,
}: HudProps) {
  const isExterior = viewMode === 'exterior';

  const clock = formatHours(clockHours);
  const lightLabel =
    lightingMode === 'cycle'
      ? `🔄 Day cycle · ${clock}`
      : lightingMode === 'auto'
        ? `🕒 Auto · ${clock}`
        : lightingMode === 'day'
          ? '☀️ Afternoon'
          : '🌙 Evening';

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
          <button
            type="button"
            className="hud-btn hud-btn--toggle"
            onClick={onCycleLighting}
            title="Cycle lighting: Day cycle (24 h in 90 s) → Auto (your local time) → Afternoon → Evening"
          >
            {lightLabel}
          </button>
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

      {isExterior ? (
        <p className="hud-hint" aria-live="polite">
          Welcome to the property · Click the farmhouse to step inside
        </p>
      ) : viewMode === 'overview' ? (
        <p className="hud-hint" aria-live="polite">
          Drag to orbit · Scroll to zoom · Click stations, cat, lamp, d20, or garden props
        </p>
      ) : null}
    </>
  );
}
