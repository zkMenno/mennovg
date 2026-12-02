import type { StationId } from '../data/stations';

/**
 * Tiny shared state read inside `useFrame` loops (no React re-renders):
 * which station the visitor is pointing at, and which one is open.
 * StationWrapper writes `hovered`; LivingRoomScene writes `selected`.
 */
export const sceneBus: {
  hovered: StationId | null;
  selected: StationId | null;
} = {
  hovered: null,
  selected: null,
};

/** The station currently "in focus": hovered first, then the open one. */
export function focusedStation(): StationId | null {
  return sceneBus.hovered ?? sceneBus.selected;
}
