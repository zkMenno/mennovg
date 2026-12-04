/**
 * Simulated time of day, shared by lighting, sky, clouds and characters.
 * `hours` is 0–24 and advances inside the render loop (see TimeDriver).
 */
export type LightingMode = 'cycle' | 'auto' | 'day' | 'evening';

/**
 * One full 24 h day in this many seconds: 1 real second = 12 simulated minutes
 * (5 s per hour, 120 s per full day). Day cycle loops forever (T-032 #80).
 */
export const CYCLE_SECONDS = 120;

/** Day cycle starts on a bright sunlit morning (08:30) so visitors see daytime, garden play, and sunset in order. */
export const START_HOUR = 8.5;

/** Fixed hours used by the static modes. */
export const FIXED_HOURS: Record<'day' | 'evening', number> = { day: 15, evening: 21.5 };

export function localHours(): number {
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60;
}

const THEME_KEY = 'mennovg:theme';
const MODES: LightingMode[] = ['cycle', 'day', 'evening', 'auto'];

/** The visitor's last manual theme pick, if any (T-032 #79). */
export function readStoredTheme(): LightingMode | null {
  try {
    const v = window.localStorage.getItem(THEME_KEY);
    return v && (MODES as string[]).includes(v) ? (v as LightingMode) : null;
  } catch {
    return null;
  }
}

export function writeStoredTheme(mode: LightingMode): void {
  try {
    window.localStorage.setItem(THEME_KEY, mode);
  } catch {
    /* storage blocked: the pick still applies for this visit */
  }
}

/** Default theme is Light ('day'); a stored manual pick wins. */
export const INITIAL_THEME: LightingMode = readStoredTheme() ?? 'day';

function hoursFor(mode: LightingMode): number {
  if (mode === 'cycle') return START_HOUR;
  if (mode === 'auto') return localHours();
  return FIXED_HOURS[mode];
}

export const timeState = {
  /** Starts at the initial theme's hour, so the first frame shows it without a time-lapse. */
  hours: hoursFor(INITIAL_THEME),
  mode: INITIAL_THEME,
  /** Simulated hours played in Day-cycle mode since load. */
  cycleElapsed: 0,
};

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

export interface EvEnergyState {
  mode: 'solar' | 'v2h';
  /** Positive kW when charging from solar, negative kW when feeding the studio via V2H. */
  kw: number;
  /** Continuous 24h battery state of charge (56% at dawn -> 92% at dusk -> 56% at dawn). */
  socPct: number;
}

/**
 * Realistic 24-hour Solarpunk EV ↔ Studio energy loop:
 * - Daytime (06:00–18:00): carport solar panels charge the EV (peaking at +7.4 kW at noon),
 *   smoothly raising the battery from 56% at dawn to 92% at sunset.
 * - Nighttime (18:00–06:00): Vehicle-to-Home (V2H) powers the studio (−2.2 kW evening load
 *   tapering to −0.9 kW overnight baseload), cycling the battery back down to 56% by sunrise.
 */
export function evEnergyState(hours: number): EvEnergyState {
  const h = ((hours % 24) + 24) % 24;
  const MIN_SOC = 56;
  const MAX_SOC = 92;
  const SPAN = MAX_SOC - MIN_SOC;

  if (h >= 6 && h < 18) {
    // Sun progresses 0 -> 1 across 06:00..18:00; integral of sin(pi*u) gives smooth S-curve SoC
    const u = (h - 6) / 12;
    const sunCurve = Math.sin(u * Math.PI);
    const socProgress = 0.5 * (1 - Math.cos(u * Math.PI));
    const kw = Math.max(0.4, Number((sunCurve * 7.4).toFixed(1)));
    const socPct = Math.round(MIN_SOC + SPAN * socProgress);
    return { mode: 'solar', kw, socPct };
  }

  // Night progresses 0 -> 1 across 18:00..06:00
  const nightHours = h >= 18 ? h - 18 : h + 6;
  const v = nightHours / 12;
  // Evening peak load (~2.2 kW at 19:30) tapering to quiet overnight baseload (~0.9 kW)
  const eveningPeak = Math.exp(-Math.pow((nightHours - 2.0) / 2.8, 2));
  const kw = -Number((0.9 + eveningPeak * 1.3).toFixed(1));
  // Smooth continuous discharge 92% -> 56% (slightly faster in the busy evening, gentler overnight)
  const drainProgress = Math.pow(v, 0.82);
  const socPct = Math.round(MAX_SOC - SPAN * drainProgress);
  return { mode: 'v2h', kw, socPct };
}
