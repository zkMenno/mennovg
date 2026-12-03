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
  /** Movement keys currently held (W/A/S/D or arrows), lower-cased: 'w' | 'a' | 's' | 'd'. */
  moveKeys: Set<string>;
  /** True while Space is held: left-drag pans the camera instead of orbiting. */
  panMode: boolean;
  /** Menno's current floor position (world x/z), written by WalkingMenno every frame. */
  mennoPos: { x: number; z: number };
} = {
  hovered: null,
  selected: null,
  petDogNonce: 0,
  pettingDog: false,
  petDogCallback: null,
  moveKeys: new Set<string>(),
  panMode: false,
  mennoPos: { x: -1.75, z: 2.0 },
};

/** The station currently "in focus": hovered first, then the open one. */
export function focusedStation(): StationId | null {
  return sceneBus.hovered ?? sceneBus.selected;
}
