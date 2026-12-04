import type { StationId } from '../data/stations';

/**
 * Phone pins (T-038 #100): compact chips; the first tap expands one (description + badge), the
 * second tap opens it. Only one is expanded at a time. Three-free so the app shell can use it.
 */
export const COMPACT_PIN_QUERY = '(max-width: 640px), (pointer: coarse) and (max-height: 520px)';

let expanded: StationId | null = null;
const listeners = new Set<() => void>();

export const pinExpand = {
  get: (): StationId | null => expanded,
  set(id: StationId | null) {
    if (expanded === id) return;
    expanded = id;
    listeners.forEach((fn) => fn());
  },
  subscribe(fn: () => void) {
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  },
};

export function compactPins(): boolean {
  return typeof window !== 'undefined' && (window.matchMedia?.(COMPACT_PIN_QUERY).matches ?? false);
}
