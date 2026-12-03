import { Fragment, ReactNode, useEffect, useMemo, useState } from 'react';
import { STATIONS, StationData, StationId } from '../data/stations';
import { GalleryItem, PROJECTS, ProjectDetails } from '../data/projects';
import { DemoVideo } from './DemoVideo';
import { SlideDeck } from './SlideDeck';
import { DECKS } from '../data/decks';

const CONTACT_EMAIL = '4440002+zkMenno@users.noreply.github.com';

interface DetailDrawerProps {
  stationId: StationId | null;
  evening: boolean;
  onClose: () => void;
}

type TabId = 'overview' | 'slides' | 'process' | 'design' | 'tech';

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
  const [previewPick, setPreviewPick] = useState<GalleryItem | null>(null);

  useEffect(() => {
    setTab('overview');
    setPreviewPick(null);
  }, [stationId]);

  const deck = stationId ? DECKS[stationId] : undefined;
  const tabs = deck ? [TABS[0], { id: 'slides' as const, label: 'Slides' }, ...TABS.slice(1)] : TABS;
  const showDeck = Boolean(deck && tab === 'slides');
  const hasMediaSidebar = Boolean(project?.gallery && project.gallery.items.length > 0);

  return (
    <div
      className={`tablet-backdrop ${station ? 'tablet-backdrop--open' : ''}`}
      aria-hidden={!station}
      onClick={onClose}
    >
      <aside
        className={`tablet-modal tablet-modal--wide ${showDeck ? 'tablet-modal--deck' : ''} ${station ? 'tablet-modal--open' : ''}`}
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
            <div className={`tablet-body ${showDeck ? 'tablet-body--deck' : 'tablet-body--split'}`}>
              <div className="tablet-scroll">
                {!showDeck && <Header station={station} evening={evening} hidePhoto={!hasMediaSidebar} />}

                {project && (
                  <div className="tablet-tabs" role="tablist" aria-label={`${station.title} sections`}>
                    {tabs.map((t) => (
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
                  {(!project || tab === 'overview') && (
                    <Overview
                      station={station}
                      project={project}
                      compact={!hasMediaSidebar}
                      selectedPreview={previewPick}
                      onPickPreview={setPreviewPick}
                    />
                  )}
                  {deck && tab === 'slides' && <SlideDeck deck={deck} evening={evening} />}
                  {project && tab === 'process' && <Process project={project} />}
                  {project && tab === 'design' && <Design project={project} />}
                  {project && tab === 'tech' && <Tech project={project} />}
                </div>
              </div>

              {showDeck ? null : hasMediaSidebar && project?.gallery ? (
                <MediaSidebar
                  key={station.id}
                  title={station.title}
                  defaultDevice={project.gallery.defaultDevice}
                  items={project.gallery.items}
                  externalItem={previewPick}
                  onSelectItem={setPreviewPick}
                />
              ) : (
                <AboutSidebar station={station} />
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
  externalItem,
  onSelectItem,
}: {
  title: string;
  defaultDevice: 'mobile' | 'desktop';
  items: GalleryItem[];
  externalItem?: GalleryItem | null;
  onSelectItem?: (item: GalleryItem) => void;
}) {
  const [device, setDevice] = useState<'mobile' | 'desktop'>(defaultDevice);
  const [selectedIndex, setSelectedIndex] = useState(0);

  const hasMobile = useMemo(() => items.some((i) => i.device === 'mobile'), [items]);
  const hasDesktop = useMemo(() => items.some((i) => i.device === 'desktop'), [items]);

  useEffect(() => {
    if (!externalItem) return;
    setDevice(externalItem.device);
    const sameDevice = items.filter((i) => i.device === externalItem.device);
    const idx = sameDevice.findIndex((i) => i.src === externalItem.src && i.label === externalItem.label);
    if (idx >= 0) setSelectedIndex(idx);
  }, [externalItem, items]);

  const filtered = useMemo(() => {
    const exact = items.filter((i) => i.device === device);
    return exact.length > 0 ? exact : items;
  }, [items, device]);

  const activeItem = filtered[selectedIndex] ?? filtered[0];

  const switchDevice = (next: 'mobile' | 'desktop') => {
    setDevice(next);
    setSelectedIndex(0);
    const nextList = items.filter((i) => i.device === next);
    if (nextList[0]) onSelectItem?.(nextList[0]);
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

function AboutSidebar({ station }: { station: StationData }) {
  return (
    <aside className="tablet-sidebar tablet-sidebar--about" aria-label={`${station.title} profile snapshot`}>
      {station.photo && (
        <div className="about-profile">
          <img
            src={station.photo.src}
            alt={station.photo.alt}
            className="about-profile__photo"
            width={116}
            height={116}
          />
          <span className="tablet-status">{station.status}</span>
        </div>
      )}

      <a className="about-cta" href={`mailto:${CONTACT_EMAIL}`}>
        <span className="about-cta__label">Get in touch</span>
        <span className="about-cta__detail">{CONTACT_EMAIL}</span>
      </a>

      <dl className="drawer__stats drawer__stats--sidebar">
        {station.stats.map((stat) => (
          <div key={stat.label} className="drawer__stat">
            <dt>{stat.label}</dt>
            <dd>{stat.value}</dd>
          </div>
        ))}
      </dl>

      <section className="drawer__section">
        <h3>Focus &amp; Stack</h3>
        <Chips items={station.stack} />
      </section>
    </aside>
  );
}

function Header({
  station,
  evening,
  hidePhoto = false,
}: {
  station: StationData;
  evening: boolean;
  hidePhoto?: boolean;
}) {
  const showPhoto = Boolean(station.photo && !hidePhoto);
  return (
    <div className="tablet-header">
      <div className={showPhoto ? 'tablet-header__id' : undefined}>
        {showPhoto && station.photo && (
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
      {!hidePhoto && <span className="tablet-status">{station.status}</span>}
    </div>
  );
}

function Overview({
  station,
  project,
  compact = false,
  selectedPreview,
  onPickPreview,
}: {
  station: StationData;
  project?: ProjectDetails;
  compact?: boolean;
  selectedPreview?: GalleryItem | null;
  onPickPreview?: (item: GalleryItem) => void;
}) {
  const previewCards = useMemo(() => {
    if (!project?.gallery?.items.length) return [];
    // Show up to 3 visual frames (prioritizing postered video + screenshots)
    return project.gallery.items
      .filter((item) => item.kind === 'image' || Boolean(item.poster))
      .slice(0, 3);
  }, [project]);

  return (
    <>
      <p className="drawer__desc">{station.description}</p>

      {project && previewCards.length > 0 && (
        <div className="overview-gallery" aria-label={`${station.title} visual snapshots`}>
          {previewCards.map((item, idx) => {
            const thumbSrc = item.kind === 'video' ? item.poster : item.src;
            const isSelected =
              selectedPreview
                ? selectedPreview.src === item.src && selectedPreview.label === item.label
                : idx === 0;
            return (
              <button
                key={`${item.device}-${item.label}-${idx}`}
                type="button"
                className={`overview-shot ${isSelected ? 'is-active' : ''}`}
                onClick={() => onPickPreview?.(item)}
              >
                {thumbSrc && (
                  <img
                    src={thumbSrc}
                    alt={item.alt ?? item.caption}
                    className="overview-shot__img"
                    loading="lazy"
                  />
                )}
                <span className="overview-shot__label">
                  {item.kind === 'video' ? '▶ ' : ''}
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {!compact && (
        <dl className="drawer__stats">
          {station.stats.map((stat) => (
            <div key={stat.label} className="drawer__stat">
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      )}

      {project ? (
        <ul className="overview-pills" aria-label="Key capabilities">
          {station.highlights.map((item) => (
            <li key={item} className="overview-pill">
              <span className="overview-pill__dot" aria-hidden="true" />
              {item}
            </li>
          ))}
        </ul>
      ) : (
        <section className="drawer__section">
          <h3>Highlights</h3>
          <ul className="drawer__list">
            {station.highlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
      )}

      {station.timeline && station.timeline.length > 0 && (
        <section className="drawer__section">
          <h3>My AI timeline</h3>
          {station.timelineIntro && <p className="ai-timeline__intro">{station.timelineIntro}</p>}
          <ol className="ai-timeline">
            {station.timeline.map((entry, idx) => (
              <li
                key={entry.date}
                className={`ai-timeline__item ${idx === station.timeline!.length - 1 ? 'ai-timeline__item--current' : ''}`}
              >
                <span className="ai-timeline__date">{entry.date}</span>
                <span className="ai-timeline__rail" aria-hidden="true">
                  <span className="ai-timeline__dot" />
                </span>
                <span className="ai-timeline__text">{entry.text}</span>
              </li>
            ))}
          </ol>
        </section>
      )}

      {!project && !compact && (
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
