import { STATIONS, StationId } from '../data/stations';

interface DetailDrawerProps {
  stationId: StationId | null;
  evening: boolean;
  onClose: () => void;
}

/**
 * Tactile field-tablet popup window (centered modal with subtle walnut/slate bezel,
 * camera dot, clean linen paper display, and click-outside-to-close backdrop).
 */
export function DetailDrawer({ stationId, evening, onClose }: DetailDrawerProps) {
  const station = stationId ? STATIONS[stationId] : null;

  return (
    <div
      className={`tablet-backdrop ${station ? 'tablet-backdrop--open' : ''}`}
      aria-hidden={!station}
      onClick={onClose}
    >
      <aside
        className={`tablet-modal ${station ? 'tablet-modal--open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={station ? `${station.title} details` : 'Station details'}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Subtle tablet bezel chrome */}
        <div className="tablet-bezel__bar">
          <span className="tablet-bezel__cam" aria-hidden="true" />
          <span className="tablet-bezel__label">
            {station ? station.tag : ''}
          </span>
          <button
            type="button"
            className="drawer__close"
            onClick={onClose}
            aria-label="Close tablet"
          >
            ✕
          </button>
        </div>

        {station && (
          <div className="tablet-screen">
            <div className="tablet-header">
              <div className={station.photo ? 'tablet-header__id' : undefined}>
                {station.photo && (
                  <img
                    src={station.photo.src}
                    alt={station.photo.alt}
                    className="tablet-photo"
                    width={72}
                    height={72}
                  />
                )}
                <div>
                  {station.logo ? (
                    <img
                      src={evening ? station.logo.dark : station.logo.light}
                      alt={station.logo.alt}
                      className="tablet-logo"
                    />
                  ) : (
                    <h2 className="drawer__title">{station.title}</h2>
                  )}
                  <p className="drawer__subtitle">{station.subtitle}</p>
                </div>
              </div>
              <span className="tablet-status">{station.status}</span>
            </div>

            <p className="drawer__desc">{station.description}</p>

            <dl className="drawer__stats">
              {station.stats.map((stat) => (
                <div key={stat.label} className="drawer__stat">
                  <dt>{stat.label}</dt>
                  <dd>{stat.value}</dd>
                </div>
              ))}
            </dl>

            <section className="drawer__section">
              <h3>Highlights</h3>
              <ul className="drawer__list">
                {station.highlights.map((item) => (
                  <li key={item}>{item}</li>
                ))}
              </ul>
            </section>

            <section className="drawer__section">
              <h3>Focus &amp; Stack</h3>
              <div className="drawer__tags">
                {station.stack.map((tech) => (
                  <span key={tech} className="drawer__chip">
                    {tech}
                  </span>
                ))}
              </div>
            </section>

            <div className="drawer__links">
              {station.links.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target={link.external ? '_blank' : undefined}
                  rel={link.external ? 'noreferrer noopener' : undefined}
                  className={`drawer__link ${link.primary ? 'drawer__link--primary' : ''}`}
                >
                  {link.label}
                  {link.external ? ' ↗' : ''}
                </a>
              ))}
            </div>
          </div>
        )}
      </aside>
    </div>
  );
}
