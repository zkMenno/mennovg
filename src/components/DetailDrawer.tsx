import { ReactNode, useEffect, useState } from 'react';
import { StationData, StationId } from '../data/stations';
import { useContent } from '../data/contentStore';
import { InlineEditable } from '../admin/InlineEditable';
import { SlideDeck } from './SlideDeck';
import { DECKS } from '../data/decks';
import { PaperIcon, PaperIconName } from './PaperIcon';

const CONTACT_EMAIL = '4440002+zkMenno@users.noreply.github.com';

interface DetailDrawerProps {
  stationId: StationId | null;
  evening: boolean;
  onClose: () => void;
}

/**
 * Tactile wooden field-tablet popup (centered modal, click-outside / Esc to close).
 * Project stations lead with their interactive slide deck: the tabs are the four slides
 * (Overview, Build process, Design, Tech stack), designed in each project's Figma file.
 * About Me uses a focused single-column card with a profile sidebar.
 */
export function DetailDrawer({ stationId, evening, onClose }: DetailDrawerProps) {
  const { stations, updateStation } = useContent();
  const station = stationId ? stations[stationId] : null;
  const deck = stationId ? DECKS[stationId] : undefined;
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    setSlide(0);
  }, [stationId]);

  return (
    <div
      className={`tablet-backdrop ${station ? 'tablet-backdrop--open' : ''}`}
      aria-hidden={!station}
      onClick={onClose}
    >
      <aside
        className={`tablet-modal tablet-modal--wide ${station ? 'tablet-modal--open' : ''}`}
        role="dialog"
        aria-modal="true"
        aria-label={station ? `${station.title} details` : 'Station details'}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="tablet-bezel__bar">
          <span className="tablet-bezel__cam" aria-hidden="true" />
          <span className="tablet-bezel__label">
            {station ? (
              <InlineEditable
                value={station.tag}
                label="Edit station tag"
                onSave={(v) => updateStation(station.id, { tag: v })}
              >
                {station.tag}
              </InlineEditable>
            ) : (
              ''
            )}
          </span>
          <button type="button" className="drawer__close" onClick={onClose} aria-label="Close tablet">
            ✕
          </button>
        </div>

        {station && (
          <div className="tablet-screen">
            {deck ? (
              <div className="tablet-body tablet-body--deck">
                <div className="tablet-scroll">
                  <div className="tablet-tabs" role="tablist" aria-label={`${station.title} slides`}>
                    {deck.slides.map((s, i) => (
                      <button
                        key={s.id}
                        type="button"
                        role="tab"
                        id={`tab-${s.id}`}
                        aria-selected={slide === i}
                        aria-controls="panel-deck"
                        className={`tablet-tab ${slide === i ? 'is-active' : ''}`}
                        onClick={() => setSlide(i)}
                      >
                        {s.title}
                      </button>
                    ))}
                    <ProjectLinks station={station} />
                  </div>
                  <div
                    className="tablet-panel"
                    role="tabpanel"
                    id="panel-deck"
                    aria-labelledby={`tab-${deck.slides[slide]?.id}`}
                  >
                    <SlideDeck key={station.id} deck={deck} evening={evening} index={slide} onIndexChange={setSlide} />
                  </div>
                </div>
              </div>
            ) : (
              <div className="tablet-body tablet-body--split">
                <div className="tablet-scroll">
                  <Header station={station} evening={evening} hidePhoto />
                  <div className="tablet-panel">
                    <Overview station={station} />
                  </div>
                </div>
                <AboutSidebar station={station} />
              </div>
            )}
          </div>
        )}
      </aside>
    </div>
  );
}

const STAT_ICONS: PaperIconName[] = ['book', 'laptop', 'server'];
const SOCIAL_ICONS: Record<string, PaperIconName> = { LinkedIn: 'linkedin', GitHub: 'github', Substack: 'substack' };

