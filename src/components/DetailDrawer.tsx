import { Fragment, ReactNode, useEffect, useMemo, useState } from 'react';
import { STATIONS, StationData, StationId } from '../data/stations';
import { GalleryItem, PROJECTS, ProjectDetails } from '../data/projects';
import { DemoVideo } from './DemoVideo';

interface DetailDrawerProps {
  stationId: StationId | null;
  evening: boolean;
  onClose: () => void;
}

type TabId = 'overview' | 'process' | 'design' | 'tech';

const TABS: { id: TabId; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'process', label: 'Process' },
  { id: 'design', label: 'Design' },
  { id: 'tech', label: 'Tech Stack' },
];

/**
 * Tactile wooden field-tablet popup (centered modal, click-outside / Esc to close).
 * Project stations use a 2-column split (readable text + interactive screenshot/demo sidebar)
 * with a sticky bottom action bar. About Me uses a focused single-column card.
 */
export function DetailDrawer({ stationId, evening, onClose }: DetailDrawerProps) {
  const station = stationId ? STATIONS[stationId] : null;
  const project = stationId ? PROJECTS[stationId] : undefined;
  const [tab, setTab] = useState<TabId>('overview');

  useEffect(() => setTab('overview'), [stationId]);

  const hasSidebar = Boolean(project?.gallery && project.gallery.items.length > 0);

  return (
    <div
      className={`tablet-backdrop ${station ? 'tablet-backdrop--open' : ''}`}
      aria-hidden={!station}
      onClick={onClose}
    >
      <aside
        className={`tablet-modal ${hasSidebar ? 'tablet-modal--wide' : 'tablet-modal--focused'} ${
          station ? 'tablet-modal--open' : ''
        }`}
        role="dialog"
        aria-modal="true"
        aria-label={station ? `${station.title} details` : 'Station details'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tablet-bezel__bar">
          <span className="tablet-bezel__cam" aria-hidden="true" />
          <span className="tablet-bezel__label">{station ? station.tag : ''}</span>
          <button type="button" className="drawer__close" onClick={onClose} aria-label="Close tablet">
            ✕
          </button>
        </div>

        {station && (
          <div className="tablet-screen">
            <div className={`tablet-body ${hasSidebar ? 'tablet-body--split' : ''}`}>
              <div className="tablet-scroll">
                <Header station={station} evening={evening} />

                {project && (
                  <div className="tablet-tabs" role="tablist" aria-label={`${station.title} sections`}>
                    {TABS.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        role="tab"
                        id={`tab-${t.id}`}
                        aria-selected={tab === t.id}
                        aria-controls={`panel-${t.id}`}
                        className={`tablet-tab ${tab === t.id ? 'is-active' : ''}`}
                        onClick={() => setTab(t.id)}
                      >
                        {t.label}
                      </button>
                    ))}
                  </div>
                )}

                <div
                  className="tablet-panel"
                  role={project ? 'tabpanel' : undefined}
                  id={project ? `panel-${tab}` : undefined}
                  aria-labelledby={project ? `tab-${tab}` : undefined}
                  key={`${station.id}-${tab}`}
                >
                  {(!project || tab === 'overview') && <Overview station={station} project={project} />}
                  {project && tab === 'process' && <Process project={project} />}
                  {project && tab === 'design' && <Design project={project} />}
                  {project && tab === 'tech' && <Tech project={project} />}
                </div>
              </div>

              {hasSidebar && project?.gallery && (
                <MediaSidebar
                  key={station.id}
                  title={station.title}
                  defaultDevice={project.gallery.defaultDevice}
                  items={project.gallery.items}
                />
              )}
            </div>

            {station.links.length > 0 && (
              <footer className="tablet-footer">
                <Links station={station} />
              </footer>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}

function MediaSidebar({
  title,
  defaultDevice,
  items,
}: {
  title: string;
  defaultDevice: 'mobile' | 'desktop';
  items: GalleryItem[];
}) {
  const [device, setDevice] = useState<'mobile' | 'desktop'>(defaultDevice);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const hasMobile = useMemo(() => items.some((i) => i.device === 'mobile'), [items]);
  const hasDesktop = useMemo(() => items.some((i) => i.device === 'desktop'), [items]);

  const filtered = useMemo(() => {
    const exact = items.filter((i) => i.device === device);
    return exact.length > 0 ? exact : items;
  }, [items, device]);

  const activeItem = filtered[selectedIndex] ?? filtered[0];

  const switchDevice = (next: 'mobile' | 'desktop') => {
    setDevice(next);
    setSelectedIndex(0);
  };

  return (
    <aside className="tablet-sidebar" aria-label={`${title} screenshots and demo`}>
      <div className="sidebar-top">
        <span className="sidebar-top__title">Preview</span>
        {hasMobile && hasDesktop && (
          <div className="device-toggle" role="group" aria-label="Choose mobile or desktop preview">
            <button
              type="button"
              className={`device-toggle__btn ${device === 'mobile' ? 'is-active' : ''}`}
              aria-pressed={device === 'mobile'}
              onClick={() => switchDevice('mobile')}
            >
              📱 Mobile
            </button>
            <button
              type="button"
              className={`device-toggle__btn ${device === 'desktop' ? 'is-active' : ''}`}
              aria-pressed={device === 'desktop'}
              onClick={() => switchDevice('desktop')}
            >
              🖥️ Desktop
            </button>
          </div>
        )}
      </div>

      {activeItem && (
        <div className={`sidebar-stage sidebar-stage--${activeItem.device}`}>
          {activeItem.kind === 'video' ? (
            <DemoVideo
              key={activeItem.src}
              src={activeItem.src}
              poster={activeItem.poster ?? ''}
              width={activeItem.width ?? 1280}
              height={activeItem.height ?? 800}
              ariaLabel={activeItem.alt ?? activeItem.caption}
              variant={activeItem.device === 'mobile' ? 'phone' : 'desktop'}
            />
          ) : (
            <img
              src={activeItem.src}
              alt={activeItem.alt ?? activeItem.caption}
              className={`sidebar-stage__img sidebar-stage__img--${activeItem.device}`}
            />
          )}
        </div>
      )}

      {activeItem && <p className="sidebar-caption">{activeItem.caption}</p>}

      {filtered.length > 1 && (
        <div className="sidebar-thumbs" role="tablist" aria-label="Choose screenshot">
          {filtered.map((item, idx) => (
            <button
              key={`${item.device}-${item.label}-${idx}`}
              type="button"
              role="tab"
              aria-selected={idx === selectedIndex}
              className={`sidebar-thumb ${idx === selectedIndex ? 'is-active' : ''}`}
              onClick={() => setSelectedIndex(idx)}
            >
              {item.kind === 'video' ? '▶ ' : ''}
              {item.label}
            </button>
          ))}
        </div>
      )}
    </aside>
  );
}

function Header({ station, evening }: { station: StationData; evening: boolean }) {
  return (
    <div className="tablet-header">
      <div className={station.photo ? 'tablet-header__id' : undefined}>
        {station.photo && (
          <img src={station.photo.src} alt={station.photo.alt} className="tablet-photo" width={72} height={72} />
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
  );
}

function Overview({ station, project }: { station: StationData; project?: ProjectDetails }) {
  return (
    <>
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

      {/* The About Me page has no Tech tab, so it keeps its focus chips here. */}
      {!project && (
        <section className="drawer__section">
          <h3>Focus &amp; Stack</h3>
          <Chips items={station.stack} />
        </section>
      )}
    </>
  );
}

function Process({ project }: { project: ProjectDetails }) {
  const { process } = project;
  return (
    <>
      <div className="process-intro">
        <span className="process-badge">Built with {project.builtWith}</span>
        <p className="drawer__desc">
          <InlineCode text={process.intro} />
        </p>
      </div>

      <section className="drawer__section">
        <h3>How a change ships</h3>
        <ol className="process-flow">
          {process.steps.map((step, i) => (
            <li key={step.title} className="process-step">
              <span className="process-step__num" aria-hidden="true">
                {i + 1}
              </span>
              <div className="process-step__body">
                <strong>{step.title}</strong>
                <p>
                  <InlineCode text={step.detail} />
                </p>
                {step.file && <code className="process-step__file">{step.file}</code>}
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section className="drawer__section">
        <h3>The Markdown files at the core</h3>
        <div className="process-files">
          {process.files.map((f) => (
            <div key={f.name} className="process-file">
              <span className="process-file__icon" aria-hidden="true">
                MD
              </span>
              <div>
                <code>{f.name}</code>
                <p>{f.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}

function Design({ project }: { project: ProjectDetails }) {
  const { design } = project;
  return (
    <>
      <p className="drawer__desc">{design.intro}</p>

      {design.boards && design.boards.length > 0 && (
        <div className={`design-boards design-boards--${Math.min(design.boards.length, 2)}`}>
          {design.boards.map((b) => (
            <figure key={b.caption} className={`design-board ${b.dark ? 'design-board--dark' : ''}`}>
              <img src={b.src} alt={b.alt} loading="lazy" />
              <figcaption>{b.caption}</figcaption>
            </figure>
          ))}
        </div>
      )}

      {design.palette && (
        <section className="drawer__section">
          <h3>Palette</h3>
          <div className="design-palette">
            {design.palette.map((c) => (
              <div key={c.hex} className="design-swatch">
                <span className="design-swatch__chip" style={{ background: c.hex }} />
                <strong>{c.name}</strong>
                <code>{c.hex}</code>
              </div>
            ))}
          </div>
        </section>
      )}

      {design.type && (
        <section className="drawer__section">
          <h3>Type</h3>
          <div className="design-type">
            {design.type.map((t) => (
              <div key={t.family} className="design-type__row">
                <span>{t.role}</span>
                <strong>{t.family}</strong>
              </div>
            ))}
          </div>
        </section>
      )}

      {design.comparison && design.comparison.shots.length > 0 && (
        <section className="drawer__section">
          <h3>Side by side</h3>
          <p className="drawer__desc">{design.comparison.intro}</p>
          <div className={`design-boards design-boards--${Math.min(design.comparison.shots.length, 3)}`}>
            {design.comparison.shots.map((b) => (
              <figure key={b.caption} className="design-board">
                <img src={b.src} alt={b.alt} loading="lazy" />
                <figcaption>{b.caption}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {design.figmaUrl && (
        <div className="drawer__links">
          <a href={design.figmaUrl} target="_blank" rel="noreferrer noopener" className="drawer__link drawer__link--primary">
            Open the Figma file ↗
          </a>
        </div>
      )}
    </>
  );
}

function Tech({ project }: { project: ProjectDetails }) {
  return (
    <div className="tech-groups">
      {project.tech.map((group) => (
        <section key={group.label} className="tech-group">
          <h3>{group.label}</h3>
          <Chips items={group.items} />
        </section>
      ))}
    </div>
  );
}

function Chips({ items }: { items: string[] }) {
  return (
    <div className="drawer__tags">
      {items.map((tech) => (
        <span key={tech} className="drawer__chip">
          {tech}
        </span>
      ))}
    </div>
  );
}

function Links({ station }: { station: StationData }) {
  return (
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
  );
}

/** Renders `backtick` spans in data strings as <code>. */
function InlineCode({ text }: { text: string }) {
  const parts = text.split('`');
  return (
    <>
      {parts.map((part, i): ReactNode =>
        i % 2 === 1 ? <code key={i}>{part}</code> : <Fragment key={i}>{part}</Fragment>,
      )}
    </>
  );
}
