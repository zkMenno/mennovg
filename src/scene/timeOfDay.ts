/**
 * Simulated time of day, shared by lighting, sky, clouds and characters.
 * `hours` is 0–24 and advances inside the render loop (see TimeDriver).
 */
export type LightingMode = 'cycle' | 'auto' | 'day' | 'evening';

/**
 * One full 24 h day in this many seconds. Visits to a personal site are short
 * (often 1–2 minutes), so 90 s lets most visitors catch a sunset.
 */
export const CYCLE_SECONDS = 90;

export const timeState = {
  hours: localHours(),
  mode: 'cycle' as LightingMode,
};

export function localHours(): number {
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60;
}

/** Fixed hours used by the static modes. */
export const FIXED_HOURS: Record<'day' | 'evening', number> = { day: 15, evening: 21.5 };

/** Sun height: +1 at noon, 0 at 06:00/18:00, −1 at midnight. */
export function sunElevation(hours: number): number {
  return Math.sin(((hours - 6) / 12) * Math.PI);
}

/**
 * 0 = full day, ~0.5 = golden hour (sunrise/sunset), 1 = night.
 * Golden hour sits just around the horizon crossing.
 */
export function nightFactor(hours: number): number {
  const e = sunElevation(hours);
  return Math.min(1, Math.max(0, (0.32 - e) / 0.58));
}

export function isNight(hours: number): boolean {
  return nightFactor(hours) > 0.62;
}

/** True from early golden hour through night; used to mount evening point lights at intensity 0 before they fade up. */
export function isDuskOrNight(hours: number): boolean {
  return nightFactor(hours) > 0.22;
}

/**
 * Smooth staggered 0–1 fade-in for a light as dusk settles.
 * `start` and `end` are nightFactor thresholds (0 = full day, 0.5 = sunset, 1 = night).
 */
export function duskFade(hours: number, start: number, end: number): number {
  const t = nightFactor(hours);
  if (t <= start) return 0;
  if (t >= end) return 1;
  const x = (t - start) / (end - start);
  return x * x * (3 - 2 * x);
}

export function formatHours(hours: number): string {
  const h = Math.floor(hours) % 24;
  const m = Math.floor((hours % 1) * 60);
  return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
}

/** Shortest signed distance from a to b on a 24 h clock. */
export function hourDelta(a: number, b: number): number {
  let d = (b - a) % 24;
  if (d > 12) d -= 24;
  if (d < -12) d += 24;
  return d;
}
