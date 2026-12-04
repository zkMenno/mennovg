// Three-free quality helpers so the app shell can import them without pulling in three.js (T-036).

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

/** Phone-sized touch screen: render at 1x, the fill-rate saving matters more than the extra crispness. */
export function isPhone(): boolean {
  if (typeof window === 'undefined') return false;
  const coarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
  return coarse && Math.min(window.innerWidth, window.innerHeight) < 768;
}

/** Device pixel ratio per tier, never above 1.5 and 1 on phones (T-036). */
export function tierDpr(tier: QualityTier): number {
  const native = typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1;
  if (isPhone()) return 1;
  if (tier === 'high') return Math.min(native, 1.5);
  if (tier === 'medium') return Math.min(native, 1.15);
  return 1;
}
