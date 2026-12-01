import { STATION_ORDER, STATIONS, ViewMode } from '../data/stations';

interface HudProps {
  viewMode: ViewMode;
  evening: boolean;
  onSelectView: (mode: ViewMode) => void;
  onToggleEvening: () => void;
  onResetView: () => void;
}

export function Hud({
  viewMode,
  evening,
  onSelectView,
  onToggleEvening,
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
            title="Replay exterior-to-interior view"
          >
            {isExterior ? 'Enter House' : 'Step Outside'}
          </button>
          <button
            type="button"
            className="hud-btn hud-btn--toggle"
            onClick={onToggleEvening}
            aria-pressed={evening}
            title="Switch between Golden Afternoon and Cozy Evening lighting"
          >
            {evening ? '☀️ Afternoon' : '🌙 Evening'}
          </button>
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
          Drag to orbit · Scroll to zoom · Click any station in the room to explore
        </p>
      ) : null}
    </>
  );
}
