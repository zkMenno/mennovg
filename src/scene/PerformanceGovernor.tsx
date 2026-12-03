import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';

export type QualityTier = 'high' | 'medium' | 'low';

/** Smart initial quality tier based on device hints so low-power devices start smooth. */
export function detectInitialTier(): QualityTier {
  if (typeof window === 'undefined') return 'high';
  const isTouch = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  const cores = navigator.hardwareConcurrency ?? 8;
  const smallScreen = window.innerWidth < 768;
  if (smallScreen && cores <= 4) return 'low';
  if (isTouch || cores <= 4) return 'medium';
  return 'high';
}

export function tierDpr(tier: QualityTier): number {
  const native = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  if (tier === 'high') return Math.min(native, 1.5);
  if (tier === 'medium') return Math.min(native, 1.15);
  return 1;
}

interface PerformanceGovernorProps {
  tier: QualityTier;
  onTierChange: (next: QualityTier) => void;
}

/**
 * Monitors real frame times, throttles shadow-map re-renders to 20–30Hz (cutting
 * shadow GPU cost by 50–75% with zero visible difference), and automatically
 * steps down quality—including a smooth 30fps frame-pacing fallback on `low` tier
 * if a device struggles to hold 60fps.
 */
export function PerformanceGovernor({ tier, onTierChange }: PerformanceGovernorProps) {
  const { gl, setFrameloop, invalidate } = useThree();
  const frameCountRef = useRef(0);
  const avgDeltaRef = useRef(1 / 60);
  const lowStreakRef = useRef(0);
  const warmupRef = useRef(0);

  // Disable automatic per-frame shadow-map regeneration; we trigger it on a cadence below.
  useEffect(() => {
    gl.shadowMap.autoUpdate = false;
    gl.shadowMap.needsUpdate = true;
    return () => {
      gl.shadowMap.autoUpdate = true;
    };
  }, [gl]);

  // Smooth 30fps frame-pacing fallback on `low` tier so weak GPUs feel steady instead of jittery.
  useEffect(() => {
    if (tier !== 'low') {
      setFrameloop('always');
      return;
    }
    setFrameloop('demand');
    let raf = 0;
    let last = performance.now();
    const INTERVAL = 1000 / 30;
    const tick = (now: number) => {
      raf = window.requestAnimationFrame(tick);
      if (document.hidden) {
        last = now;
        return;
      }
      if (now - last >= INTERVAL - 1) {
        last = now;
        invalidate();
      }
    };
    raf = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(raf);
      setFrameloop('always');
    };
  }, [tier, setFrameloop, invalidate]);

  useFrame((_, delta) => {
    // Update shadow map at ~30Hz on high, ~20Hz on medium, ~15Hz on low (imperceptible for slow sun/walkers)
    frameCountRef.current += 1;
    const shadowStride = tier === 'high' ? 2 : tier === 'medium' ? 3 : 2;
    if (frameCountRef.current % shadowStride === 0) {
      gl.shadowMap.needsUpdate = true;
    }

    // Ignore tab-switch / shader-compile spikes > 150ms
    if (delta > 0.15 || delta <= 0) return;

    // Wait 2.5s after mount/tier change before evaluating downgrade
    warmupRef.current += delta;
    if (warmupRef.current < 2.5) return;

    avgDeltaRef.current = avgDeltaRef.current * 0.92 + delta * 0.08;
    const fps = 1 / avgDeltaRef.current;

    if (tier === 'high' && fps < 44) {
      lowStreakRef.current += delta;
      if (lowStreakRef.current > 1.6) {
        lowStreakRef.current = 0;
        warmupRef.current = 0;
        onTierChange('medium');
      }
    } else if (tier === 'medium' && fps < 36) {
      lowStreakRef.current += delta;
      if (lowStreakRef.current > 1.8) {
        lowStreakRef.current = 0;
        warmupRef.current = 0;
        onTierChange('low');
      }
    } else {
      lowStreakRef.current = Math.max(0, lowStreakRef.current - delta * 0.5);
    }
  });

  return null;
}
