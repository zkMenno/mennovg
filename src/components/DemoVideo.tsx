import { useEffect, useRef, useState } from 'react';

export interface DemoVideoProps {
  src: string;
  poster: string;
  width: number;
  height: number;
  ariaLabel: string;
  /** Portrait phone frame vs widescreen desktop frame. */
  variant?: 'phone' | 'desktop';
}

interface NetworkInformation {
  saveData?: boolean;
  effectiveType?: string;
}

function shouldSkipAutoplay(): boolean {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return true;
  const conn = (navigator as Navigator & { connection?: NetworkInformation }).connection;
  if (conn?.saveData) return true;
  if (conn?.effectiveType === '2g' || conn?.effectiveType === '3g' || conn?.effectiveType === 'slow-2g') {
    return true;
  }
  return false;
}

/**
 * Self-hosted looping project demo clip.
 * - Starts nothing until `window` load.
 * - Preloads when within 600 px of the viewport; plays at >= 35% visible, pauses when out of view.
 * - Respects prefers-reduced-motion, Save-Data, and 2g/3g connections (poster + controls, no autoplay).
 * - Falls back to showing controls if play() rejects.
 */
export function DemoVideo({ src, poster, width, height, ariaLabel, variant = 'desktop' }: DemoVideoProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [preload, setPreload] = useState<'none' | 'auto'>('none');
  const [showControls, setShowControls] = useState<boolean>(() => shouldSkipAutoplay());

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const skipAutoplay = shouldSkipAutoplay();
    if (skipAutoplay) {
      setShowControls(true);
      return;
    }

    let preloadObserver: IntersectionObserver | null = null;
    let playObserver: IntersectionObserver | null = null;
    let cancelled = false;

    const attachObservers = () => {
      if (cancelled || !videoRef.current) return;

      preloadObserver = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setPreload('auto');
            preloadObserver?.disconnect();
          }
        },
        { rootMargin: '600px 0px' },
      );
      preloadObserver.observe(video);

      playObserver = new IntersectionObserver(
        (entries) => {
          const entry = entries[0];
          if (!entry) return;
          if (entry.isIntersecting && entry.intersectionRatio >= 0.35) {
            setPreload('auto');
            const promise = video.play();
            if (promise && typeof promise.catch === 'function') {
              promise.catch(() => {
                if (!cancelled) setShowControls(true);
              });
            }
          } else {
            video.pause();
          }
        },
        { threshold: [0, 0.35] },
      );
      playObserver.observe(video);
    };

    if (document.readyState === 'complete') {
      attachObservers();
    } else {
      window.addEventListener('load', attachObservers, { once: true });
    }

    return () => {
      cancelled = true;
      window.removeEventListener('load', attachObservers);
      preloadObserver?.disconnect();
      playObserver?.disconnect();
      video.pause();
    };
  }, [src]);

  return (
    <div className={`tablet-video-wrap tablet-video-wrap--${variant}`}>
      <video
        ref={videoRef}
        className={`tablet-video tablet-video--${variant}`}
        src={src}
        poster={poster}
        width={width}
        height={height}
        aria-label={ariaLabel}
        muted
        loop
        playsInline
        preload={preload}
        controls={showControls}
      />
    </div>
  );
}
