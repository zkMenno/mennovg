import { KeyboardEvent, useRef, useState } from 'react';
import { FocusCardId, StationData, StationId } from '../data/stations';
import { CONTACT_LINKS } from '../data/contact';
import { useContent } from '../data/contentStore';
import { InlineEditable } from '../admin/InlineEditable';
import { Icon, IconName } from './Icon';
import githubSvg from '../assets/icons/about/github.svg?raw';
import linkedinSvg from '../assets/icons/about/linkedin.svg?raw';
import substackSvg from '../assets/icons/about/substack.svg?raw';
import productBuildingIcon from '../assets/icons/about/product-building.svg';
import aiQaIcon from '../assets/icons/about/ai-qa.svg';
import aiWorkflowIcon from '../assets/icons/about/ai-workflow.svg';
import { BrandLockup } from './BrandMark';
import './about.css';

const EMAIL_HREF = CONTACT_LINKS.find((l) => l.icon === 'email')?.href ?? 'mailto:4440002+zkMenno@users.noreply.github.com';

type TabId = 'focus' | 'past';

/* The AI timeline lives under Current focus (Menno, 4 Dec 2026): scrolling beats a third tab. */
const TABS: { id: TabId; label: string; icon: IconName }[] = [
  { id: 'focus', label: 'Current focus', icon: 'ai-agent' },
  { id: 'past', label: 'Past experience', icon: 'time' },
];

const SOCIALS: { label: string; brand: 'linkedin' | 'github' | 'substack'; svg: string }[] = [
  { label: 'LinkedIn', brand: 'linkedin', svg: linkedinSvg },
  { label: 'GitHub', brand: 'github', svg: githubSvg },
  { label: 'Substack', brand: 'substack', svg: substackSvg },
];

const FOCUS_ICONS: Record<FocusCardId, string> = {
  'product-building': productBuildingIcon,
  'ai-qa': aiQaIcon,
  'ai-workflow': aiWorkflowIcon,
};

/**
 * About Me tablet (T-030): tabs on the left (Current focus, with the AI timeline below it / Past experience)
 * and a slim sidebar that stays put across tabs (photo, badge, Get in touch, Resume, 3 socials).
 * Below a 560 px container width the sidebar stacks on top and the tabs become chips.
 */
