import { KeyboardEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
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

type SectionId = 'focus' | 'journey' | 'past';

const ALL_SECTIONS: { id: SectionId; label: string; icon: IconName }[] = [
  { id: 'focus', label: 'Current focus', icon: 'ai-agent' },
  { id: 'journey', label: 'My AI journey', icon: 'explore' },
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
 * About Me tablet (T-030): single scrollable page (Current focus, My AI journey, Past experience)
 * with a top section nav that tracks scroll position and jumps to each section, plus a fixed
 * contact sidebar (photo, badge, Get in touch, Resume, 3 socials).
 * Below a 560 px container width the sidebar stacks on top and the section pills stick at the top.
 */
export function AboutMe({
  station,
  onNavigateStation,
  onClose,
  studioReady = true,
  studioProgress = 100,
}: {
  station: StationData;
  onNavigateStation?: (station: StationId, slideId?: string) => void;
  onClose?: () => void;
  studioReady?: boolean;
  studioProgress?: number;
}) {
  const { updateStation } = useContent();
  const hasTimeline = (station.timeline ?? []).length > 0;
  const hasExperience = (station.experience ?? []).length > 0;
  const sections = useMemo(
    () =>
      ALL_SECTIONS.filter(
        (s) => (s.id !== 'journey' || hasTimeline) && (s.id !== 'past' || hasExperience),
      ),
    [hasTimeline, hasExperience],
  );

  const [active, setActive] = useState<SectionId>('focus');
  const gridRef = useRef<HTMLDivElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const tabsRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const sectionRefs = useRef<Partial<Record<SectionId, HTMLElement | null>>>({});
  const lockUntilRef = useRef(0);

  const resume = station.links.find((l) => l.label === 'Resume');
  const socials = SOCIALS.map((s) => ({ ...s, link: station.links.find((l) => l.label === s.label) })).filter(
    (s) => s.link,
  );

  const getScroller = useCallback((): HTMLElement | null => {
    const panel = panelRef.current;
    if (panel && getComputedStyle(panel).overflowY !== 'visible' && panel.scrollHeight > panel.clientHeight + 2) {
      return panel;
    }
    return gridRef.current;
  }, []);

  const updateActiveFromScroll = useCallback(() => {
    if (performance.now() < lockUntilRef.current) return;
    const scroller = getScroller();
    if (!scroller || sections.length === 0) return;

    // If scrolled to the very bottom, highlight the last section.
    if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 8) {
      setActive(sections[sections.length - 1].id);
      return;
    }

    const isPanel = scroller === panelRef.current;
    const baseTop = isPanel
      ? scroller.getBoundingClientRect().top + 48
      : (tabsRef.current ? tabsRef.current.getBoundingClientRect().bottom : scroller.getBoundingClientRect().top) + 36;

    let current: SectionId = sections[0].id;
    for (const s of sections) {
      const el = sectionRefs.current[s.id];
      if (!el) continue;
      if (el.getBoundingClientRect().top <= baseTop) {
        current = s.id;
      }
    }
    setActive(current);
  }, [getScroller, sections]);

  useEffect(() => {
    const panel = panelRef.current;
    const grid = gridRef.current;
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        updateActiveFromScroll();
      });
    };
    panel?.addEventListener('scroll', onScroll, { passive: true });
    grid?.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateActiveFromScroll();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      panel?.removeEventListener('scroll', onScroll);
      grid?.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [updateActiveFromScroll]);

  useEffect(() => {
    const tabsEl = tabsRef.current;
    if (!tabsEl || tabsEl.scrollWidth <= tabsEl.clientWidth + 1) return;
    const idx = sections.findIndex((s) => s.id === active);
    tabRefs.current[idx]?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
  }, [active, sections]);

  const jumpTo = useCallback(
    (id: SectionId) => {
      setActive(id);
      const scroller = getScroller();
      const target = sectionRefs.current[id];
      if (!scroller || !target) return;

      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';
      lockUntilRef.current = reduced ? 0 : performance.now() + 650;

      const isPanel = scroller === panelRef.current;
      if (id === 'focus' && isPanel) {
        scroller.scrollTo({ top: 0, behavior });
        return;
      }

      const anchorTop = isPanel
        ? scroller.getBoundingClientRect().top + 14
        : (tabsRef.current ? tabsRef.current.getBoundingClientRect().bottom : scroller.getBoundingClientRect().top) + 12;
      const top = Math.max(0, scroller.scrollTop + (target.getBoundingClientRect().top - anchorTop));
      scroller.scrollTo({ top, behavior });
    },
    [getScroller],
  );

  const onNavKey = (e: KeyboardEvent<HTMLElement>) => {
    const i = sections.findIndex((s) => s.id === active);
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % sections.length;
    else if (e.key === 'ArrowLeft') next = (i - 1 + sections.length) % sections.length;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = sections.length - 1;
    if (next < 0) return;
    e.preventDefault();
    jumpTo(sections[next].id);
    tabRefs.current[next]?.focus();
  };

  return (
    <div className="tablet-body about">
      <div className="about__grid" ref={gridRef}>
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
          {onClose && (
            <button
              type="button"
              className={`about__btn about__btn--studio ${studioReady ? '' : 'about__btn--studio-loading'}`}
              onClick={onClose}
              disabled={!studioReady}
              aria-busy={!studioReady || undefined}
            >
              {!studioReady && (
                <span
                  className="about__btn-fill"
                  style={{ width: `${Math.max(10, Math.min(100, studioProgress))}%` }}
                  aria-hidden="true"
                />
              )}
              <Icon name="home" size={22} className="about__btn-icon" />
              <span className="about__btn-label">
                {studioReady ? 'Explore my studio in 3D' : 'Loading 3D studio…'}
              </span>
              {studioReady ? (
                <Icon name="arrow-right" size={18} className="about__btn-trail" />
              ) : (
                <span className="about__btn-pct" aria-hidden="true">
                  {Math.round(studioProgress)}%
                </span>
              )}
            </button>
          )}
          <a className="about__brand" href="https://menno.vg" aria-label="menno.vg">
            <BrandLockup size={30} />
          </a>
        </aside>

        <nav className="about__tabs" ref={tabsRef} aria-label="About Menno sections" onKeyDown={onNavKey}>
          {sections.map((s, i) => (
            <button
              key={s.id}
              ref={(el) => {
                tabRefs.current[i] = el;
              }}
              type="button"
              id={`about-nav-${s.id}`}
              aria-current={active === s.id ? 'true' : undefined}
              className={`about__tab ${active === s.id ? 'is-active' : ''}`}
              onClick={() => jumpTo(s.id)}
            >
              <Icon name={s.icon} size={20} />
              <span>{s.label}</span>
            </button>
          ))}
        </nav>

        <div className="about__panel" ref={panelRef} tabIndex={0}>
          <section
            className="about__section-focus"
            id="about-focus"
            aria-label="Current focus"
            ref={(el) => {
              sectionRefs.current.focus = el;
            }}
          >
            <FocusSection station={station} onNavigateStation={onNavigateStation} />
          </section>

          {hasTimeline && (
            <section
              className="about__section"
              id="about-journey"
              aria-labelledby="about-ai-journey"
              ref={(el) => {
                sectionRefs.current.journey = el;
              }}
            >
              <h3 className="about__section-title" id="about-ai-journey">
                My AI journey
              </h3>
              <TimelineSection station={station} />
            </section>
          )}

          {hasExperience && (
            <section
              className="about__section"
              id="about-past"
              aria-labelledby="about-past-experience"
              ref={(el) => {
                sectionRefs.current.past = el;
              }}
            >
              <h3 className="about__section-title" id="about-past-experience">
                Past experience
              </h3>
              <PastSection station={station} />
            </section>
          )}
        </div>
      </div>
    </div>
  );
}

function FocusSection({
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

function PastSection({ station }: { station: StationData }) {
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
