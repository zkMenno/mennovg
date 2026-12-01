import { STATIONS, StationId } from '../data/stations';

interface DetailDrawerProps {
  stationId: StationId | null;
  onClose: () => void;
}

export function DetailDrawer({ stationId, onClose }: DetailDrawerProps) {
  const station = stationId ? STATIONS[stationId] : null;

  return (
    <aside
      className={`drawer ${station ? 'drawer--open' : ''}`}
      aria-hidden={!station}
      aria-label={station ? `${station.title} details` : 'Station details'}
    >
      {station && (
        <div className="drawer__inner">
          <div className="drawer__top">
            <span className="drawer__tag">{station.tag}</span>
            <button
              type="button"
              className="drawer__close"
              onClick={onClose}
              aria-label="Close panel"
            >
              ✕
            </button>
          </div>

          <h2 className="drawer__title">{station.title}</h2>
          <p className="drawer__subtitle">{station.subtitle}</p>
          <p className="drawer__status">{station.status}</p>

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
            <h3>Built With</h3>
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
                onClick={
                  link.href === '#resume'
                    ? (e) => {
                        e.preventDefault();
                        alert('Drop your resume.pdf into /public/resume.pdf and update the link in src/data/stations.ts!');
                      }
                    : undefined
                }
              >
                {link.label}
                {link.external ? ' ↗' : ''}
              </a>
            ))}
          </div>
        </div>
      )}
    </aside>
  );
}