export function AboutMe({
  station,
  onNavigateStation,
}: {
  station: StationData;
  onNavigateStation?: (station: StationId, slideId?: string) => void;
}) {
  const { updateStation } = useContent();
  const [tab, setTab] = useState<TabId>('focus');
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const resume = station.links.find((l) => l.label === 'Resume');
  const socials = SOCIALS.map((s) => ({ ...s, link: station.links.find((l) => l.label === s.label) })).filter(
    (s) => s.link,
  );

  const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
    const i = TABS.findIndex((t) => t.id === tab);
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % TABS.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + TABS.length) % TABS.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = TABS.length - 1;
    if (next < 0) return;
    e.preventDefault();
    setTab(TABS[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="tablet-body about">
      <div className="about__grid">
        <header className="about__head">
          <h2 className="about__name">
            <InlineEditable value={station.title} label="Edit name" onSave={(v) => updateStation(station.id, { title: v })}>
              {station.title}
            </InlineEditable>
          </h2>
          <p className="about__subtitle">
            <InlineEditable
              value={station.subtitle}
              label="Edit subtitle"
              onSave={(v) => updateStation(station.id, { subtitle: v })}
            >
              {station.subtitle}
            </InlineEditable>
          </p>
        </header>

        <aside className="about__side" aria-label="Contact Menno">
          <div className="about__id">
            {station.photo && (
              <img src={station.photo.src} alt={station.photo.alt} className="about__photo" width={112} height={112} />
            )}
            <div className="about__actions">
              <span className="about__badge">
                <InlineEditable
                  value={station.status}
                  label="Edit status"
                  onSave={(v) => updateStation(station.id, { status: v })}
                >
                  {station.status}
                </InlineEditable>
              </span>
              <a className="cta-touch about__cta" href={EMAIL_HREF}>
                <Icon name="mail" size={22} className="cta-touch__icon" />
                <span className="cta-touch__label">Get in touch</span>
                <Icon name="arrow-right" size={18} className="cta-touch__arrow" />
              </a>
              {resume && (
                <a className="about__btn about__btn--resume" href={resume.href} target="_blank" rel="noreferrer noopener">
                  <Icon name="cv" size={24} />
                  <span className="about__btn-label">Resume</span>
                  <span className="sr-only"> (opens in new tab)</span>
                  <Icon name="external" size={20} className="about__btn-trail about__btn-trail--external" />
                </a>
              )}
            </div>
          </div>
          {socials.length > 0 && (
            <ul className="about__socials">
              {socials.map((s) => (
                <li key={s.label}>
                  <a
                    className={`about__social about__social--${s.brand}`}
                    href={s.link!.href}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    <span className="about__social-icon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: s.svg }} />
                    <span>{s.label}</span>
                    <span className="sr-only"> (opens in new tab)</span>
                  </a>
                </li>
              ))}
            </ul>
          )}
          <a className="about__brand" href="https://menno.vg" aria-label="menno.vg">
            <BrandLockup size={30} />
          </a>
        </aside>

        <div className="about__tabs" role="tablist" aria-label="About Menno" onKeyDown={onTabKey}>
          {TABS.map((t, i) => (
            <button
              key={t.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              role="tab"
              id={`about-tab-${t.id}`}
              aria-selected={tab === t.id}
              aria-controls={`about-panel-${t.id}`}
              tabIndex={tab === t.id ? 0 : -1}
              className={`tablet-tab about__tab ${tab === t.id ? 'is-active' : ''}`}
              onClick={() => setTab(t.id)}
            >
              <Icon name={t.icon} size={20} />
              <span>{t.label}</span>
            </button>
          ))}
        </div>

        <div
          className="about__panel"
          role="tabpanel"
          id={`about-panel-${tab}`}
          aria-labelledby={`about-tab-${tab}`}
          tabIndex={0}
        >
          {tab === 'focus' && <FocusTab station={station} onNavigateStation={onNavigateStation} />}
          {tab === 'past' && <PastTab station={station} />}
        </div>
      </div>
    </div>
  );
}

function FocusTab({
  station,
  onNavigateStation,
}: {
  station: StationData;
  onNavigateStation?: (station: StationId, slideId?: string) => void;
}) {
  const { updateStation } = useContent();
  const paragraphs = station.description.split(/\n\n+/);
  const leadParagraph = paragraphs[0] ?? '';
  const restParagraphs = paragraphs.slice(1).join('\n\n');

  return (
    <>
      <div className="about__intro">
        <InlineEditable
          value={station.description}
          multiline
          label="Edit intro"
          onSave={(v) => updateStation(station.id, { description: v })}
        >
          <RichText text={leadParagraph} />
        </InlineEditable>
      </div>
      <ul className="about__cards">
        {(station.focusCards ?? []).map((card) => {
          const iconSrc = card.id ? FOCUS_ICONS[card.id] : undefined;
          return (
            <li key={card.title} className="about__card">
              <div className="about__card-head">
                {iconSrc && (
                  <img
                    src={iconSrc}
                    alt=""
                    aria-hidden="true"
                    className="about__card-icon"
                    width={36}
                    height={36}
                  />
                )}
                <h3 className="about__card-title">{card.title}</h3>
              </div>
              <div className="about__card-line">
                <RichText text={card.line} />
              </div>
              <p className="about__card-proof">
                {card.proofParts
                  ? card.proofParts.map((part, idx) =>
                      typeof part === 'string' ? (
                        <span key={idx} className="about__proof-text">
                          {part}
                        </span>
                      ) : 'station' in part ? (
                        <button
                          key={part.station + (part.slideId ?? '') + part.label}
                          type="button"
                          className="about__proof-link about__proof-link--action"
                          onClick={() => onNavigateStation?.(part.station, part.slideId)}
                        >
                          <span>{part.label}</span>
                          <Icon name="arrow-right" size={15} className="about__proof-icon about__proof-icon--right" />
                        </button>
                      ) : (
                        <a
                          key={part.href + part.label}
                          className="about__proof-link"
                          href={part.href}
                          target="_blank"
                          rel="noreferrer noopener"
                        >
                          <span>{part.label}</span>
                          <span className="sr-only"> (opens in new tab)</span>
                          <Icon name="external" size={15} className="about__proof-icon" />
                        </a>
                      ),
                    )
                  : card.proof}
              </p>
            </li>
          );
        })}
      </ul>
      {restParagraphs && (
        <div className="about__intro">
          <RichText text={restParagraphs} />
        </div>
      )}
      {(station.timeline ?? []).length > 0 && (
        <section className="about__section" id="ai-timeline" aria-labelledby="about-ai-timeline">
          <h3 className="about__section-title" id="about-ai-timeline">
            AI timeline
          </h3>
          <TimelineSection station={station} />
        </section>
      )}
    </>
  );
}

/** Tiny formatter for the intro: blank line = new paragraph, **text** = bold. No HTML injection. */
function RichText({ text }: { text: string }) {
  return (
    <>
      {text.split(/\n\s*\n/).map((para, i) => (
        <p key={i}>
          {para.split(/\*\*(.+?)\*\*/g).map((part, j) => (j % 2 === 1 ? <strong key={j}>{part}</strong> : part))}
        </p>
      ))}
    </>
  );
}

function PastTab({ station }: { station: StationData }) {
  return (
    <ol className="about__jobs">
      {(station.experience ?? []).map((job) => (
        <li key={`${job.role}-${job.years}`} className="about__job">
          <div className="about__job-head">
            <h3 className="about__job-role">{job.role}</h3>
            <span className="about__job-years">{job.years}</span>
          </div>
          <p className="about__job-org">{job.org}</p>
          <p className="about__job-line">{job.line}</p>
        </li>
      ))}
    </ol>
  );
}

function TimelineSection({ station }: { station: StationData }) {
  const { updateStation } = useContent();
  const timeline = station.timeline ?? [];
  return (
    <>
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
        {timeline.map((entry, idx) => (
          <li
            key={entry.date}
            className={`ai-timeline__item ${idx === timeline.length - 1 ? 'ai-timeline__item--current' : ''}`}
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
                  const copy = timeline.map((t, i) => (i === idx ? { ...t, text: v } : t));
                  return updateStation(station.id, { timeline: copy });
                }}
              >
                {entry.text}
              </InlineEditable>
            </span>
          </li>
        ))}
      </ol>
    </>
  );
}
