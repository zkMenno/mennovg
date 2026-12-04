import { Component, ReactNode } from 'react';
import { STATION_ORDER, STATIONS } from '../data/stations';

interface Props {
  children: ReactNode;
  onError?: () => void;
}

interface State {
  hasError: boolean;
}

/** Graceful 2D editorial fallback if WebGL is unavailable or crashes */
export class SceneErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="fallback-view">
        <div className="fallback-view__inner">
          <h1 className="hud-brand__title">menno.</h1>
          <p className="drawer__subtitle">
            3D isn&apos;t available on this device, so here&apos;s the portfolio in 2D.
          </p>
          <div className="fallback-grid">
            {STATION_ORDER.map((id) => {
              const s = STATIONS[id];
              return (
                <article key={id} className="fallback-card">
                  <span className="drawer__tag">{s.tag}</span>
                  <h2>{s.title}</h2>
                  <p>{s.description.replace(/\*\*/g, '')}</p>
                  <div className="drawer__links">
                    {s.links.map((l) => (
                      <a
                        key={l.label}
                        href={l.href}
                        target={l.external ? '_blank' : undefined}
                        rel={l.external ? 'noreferrer noopener' : undefined}
                        className={`drawer__link ${l.primary ? 'drawer__link--primary' : ''}`}
                      >
                        {l.label}
                      </a>
                    ))}
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </div>
    );
  }
}
