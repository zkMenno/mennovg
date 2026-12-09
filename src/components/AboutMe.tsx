import { KeyboardEvent, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { FocusCardId, StationData, StationId } from '../data/stations';
import { CONTACT_LINKS } from '../data/contact';
import { useContent } from '../data/contentStore';
import { InlineEditable } from '../admin/InlineEditable';
import { Icon, IconName } from './Icon';
import githubSvg from '../assets/icons/about/github.svg?raw';
import linkedinSvg from '../assets/icons/about/linkedin.svg?raw';
import xSvg from '../assets/icons/about/x.svg?raw';
import productBuildingIcon from '../assets/icons/about/product-building.svg';
import aiQaIcon from '../assets/icons/about/ai-qa.svg';
import aiWorkflowIcon from '../assets/icons/about/ai-workflow.svg';
import evMark from '../assets/logos/ev-shortlist-mark.svg';
import glMapShot from '../assets/screenshots/gardenlayer-map.webp';
import dtSheetShot from '../assets/screenshots/dungeontracker-sheet.webp';
import { BrandLockup, BrandMark } from './BrandMark';
import './about.css';

const EMAIL_HREF = CONTACT_LINKS.find((l) => l.icon === 'email')?.href ?? 'mailto:hi@menno.vg';

const HERO_HEADLINE = "Hey, I'm Menno. I design, build and test products with AI.";
const HERO_SUBHEAD =
  'I create agentic workflows, evaluate model output, test UX flows, and run thorough QA reviews.';

type SectionId = 'portfolio' | 'focus' | 'journey' | 'past';

const ALL_SECTIONS: { id: SectionId; label: string; icon: IconName }[] = [
  { id: 'portfolio', label: 'Portfolio', icon: 'work' },
  { id: 'focus', label: 'What I do', icon: 'ai-agent' },
  { id: 'journey', label: 'AI journey', icon: 'explore' },
  { id: 'past', label: 'Experience', icon: 'time' },
];

const SOCIALS: { label: string; brand: 'linkedin' | 'github' | 'x'; svg: string }[] = [
  { label: 'LinkedIn', brand: 'linkedin', svg: linkedinSvg },
  { label: 'GitHub', brand: 'github', svg: githubSvg },
  { label: 'X', brand: 'x', svg: xSvg },
];

const FOCUS_ICONS: Record<FocusCardId, string> = {
  'product-building': productBuildingIcon,
  'ai-qa': aiQaIcon,
  'ai-workflow': aiWorkflowIcon,
};

/**
 * About Me landing hero inside the tablet frame:
 * Sticky slim topbar + full-width Solarpunk studio folio hero (with live 3D Studio CTA),
 * Portfolio showcase (GardenLayer + Dungeon Tracker primary, menno.vg + EV Shortlist secondary),
 * What I do (focus cards + workflow story), My AI journey, Experience, and closing CTA.
 */
export function AboutMe({
  station,
  evening = false,
  onNavigateStation,
  onClose,
  studioReady = true,
  studioProgress = 100,
}: {
  station: StationData;
  evening?: boolean;
  onNavigateStation?: (station: StationId, slideId?: string) => void;
  onClose?: () => void;
  studioReady?: boolean;
  studioProgress?: number;
}) {
  const { stations, updateStation } = useContent();
  const hasTimeline = (station.timeline ?? []).length > 0;
  const hasExperience = (station.experience ?? []).length > 0;
  const sections = useMemo(
    () =>
      ALL_SECTIONS.filter(
        (s) => (s.id !== 'journey' || hasTimeline) && (s.id !== 'past' || hasExperience),
      ),
    [hasTimeline, hasExperience],
  );

  const [active, setActive] = useState<SectionId | null>(null);
  const scrollerRef = useRef<HTMLDivElement | null>(null);
  const topbarRef = useRef<HTMLElement | null>(null);
  const tabRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const sectionRefs = useRef<Partial<Record<SectionId, HTMLElement | null>>>({});
  const lockUntilRef = useRef(0);

  const resume = station.links.find((l) => l.label === 'Resume');
  const socials = SOCIALS.map((s) => ({ ...s, link: station.links.find((l) => l.label === s.label) })).filter(
    (s) => s.link,
  );

  const updateActiveFromScroll = useCallback(() => {
    if (performance.now() < lockUntilRef.current) return;
    const scroller = scrollerRef.current;
    if (!scroller || sections.length === 0) return;

    if (scroller.scrollTop < 48) {
      setActive(null);
      return;
    }

    if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 12) {
      setActive(sections[sections.length - 1].id);
      return;
    }

    const topbarBottom = topbarRef.current?.getBoundingClientRect().bottom ?? scroller.getBoundingClientRect().top;
    const threshold = topbarBottom + 56;

    let current: SectionId | null = null;
    for (const s of sections) {
      const el = sectionRefs.current[s.id];
      if (!el) continue;
      if (el.getBoundingClientRect().top <= threshold) {
        current = s.id;
      }
    }
    setActive(current);
  }, [sections]);

  useEffect(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = 0;
        updateActiveFromScroll();
      });
    };
    scroller.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    updateActiveFromScroll();
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      scroller.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [updateActiveFromScroll]);

  const jumpTo = useCallback((id: SectionId) => {
    setActive(id);
    const scroller = scrollerRef.current;
    const target = sectionRefs.current[id];
    if (!scroller || !target) return;

    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    const behavior: ScrollBehavior = reduced ? 'auto' : 'smooth';
    lockUntilRef.current = reduced ? 0 : performance.now() + 650;

    const anchorTop = (topbarRef.current?.getBoundingClientRect().bottom ?? scroller.getBoundingClientRect().top) + 18;
    const top = Math.max(0, scroller.scrollTop + (target.getBoundingClientRect().top - anchorTop));
    scroller.scrollTo({ top, behavior });
  }, []);

  const scrollToTop = useCallback(() => {
    const scroller = scrollerRef.current;
    if (!scroller) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    scroller.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }, []);

  const onNavKey = (e: KeyboardEvent<HTMLElement>) => {
    const i = active ? sections.findIndex((s) => s.id === active) : -1;
    let next = -1;
    if (e.key === 'ArrowRight') next = (i + 1) % sections.length;
    else if (e.key === 'ArrowLeft') next = i <= 0 ? sections.length - 1 : i - 1;
    else if (e.key === 'Home') next = 0;
    else if (e.key === 'End') next = sections.length - 1;
    if (next < 0) return;
    e.preventDefault();
    jumpTo(sections[next].id);
    tabRefs.current[next]?.focus();
  };

  const garden = stations.garden;
  const dnd = stations.dnd;
  const ev = stations.ev;

  return (
    <div className="tablet-body about">
      <header className="about__topbar" ref={topbarRef}>
        <div className="about__topbar-inner">
          <button type="button" className="about__brand" onClick={scrollToTop} aria-label="Scroll to top of menno.vg">
            <BrandLockup size={26} />
          </button>

          <nav className="about__nav" aria-label="About Menno sections" onKeyDown={onNavKey}>
            {sections.map((s, i) => (
              <button
                key={s.id}
                ref={(el) => {
                  tabRefs.current[i] = el;
                }}
                type="button"
                id={`about-nav-${s.id}`}
                aria-current={active === s.id ? 'true' : undefined}
                className={`about__nav-link ${active === s.id ? 'is-active' : ''}`}
                onClick={() => jumpTo(s.id)}
              >
                <span>{s.label}</span>
              </button>
            ))}
          </nav>

          <div className="about__topbar-actions">
            {resume && (
              <a className="about__top-link" href={resume.href} target="_blank" rel="noreferrer noopener">
                <span>Resume</span>
                <span className="sr-only"> (opens in new tab)</span>
                <Icon name="external" size={15} />
              </a>
            )}
            {onClose && (
              <StudioButton onClose={onClose} studioReady={studioReady} studioProgress={studioProgress} compact />
            )}
            <a className="cta-touch about__top-cta" href={EMAIL_HREF}>
              <Icon name="mail" size={17} className="cta-touch__icon" />
              <span className="cta-touch__label">Get in touch</span>
            </a>
          </div>
        </div>
      </header>

      <div className="about__scroller" ref={scrollerRef} tabIndex={0}>
        {/* === HERO === */}
        <section className="about__hero" aria-label="Introduction">
          <div className="about__container about__hero-grid">
            <div className="about__hero-copy">
              {station.status && (
                <div className="about__eyebrow">
                  <span className="about__eyebrow-dot" aria-hidden="true" />
                  <span>{station.status}</span>
                </div>
              )}

              <h2 className="about__headline">{HERO_HEADLINE}</h2>
              <p className="about__subhead">{HERO_SUBHEAD}</p>

              <div className="about__hero-actions">
                {onClose && (
                  <StudioButton onClose={onClose} studioReady={studioReady} studioProgress={studioProgress} />
                )}
                <a className="cta-touch about__hero-cta" href={EMAIL_HREF}>
                  <Icon name="mail" size={20} className="cta-touch__icon" />
                  <span className="cta-touch__label">Get in touch</span>
                  <Icon name="arrow-right" size={17} className="cta-touch__arrow" />
                </a>
              </div>

              <div className="about__links-row" aria-label="Links and profiles">
                {resume && (
                  <a className="about__chip about__chip--resume" href={resume.href} target="_blank" rel="noreferrer noopener">
                    <Icon name="cv" size={18} />
                    <span>Resume</span>
                    <span className="sr-only"> (opens in new tab)</span>
                    <Icon name="external" size={14} className="about__chip-ext" />
                  </a>
                )}
                {socials.map((s) => (
                  <a
                    key={s.label}
                    className={`about__chip about__social about__social--${s.brand}`}
                    href={s.link!.href}
                    target="_blank"
                    rel="noreferrer noopener"
                  >
                    <span className="about__social-icon" aria-hidden="true" dangerouslySetInnerHTML={{ __html: s.svg }} />
                    <span>{s.label}</span>
                    <span className="sr-only"> (opens in new tab)</span>
                  </a>
                ))}
              </div>
            </div>

            <div className="about__hero-visual">
              <figure className="about__portrait-card">
                {station.photo && (
                  <div className="about__portrait-frame">
                    <img
                      src={station.photo.src}
                      alt={station.photo.alt}
                      className="about__portrait-img"
                      width={320}
                      height={352}
                    />
                  </div>
                )}
                <figcaption className="about__portrait-cap">
                  <div className="about__portrait-meta">
                    <span className="about__portrait-name">
                      <InlineEditable
                        value={station.title}
                        label="Edit name"
                        onSave={(v) => updateStation(station.id, { title: v })}
                      >
                        {station.title}
                      </InlineEditable>
                    </span>
                    <span className="about__portrait-role">AI-Native Product Builder | QA &amp; UX Reviewer</span>
                  </div>
                </figcaption>
              </figure>
            </div>
          </div>
        </section>

        <div className="about__container about__body">
          {/* === PORTFOLIO === */}
          <section
            className="about__section about__section--first"
            id="about-portfolio"
            aria-labelledby="about-portfolio-heading"
            ref={(el) => {
              sectionRefs.current.portfolio = el;
            }}
          >
            <div className="about__section-head">
              <div>
                <span className="about__kicker">Selected work</span>
                <h3 className="about__section-title" id="about-portfolio-heading">
                  Portfolio
                </h3>
              </div>
              <p className="about__section-lead">
                Live products and experiments built with AI agent teams. Open any project for its full slide deck.
              </p>
            </div>

            <div className="about__portfolio-main">
              {[
                {
                  data: garden,
                  badge: 'Invite-only Alpha',
                  liveLabel: 'gardenlayer.com',
                },
                {
                  data: dnd,
                  badge: 'Public Beta',
                  liveLabel: 'dungeontracker.com',
                },
              ].map(({ data, badge, liveLabel }) => {
                const primaryHref = data.links.find((l) => l.primary)?.href;
                const logoSrc = data.logo ? (evening ? data.logo.dark : data.logo.light) : undefined;
                return (
                  <article key={data.id} className="about__work">
                    <div className="about__work-top">
                      {logoSrc ? (
                        <img src={logoSrc} alt={data.title} className="about__work-logo" height={30} />
                      ) : (
                        <h4 className="about__work-title">{data.title}</h4>
                      )}
                      <span className="about__work-badge">{badge}</span>
                    </div>
                    <p className="about__work-desc">{data.description}</p>
                    <div className="about__work-actions">
                      <button
                        type="button"
                        className="about__work-btn"
                        onClick={() => onNavigateStation?.(data.id)}
                      >
                        <span>Open slide deck</span>
                        <Icon name="arrow-right" size={16} className="about__work-arrow" />
                      </button>
                      {primaryHref && (
                        <a
                          className="about__work-ext"
                          href={primaryHref}
                          target="_blank"
                          rel="noreferrer noopener"
                        >
                          <span>{liveLabel}</span>
                          <span className="sr-only"> (opens in new tab)</span>
                          <Icon name="external" size={15} />
                        </a>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="about__portfolio-secondary">
              <article className="about__work about__work--secondary">
                <div className="about__work-top">
                  <div className="about__work-mark-title">
                    <BrandMark size={24} className="about__work-sprout" />
                    <h4 className="about__work-title">menno.vg</h4>
                  </div>
                  <span className="about__work-badge about__work-badge--subtle">This site</span>
                </div>
                <p className="about__work-desc">
                  My interactive 3D portfolio: a paper-craft vision of my ideal maker studio for building with AI agents
                  and nudging a Solarpunk future closer.
                </p>
                {onClose && (
                  <div className="about__work-actions">
                    <button
                      type="button"
                      className="about__work-btn about__work-btn--ghost"
                      onClick={onClose}
                      disabled={!studioReady}
                    >
                      <span>{studioReady ? 'Explore Studio in 3D' : `Loading 3D Studio (${Math.round(studioProgress)}%)`}</span>
                      {studioReady && <Icon name="arrow-right" size={16} className="about__work-arrow" />}
                    </button>
                  </div>
                )}
              </article>

              <article className="about__work about__work--secondary">
                <div className="about__work-top">
                  <div className="about__work-mark-title">
                    <img src={evMark} alt="" aria-hidden="true" className="about__work-ev-mark" width={24} height={24} />
                    <h4 className="about__work-title">{ev.title}</h4>
                  </div>
                  <span className="about__work-badge about__work-badge--subtle">Early prototype</span>
                </div>
                <p className="about__work-desc">{ev.description}</p>
                <div className="about__work-actions">
                  <button
                    type="button"
                    className="about__work-btn about__work-btn--ghost"
                    onClick={() => onNavigateStation?.('ev')}
                  >
                    <span>Open slide deck</span>
                    <Icon name="arrow-right" size={16} className="about__work-arrow" />
                  </button>
                </div>
              </article>
            </div>
          </section>

          {/* === WHAT I DO === */}
          <section
            className="about__section"
            id="about-focus"
            aria-labelledby="about-focus-heading"
            ref={(el) => {
              sectionRefs.current.focus = el;
            }}
          >
            <div className="about__section-head">
              <div>
                <span className="about__kicker">How I help</span>
                <h3 className="about__section-title" id="about-focus-heading">
                  What I do
                </h3>
              </div>
              <p className="about__section-lead">
                <InlineEditable
                  value={station.subtitle}
                  label="Edit subtitle"
                  onSave={(v) => updateStation(station.id, { subtitle: v })}
                >
                  {station.subtitle}
                </InlineEditable>
              </p>
            </div>
            <FocusSection station={station} onNavigateStation={onNavigateStation} />
          </section>

          {/* === AI JOURNEY === */}
          {hasTimeline && (
            <section
              className="about__section"
              id="about-journey"
              aria-labelledby="about-ai-journey"
              ref={(el) => {
                sectionRefs.current.journey = el;
              }}
            >
              <div className="about__section-head">
                <div>
                  <span className="about__kicker">Timeline</span>
                  <h3 className="about__section-title" id="about-ai-journey">
                    My AI journey
                  </h3>
                </div>
              </div>
              <TimelineSection station={station} />
            </section>
          )}

          {/* === EXPERIENCE === */}
          {hasExperience && (
            <section
              className="about__section"
              id="about-past"
              aria-labelledby="about-past-experience"
              ref={(el) => {
                sectionRefs.current.past = el;
              }}
            >
              <div className="about__section-head about__section-head--row">
                <div>
                  <span className="about__kicker">Background</span>
                  <h3 className="about__section-title" id="about-past-experience">
                    Experience
                  </h3>
                </div>
                {resume && (
                  <a className="about__proof-link about__resume-inline" href={resume.href} target="_blank" rel="noreferrer noopener">
                    <span>View full resume</span>
                    <span className="sr-only"> (opens in new tab)</span>
                    <Icon name="external" size={15} className="about__proof-icon" />
                  </a>
                )}
              </div>
              <PastSection station={station} />
            </section>
          )}

          {/* === CLOSING FOOTER CTA === */}
          <footer className="about__footer">
            <div className="about__footer-copy">
              <h3 className="about__footer-title">Want to build something together or look around the Studio?</h3>
              <p className="about__footer-line">
                Always up for a chat about agentic workflows, QA and UX design, or anything building toward a
                Solarpunk future.
              </p>
            </div>
            <div className="about__footer-actions">
              {onClose && (
                <StudioButton onClose={onClose} studioReady={studioReady} studioProgress={studioProgress} />
              )}
              <a className="cta-touch about__hero-cta" href={EMAIL_HREF}>
                <Icon name="mail" size={20} className="cta-touch__icon" />
                <span className="cta-touch__label">Get in touch</span>
                <Icon name="arrow-right" size={17} className="cta-touch__arrow" />
              </a>
            </div>
          </footer>
        </div>
      </div>
    </div>
  );
}

function StudioButton({
  onClose,
  studioReady,
  studioProgress,
  compact = false,
}: {
  onClose: () => void;
  studioReady: boolean;
  studioProgress: number;
  compact?: boolean;
}) {
  return (
    <button
      type="button"
      className={`about__btn about__btn--studio ${compact ? 'about__btn--studio-compact' : ''} ${studioReady ? '' : 'about__btn--studio-loading'}`}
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
      <Icon name="home" size={compact ? 17 : 20} className="about__btn-icon" />
      <span className="about__btn-label">
        {studioReady
          ? compact
            ? '3D Studio'
            : 'Explore my 3D Studio'
          : compact
            ? '3D Studio'
            : 'Loading 3D Studio...'}
      </span>
      {studioReady ? (
        <Icon name="arrow-right" size={compact ? 15 : 18} className="about__btn-trail" />
      ) : (
        <span className="about__btn-pct" aria-hidden="true">
          {Math.round(studioProgress)}%
        </span>
      )}
    </button>
  );
}

function FocusSection({
  station,
  onNavigateStation,
}: {
  station: StationData;
  onNavigateStation?: (station: StationId, slideId?: string) => void;
}) {
  return (
    <>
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
                <h4 className="about__card-title">{card.title}</h4>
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

      <h4 className="about__showcase-title" id="about-recent-builds">
        Recent builds
      </h4>
      <div className="about__showcase" aria-labelledby="about-recent-builds">
        <button
          type="button"
          className="about__device about__device--laptop"
          onClick={() => onNavigateStation?.('garden')}
          aria-label="Open GardenLayer slide deck"
        >
          <span className="about__laptop" aria-hidden="true">
            <span className="about__laptop-lid">
              <span className="about__laptop-cam" />
              <span className="about__laptop-screen">
                <span className="about__device-hover">Explore project</span>
                <img
                  src={glMapShot}
                  alt="GardenLayer permaculture map editor on desktop"
                  className="about__device-img"
                  width={1024}
                  height={639}
                  loading="lazy"
                />
              </span>
            </span>
            <span className="about__laptop-base">
              <span className="about__laptop-notch" />
            </span>
          </span>
          <span className="about__device-foot">
            <span className="about__device-cap">
              <span className="about__device-name">GardenLayer</span>
              <span className="about__device-sub">Plan your permaculture garden</span>
            </span>
            <span className="about__work-btn about__work-btn--ghost about__device-btn" aria-hidden="true">
              <span>Open slide deck</span>
              <Icon name="arrow-right" size={16} className="about__work-arrow" />
            </span>
          </span>
        </button>

        <button
          type="button"
          className="about__device about__device--phone"
          onClick={() => onNavigateStation?.('dnd')}
          aria-label="Open Dungeon Tracker slide deck"
        >
          <span className="about__phone-frame" aria-hidden="true">
            <span className="about__phone-notch" />
            <span className="about__phone-screen">
              <span className="about__device-hover">Explore project</span>
              <img
                src={dtSheetShot}
                alt="Dungeon Tracker character sheet rolling a natural 20 in 3D on mobile"
                className="about__device-img"
                width={473}
                height={1024}
                loading="lazy"
              />
            </span>
          </span>
          <span className="about__device-foot">
            <span className="about__device-cap">
              <span className="about__device-name">Dungeon Tracker</span>
              <span className="about__device-sub">D&amp;D Beyond companion app</span>
            </span>
            <span className="about__work-btn about__work-btn--ghost about__device-btn" aria-hidden="true">
              <span>Open slide deck</span>
              <Icon name="arrow-right" size={16} className="about__work-arrow" />
            </span>
          </span>
        </button>
      </div>
    </>
  );
}

/** Tiny formatter for paragraphs: blank line = new paragraph, **text** = bold. No HTML injection. */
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
            <h4 className="about__job-role">{job.role}</h4>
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
