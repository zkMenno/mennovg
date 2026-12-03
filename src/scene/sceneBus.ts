import type { StationId } from '../data/stations';

/**
 * Tiny shared state read inside `useFrame` loops (no React re-renders):
 * which station the visitor is pointing at, and which one is open.
 * StationWrapper writes `hovered`; LivingRoomScene writes `selected`.
 */
export const sceneBus: {
  hovered: StationId | null;
  selected: StationId | null;
  /** Incremented when the visitor clicks the dog so Menno walks over to pet it first. */
  petDogNonce: number;
  /** True while Menno has arrived beside the dog and is actively petting it. */
  pettingDog: boolean;
  /** Invoked the moment Menno arrives and starts petting (triggers dog heart, SFX & toast). */
  petDogCallback: (() => void) | null;
} = {
  hovered: null,
  selected: null,
  petDogNonce: 0,
  pettingDog: false,
  petDogCallback: null,
};

/** The station currently "in focus": hovered first, then the open one. */
export function focusedStation(): StationId | null {
  return sceneBus.hovered ?? sceneBus.selected;
}
