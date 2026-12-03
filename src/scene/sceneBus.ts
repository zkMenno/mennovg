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
  /** True while Menno is walking up to or actively petting the dog (pauses dog roaming). */
  dogWaitingForPet: boolean;
  /** True while Menno has arrived beside the dog and is actively petting it. */
  pettingDog: boolean;
  /** Invoked the moment Menno arrives and starts petting (triggers dog heart, SFX & toast). */
  petDogCallback: (() => void) | null;
  /** Incremented when the visitor clicks the 3D printer so Menno walks over to inspect it. */
  visitPrinterNonce: number;
  /** Movement keys currently held (W/A/S/D or arrows), lower-cased: 'w' | 'a' | 's' | 'd'. */
  moveKeys: Set<string>;
  /** True while Space is held: left-drag pans the camera instead of orbiting. */
  panMode: boolean;
  /** Menno's current floor position (world x/z), written by WalkingMenno every frame. */
  mennoPos: { x: number; z: number };
  /** Live world [x, z] of the dog (indoors or out in the front yard). */
  dogPos: [number, number];
  /** True while the dog is currently outdoors on its daily garden time. */
  dogOutdoors: boolean;
  /** True only when the dog is still and lying asleep in its indoor bed. */
  dogSleeping: boolean;
  /**
   * True while the pointer rests on a visible 3D target (written by the line-of-sight
   * event filter in `lineOfSight.ts`). Scene pins of other stations fade out meanwhile,
   * so only one hover label is ever on screen.
   */
  pointerOnTarget: boolean;
  /** Nearest interactable object (has pointer handlers) under the pointer, from the line-of-sight filter. */
  hoverTarget: import('three').Object3D | null;
  /** True while App shows a hover state (pointer cursor / verb), so the outline only shows on live targets. */
  hoverActive: boolean;
  /** Station root groups, registered by StationWrapper, so a hovered pin can outline its station. */
  stationGroups: Partial<Record<StationId, import('three').Object3D>>;
} = {
  hovered: null,
  selected: null,
  petDogNonce: 0,
  dogWaitingForPet: false,
  pettingDog: false,
  petDogCallback: null,
  visitPrinterNonce: 0,
  moveKeys: new Set<string>(),
  panMode: false,
  mennoPos: { x: -1.75, z: 2.0 },
  dogPos: [-0.35, 3.35],
  dogOutdoors: false,
  dogSleeping: false,
  pointerOnTarget: false,
  hoverTarget: null,
  hoverActive: false,
  stationGroups: {},
};

/** The station currently "in focus": hovered first, then the open one. */
export function focusedStation(): StationId | null {
  return sceneBus.hovered ?? sceneBus.selected;
}