/** About Me side panel: photo, contact, resume, quick facts, socials and stack. */
function AboutSidebar({ station }: { station: StationData }) {
  const { updateStation } = useContent();
  const resume = station.links.find((l) => l.label === 'Resume');
  const socials = station.links.filter((l) => l.label !== 'Resume');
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
          <span className="tablet-status">
            <InlineEditable
              value={station.status}
              label="Edit status"
              onSave={(v) => updateStation(station.id, { status: v })}
            >
              {station.status}
            </InlineEditable>
          </span>
        </div>
      )}

      <div className="about-actions">
        <a className="about-cta" href={`mailto:${CONTACT_EMAIL}`}>
          <PaperIcon name="mail" size={34} />
          <span>
            <span className="about-cta__label">Get in touch</span>
            <span className="about-cta__detail">{CONTACT_EMAIL}</span>
          </span>
        </a>
        {resume && (
          <a className="about-cta about-cta--resume" href={resume.href} target="_blank" rel="noreferrer noopener">
            <PaperIcon name="resume" size={34} />
            <span>
              <span className="about-cta__label">Resume ↗</span>
              <span className="about-cta__detail">Two pages, Google Doc</span>
            </span>
          </a>
        )}
      </div>

      <dl className="drawer__stats drawer__stats--sidebar">
        {station.stats.map((stat, i) => (
          <div key={stat.label} className="drawer__stat drawer__stat--icon">
            <PaperIcon name={STAT_ICONS[i % STAT_ICONS.length]} size={30} />
            <div>
              <dt>{stat.label}</dt>
              <dd>{stat.value}</dd>
            </div>
          </div>
        ))}
      </dl>

      {socials.length > 0 && (
        <section className="drawer__section">
          <SectionTitle icon="chat">Socials</SectionTitle>
          <ul className="about-socials">
            {socials.map((link) => (
              <li key={link.label}>
                <a href={link.href} target="_blank" rel="noreferrer noopener" className="about-social">
                  <PaperIcon name={SOCIAL_ICONS[link.label] ?? 'globe'} size={30} />
                  <span>{link.label}</span>
                  <span className="about-social__arrow" aria-hidden="true">↗</span>
                </a>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="drawer__section">
        <SectionTitle icon="toolbox">Focus &amp; Stack</SectionTitle>
        <Chips
          items={station.stack}
          onEditItem={(idx, nextVal) => {
            const copy = [...station.stack];
            copy[idx] = nextVal;
            return updateStation(station.id, { stack: copy });
          }}
        />
      </section>
    </aside>
  );
}

function SectionTitle({ icon, children }: { icon: PaperIconName; children: ReactNode }) {
  return (
    <h3 className="section-title">
      <PaperIcon name={icon} size={30} />
      <span>{children}</span>
    </h3>
  );
}

/** The live app and the code, right next to the slide tabs where nobody can miss them. */
function ProjectLinks({ station }: { station: StationData }) {
  if (station.links.length === 0) return null;
  return (
    <div className="tablet-tabs__links">
      {station.links.map((link) => (
        <a
          key={link.label}
          href={link.href}
          target="_blank"
          rel="noreferrer noopener"
          className={`project-link ${link.primary && !link.href.includes('github.com') ? 'project-link--live' : ''}`}
        >
          <PaperIcon name={link.href.includes('github.com') ? 'code' : 'globe'} size={link.primary ? 30 : 24} />
          <span>{link.label}</span>
          <span aria-hidden="true">↗</span>
        </a>
      ))}
    </div>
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
  const { updateStation } = useContent();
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
            <h2 className="drawer__title">
              <InlineEditable
                value={station.title}
                label="Edit title"
                onSave={(v) => updateStation(station.id, { title: v })}
              >
                {station.title}
              </InlineEditable>
            </h2>
          )}
          <p className="drawer__subtitle">
            <InlineEditable
              value={station.subtitle}
              label="Edit subtitle"
              onSave={(v) => updateStation(station.id, { subtitle: v })}
            >
              {station.subtitle}
            </InlineEditable>
          </p>
        </div>
      </div>
      {!hidePhoto && <span className="tablet-status">{station.status}</span>}
    </div>
  );
}

/** About Me body: description, highlights and the AI timeline. */
function Overview({ station }: { station: StationData }) {
  const { updateStation } = useContent();
  return (
    <>
      <p className="drawer__desc">
        <InlineEditable
          value={station.description}
          multiline
          label="Edit bio"
          onSave={(v) => updateStation(station.id, { description: v })}
        >
          {station.description}
        </InlineEditable>
      </p>

      <section className="drawer__section">
        <SectionTitle icon="spark">Highlights</SectionTitle>
        <ul className="drawer__list">
          {station.highlights.map((item, idx) => (
            <li key={`${idx}-${item.slice(0, 16)}`}>
              <InlineEditable
                value={item}
                multiline
                label={`Edit highlight ${idx + 1}`}
                onSave={(v) => {
                  const copy = [...station.highlights];
                  copy[idx] = v;
                  return updateStation(station.id, { highlights: copy });
                }}
              >
                {item}
              </InlineEditable>
            </li>
          ))}
        </ul>
      </section>

      {station.timeline && station.timeline.length > 0 && (
        <section className="drawer__section">
          <SectionTitle icon="path">My AI timeline</SectionTitle>
          {station.timelineIntro && (
            <p className="ai-timeline__intro">
              <InlineEditable
                value={station.timelineIntro}
                multiline
                label="Edit timeline intro"
                onSave={(v) => updateStation(station.id, { timelineIntro: v })}
              >
                {station.timelineIntro}
              </InlineEditable>
            </p>
          )}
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
                <span className="ai-timeline__text">
                  <InlineEditable
                    value={entry.text}
                    multiline
                    label={`Edit timeline ${entry.date}`}
                    onSave={(v) => {
                      const copy = station.timeline!.map((t, i) => (i === idx ? { ...t, text: v } : t));
                      return updateStation(station.id, { timeline: copy });
                    }}
                  >
                    {entry.text}
                  </InlineEditable>
                </span>
              </li>
            ))}
          </ol>
        </section>
      )}
    </>
  );
}

function Chips({
  items,
  onEditItem,
}: {
  items: string[];
  onEditItem?: (idx: number, nextVal: string) => void | Promise<void>;
}) {
  return (
    <div className="drawer__tags">
      {items.map((tech, idx) => (
        <span key={`${idx}-${tech.slice(0, 12)}`} className="drawer__chip">
          {onEditItem ? (
            <InlineEditable value={tech} label={`Edit chip ${idx + 1}`} onSave={(v) => onEditItem(idx, v)}>
              {tech}
            </InlineEditable>
          ) : (
            tech
          )}
        </span>
      ))}
    </div>
  );
}
