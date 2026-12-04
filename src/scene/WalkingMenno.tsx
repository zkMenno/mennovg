import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { StationId } from '../data/stations';
import { Character, CharacterMotion } from './props/Character';
import { focusedStation, sceneBus } from './sceneBus';
import { stepAlongPath, turnToward, WALK_SPEED } from './walker';
import type { SceneIconName } from '../components/SceneIcon';
import { nextPropLine } from '../data/propLines';

/** Where Menno stands at each station, in world coordinates, and which way he faces. */
const SPOTS: Record<StationId, { pos: [number, number]; face: number }> = {
  me: { pos: [-1.75, 2.0], face: 0.35 },
  garden: { pos: [-1.35, -0.05], face: Math.PI },
  // Front-left corner beside the DM (the DM now sits on the far end at x ~0.5), looking at the table.
  dnd: { pos: [0.25, 2.5], face: 2.12 },
  ev: { pos: [2.05, -1.85], face: Math.PI },
};

/** Strict front-door corridor (door centered at x = -0.60, front wall z = 4.75, doorstep z = 4.80..5.50). */
const DOOR_INSIDE = new THREE.Vector3(-0.6, 0, 4.15);
const DOOR_STEP = new THREE.Vector3(-0.6, 0, 5.15);
const DOOR_OUTSIDE = new THREE.Vector3(-0.6, 0, 5.85);

/** Open floor in the middle of the room; routes that would clip furniture pass through it. */
const HUB = new THREE.Vector3(0.05, 0, 0.35);

/** Seconds without focus before Menno wanders back to his desk. */
const RETURN_DELAY = 2.5;

/** Seconds after the last WASD input before Menno goes back to following the cursor. */
const MANUAL_HOLD = 6;
const KEY_WALK_SPEED = 1.9;
const BODY_RADIUS = 0.22;

/** Walkable floor and furniture footprints (world x/z) for keyboard walking. */
const FLOOR = { minX: -5.1, maxX: 5.1, minZ: -4.0, maxZ: 4.1 };
const BLOCKERS: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [
  { minX: -3.45, maxX: -0.65, minZ: -2.45, maxZ: -1.05 }, // kitchen island
  { minX: 1.32, maxX: 3.6, minZ: -3.75, maxZ: -2.75 }, // EV whiteboard
  { minX: 0.62, maxX: 3.35, minZ: 0.25, maxZ: 2.75 }, // D&D table and player chairs
  { minX: 0.15, maxX: 0.75, minZ: 1.05, maxZ: 1.9 }, // DM and chair (far end of the table)
  { minX: -3.78, maxX: -2.72, minZ: 0.65, maxZ: 2.55 }, // oak desk
  { minX: 4.05, maxX: 5.35, minZ: -4.4, maxZ: -3.05 }, // 3D printer maker stand (back-right corner)
  { minX: -0.55, maxX: 0.8, minZ: -4.6, maxZ: -3.65 }, // wood burner & slate hearth
];

/** Freestanding circular furniture: stools, plant pots, pouf, desk chair, lamp, side & blueprint stands. */
const CIRCLE_BLOCKERS: { x: number; z: number; r: number }[] = [
  { x: -2.77, z: -0.69, r: 0.3 }, // kitchen bar stool (left)
  { x: -1.33, z: -0.69, r: 0.3 }, // kitchen bar stool (right)
  { x: 3.23, z: -2.23, r: 0.3 }, // EV drafting stool
  { x: 1.0, z: -2.6, r: 0.4 }, // EV prototyping side stand
  { x: -2.37, z: 1.68, r: 0.34 }, // cognac leather desk chair
  { x: -1.85, z: 2.6, r: 0.36 }, // oak studio supply cabinet
  { x: 4.82, z: -2.6, r: 0.32 }, // studio cat on its floor cushion (in front of the 3D printer stand)
  { x: -4.25, z: 2.75, r: 0.3 }, // studio architect floor lamp
  { x: -4.95, z: 3.2, r: 0.42 }, // helper robot (front-left corner group)
  { x: -5.1, z: -4.1, r: 0.42 }, // tall fiddle-leaf plant pot (back-left corner, behind GardenLayer)
  { x: -5.12, z: 4.05, r: 0.3 }, // accent plant pot (front-left corner)
  { x: -3.85, z: -4.12, r: 0.28 }, // architectural blueprint tube stand
];

function walkable(x: number, z: number): boolean {
  if (x < FLOOR.minX || x > FLOOR.maxX || z < FLOOR.minZ || z > FLOOR.maxZ) return false;
  if (
    BLOCKERS.some(
      (b) => x > b.minX - BODY_RADIUS && x < b.maxX + BODY_RADIUS && z > b.minZ - BODY_RADIUS && z < b.maxZ + BODY_RADIUS,
    )
  ) {
    return false;
  }
  return !CIRCLE_BLOCKERS.some((c) => {
    const minD = c.r + BODY_RADIUS;
    const dx = x - c.x;
    const dz = z - c.z;
    return dx * dx + dz * dz < minD * minD;
  });
}

export type NearbyTarget =
  | { kind: 'station'; id: StationId }
  | { kind: 'dog' }
  | { kind: 'door' }
  | { kind: 'prop'; message: string; icon: SceneIconName; sfx: 'click' | 'dog' | 'printer3d' };

/** Nearest interactive workbench or studio prop within reach (for Spacebar / E interaction). */
export function nearestInteractable(x: number, z: number): NearbyTarget | null {
  let best: NearbyTarget | null = null;
  let bestD = Infinity;

  const consider = (d: number, maxD: number, target: NearbyTarget) => {
    if (d < maxD && d < bestD) {
      bestD = d;
      best = target;
    }
  };

  for (const id of Object.keys(SPOTS) as StationId[]) {
    const d = Math.hypot(SPOTS[id].pos[0] - x, SPOTS[id].pos[1] - z);
    consider(d, 1.5, { kind: 'station', id });
  }

  consider(Math.hypot(sceneBus.dogPos[0] - x, sceneBus.dogPos[1] - z), 1.45, { kind: 'dog' });
  // The cat's line is resolved only if the cat wins, so the shared rotation never skips a line.
  const catTarget: Extract<NearbyTarget, { kind: 'prop' }> = { kind: 'prop', message: '', icon: 'cat', sfx: 'dog' };
  consider(Math.hypot(4.82 - x, -2.6 - z), 1.25, catTarget);
  consider(Math.hypot(4.68 - x, -3.72 - z), 1.75, {
    kind: 'prop',
    message: 'The 3D printer goes brrr',
    icon: 'printer-3d',
    sfx: 'printer3d',
  });
  consider(Math.hypot(0.12 - x, -4.22 - z), 1.55, {
    kind: 'prop',
    message: 'Cast-iron wood burner, crackling away on oak logs.',
    icon: 'sauna',
    sfx: 'click',
  });
  consider(Math.hypot(-0.6 - x, 4.05 - z), 1.15, { kind: 'door' });

  if ((best as NearbyTarget | null) === catTarget) catTarget.message = nextPropLine('cat');
  return best;
}

/** Where Menno stands at each station (kept for compatibility). */
export function nearestStation(x: number, z: number, maxDist = 1.5): StationId | null {
  let best: StationId | null = null;
  let bestD = maxDist;
  for (const id of Object.keys(SPOTS) as StationId[]) {
    const d = Math.hypot(SPOTS[id].pos[0] - x, SPOTS[id].pos[1] - z);
    if (d < bestD) {
      bestD = d;
      best = id;
    }
  }
  return best;
}

const _fwd = new THREE.Vector3();

/** Seconds Menno kneels and pets the dog once he walks up to him. */
const PET_DURATION = 2.6;

/** Spot right in front of the 3D printer stand, facing the printer at [4.68, -3.72]. */
const PRINTER_SPOT = {
  pos: [3.75, -2.72] as [number, number],
  face: Math.atan2(4.68 - 3.75, -3.72 - -2.72),
};
/** Seconds Menno stands watching the 3D printer after arriving. */
const PRINTER_INSPECT_DURATION = 4.0;

/** Smooth floor-to-lawn elevation: stays at y=0 across interior & stone doorstep (z <= 5.48), then steps to lawn y=-0.28. */
function groundYForZ(z: number): number {
  if (z <= 5.48) return 0;
  if (z >= 5.82) return -0.28;
  const k = (z - 5.48) / 0.34;
  return -0.28 * k * k * (3 - 2 * k);
}

/**
 * Menno's character. He walks to whichever station the visitor hovers or opens,
 * waves when you point at him, walks over to the 3D printer when clicked,
 * walks over (even out through the front door!) to kneel & pet the dog
 * when clicked, and drifts back to his desk afterwards.
 */
export function WalkingMenno({ origin }: { origin: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const motion = useRef<CharacterMotion>({ walk: 0, wave: 0, pet: 0 });
  const pos = useMemo(() => new THREE.Vector3(SPOTS.me.pos[0], 0, SPOTS.me.pos[1]), []);
  const path = useRef<THREE.Vector3[]>([]);
  const heading = useRef(SPOTS.me.face);
  const goal = useRef<StationId | null>('me');
  const manualUntil = useRef(-1);
  const lastFocus = useRef(0);

  const seenPetNonce = useRef(sceneBus.petDogNonce);
  const petPhase = useRef<'none' | 'walking' | 'petting'>('none');
  const petEndTime = useRef(0);
  const petFace = useRef(1.25);

  const seenPrinterNonce = useRef(sceneBus.visitPrinterNonce);
  const printerPhase = useRef<'none' | 'walking' | 'inspecting'>('none');
  const printerEndTime = useRef(0);

  useFrame(({ clock, camera }, delta) => {
    const dt = Math.min(delta, 0.1);
    const now = clock.getElapsedTime();

    // === Keyboard walking (WASD / arrows), camera-relative ===
    const k = sceneBus.moveKeys;
    const ix = (k.has('d') ? 1 : 0) - (k.has('a') ? 1 : 0);
    const iz = (k.has('w') ? 1 : 0) - (k.has('s') ? 1 : 0);
    if ((ix !== 0 || iz !== 0) && petPhase.current !== 'petting') {
      petPhase.current = 'none';
      printerPhase.current = 'none';
      sceneBus.dogWaitingForPet = false;
      manualUntil.current = now + MANUAL_HOLD;
      path.current = [];
      camera.getWorldDirection(_fwd);
      _fwd.y = 0;
      _fwd.normalize();
      const mx = _fwd.x * iz - _fwd.z * ix;
      const mz = _fwd.z * iz + _fwd.x * ix;
      const len = Math.hypot(mx, mz) || 1;
      const step = KEY_WALK_SPEED * dt;
      const nx = pos.x + (mx / len) * step;
      const nz = pos.z + (mz / len) * step;
      if (walkable(nx, pos.z)) pos.x = nx;
      if (walkable(pos.x, nz)) pos.z = nz;
      heading.current = turnToward(heading.current, Math.atan2(mx, mz), dt * 12);
      motion.current.walk = THREE.MathUtils.lerp(motion.current.walk, 1, dt * 10);
      motion.current.wave = THREE.MathUtils.lerp(motion.current.wave, 0, dt * 10);
      motion.current.pet = THREE.MathUtils.lerp(motion.current.pet ?? 0, 0, dt * 10);
      sceneBus.mennoPos.x = pos.x;
      sceneBus.mennoPos.z = pos.z;
      if (groupRef.current) {
        const gy = groundYForZ(pos.z);
        pos.y = THREE.MathUtils.lerp(pos.y, gy, 1 - Math.exp(-dt * 12));
        groupRef.current.position.set(pos.x - origin[0], pos.y, pos.z - origin[2]);
        groupRef.current.rotation.y = heading.current;
      }
      return;
    }
    if (
      now < manualUntil.current &&
      sceneBus.petDogNonce === seenPetNonce.current &&
      sceneBus.visitPrinterNonce === seenPrinterNonce.current
    ) {
      // Keyboard-controlled: stand where the visitor parked him, then resume following.
      motion.current.walk = THREE.MathUtils.lerp(motion.current.walk, 0, dt * 8);
      goal.current = null;
      lastFocus.current = now;
      return;
    }

    // Did the visitor just click the dog? Walk right up to him first (strictly via the front door if outside)!
    if (sceneBus.petDogNonce !== seenPetNonce.current) {
      seenPetNonce.current = sceneBus.petDogNonce;
      printerPhase.current = 'none';
      petPhase.current = 'walking';
      sceneBus.dogWaitingForPet = true;
      sceneBus.pettingDog = false;

      const [dx, dz] = sceneBus.dogPos;
      const target = new THREE.Vector3(dx - 0.68, 0, dz - 0.12);
      petFace.current = Math.atan2(dx - target.x, dz - target.z);

      const pts: THREE.Vector3[] = [];
      const comingFromEv = pos.x > 1.2 && pos.z < -0.5;
      if (comingFromEv) pts.push(HUB.clone());
      if (pos.z < 4.7 && dz > 4.7) {
        pts.push(DOOR_INSIDE.clone(), DOOR_STEP.clone(), DOOR_OUTSIDE.clone());
      } else if (pos.z > 4.7 && dz < 4.7) {
        pts.push(DOOR_OUTSIDE.clone(), DOOR_STEP.clone(), DOOR_INSIDE.clone());
      }
      pts.push(target);
      path.current = pts;
    }

    // Did the visitor just click the 3D printer? Walk over to inspect it!
    if (sceneBus.visitPrinterNonce !== seenPrinterNonce.current) {
      seenPrinterNonce.current = sceneBus.visitPrinterNonce;
      petPhase.current = 'none';
      sceneBus.dogWaitingForPet = false;
      sceneBus.pettingDog = false;
      printerPhase.current = 'walking';
      manualUntil.current = -1;

      const target = new THREE.Vector3(PRINTER_SPOT.pos[0], 0, PRINTER_SPOT.pos[1]);
      const pts: THREE.Vector3[] = [];
      if (pos.z > 4.7) pts.push(DOOR_OUTSIDE.clone(), DOOR_STEP.clone(), DOOR_INSIDE.clone());
      const alreadyNearBackRight = pos.x > 1.6 && pos.z < -1.0;
      if (!alreadyNearBackRight) pts.push(HUB.clone());
      pts.push(target);
      path.current = pts;
    }

    const focus = focusedStation();
    if (focus) lastFocus.current = now;

    if (petPhase.current === 'walking') {
      const moving = stepAlongPath(pos, path.current, WALK_SPEED, dt);
      heading.current = turnToward(heading.current, moving ?? petFace.current, dt * 10);
      motion.current.walk = THREE.MathUtils.lerp(motion.current.walk, moving !== null ? 1 : 0, dt * 8);
      motion.current.wave = THREE.MathUtils.lerp(motion.current.wave, 0, dt * 8);
      motion.current.pet = THREE.MathUtils.lerp(motion.current.pet ?? 0, 0, dt * 8);

      // Arrived beside the dog! Begin BotW-style petting animation & wake the dog's reaction
      if (moving === null) {
        petPhase.current = 'petting';
        petEndTime.current = now + PET_DURATION;
        sceneBus.pettingDog = true;
        sceneBus.petDogCallback?.();
      }
    } else if (petPhase.current === 'petting') {
      heading.current = turnToward(heading.current, petFace.current, dt * 8);
      motion.current.walk = THREE.MathUtils.lerp(motion.current.walk, 0, dt * 10);
      motion.current.wave = THREE.MathUtils.lerp(motion.current.wave, 0, dt * 10);
      motion.current.pet = THREE.MathUtils.lerp(motion.current.pet ?? 0, 1, dt * 7);

      if (now >= petEndTime.current) {
        petPhase.current = 'none';
        sceneBus.pettingDog = false;
        sceneBus.dogWaitingForPet = false;
        // Return cleanly to the current station or desk (via front door if currently outdoors)
        const want: StationId = focus ?? 'me';
        goal.current = want;
        const target = new THREE.Vector3(SPOTS[want].pos[0], 0, SPOTS[want].pos[1]);
        const pts: THREE.Vector3[] = [];
        if (pos.z > 4.7) pts.push(DOOR_OUTSIDE.clone(), DOOR_STEP.clone(), DOOR_INSIDE.clone());
        if (want === 'ev') pts.push(HUB.clone());
        pts.push(target);
        path.current = pts;
      }
    } else if (printerPhase.current === 'walking') {
      const moving = stepAlongPath(pos, path.current, WALK_SPEED, dt);
      heading.current = turnToward(heading.current, moving ?? PRINTER_SPOT.face, dt * 10);
      motion.current.walk = THREE.MathUtils.lerp(motion.current.walk, moving !== null ? 1 : 0, dt * 8);
      motion.current.wave = THREE.MathUtils.lerp(motion.current.wave, 0, dt * 8);
      motion.current.pet = THREE.MathUtils.lerp(motion.current.pet ?? 0, 0, dt * 8);

      if (moving === null) {
        printerPhase.current = 'inspecting';
        printerEndTime.current = now + PRINTER_INSPECT_DURATION;
      }
    } else if (printerPhase.current === 'inspecting') {
      heading.current = turnToward(heading.current, PRINTER_SPOT.face, dt * 8);
      motion.current.walk = THREE.MathUtils.lerp(motion.current.walk, 0, dt * 10);
      motion.current.wave = THREE.MathUtils.lerp(motion.current.wave, 0, dt * 10);
      motion.current.pet = THREE.MathUtils.lerp(motion.current.pet ?? 0, 0, dt * 10);

      if (focus || now >= printerEndTime.current) {
        printerPhase.current = 'none';
        const want: StationId = focus ?? 'me';
        goal.current = want;
        const target = new THREE.Vector3(SPOTS[want].pos[0], 0, SPOTS[want].pos[1]);
        const pts: THREE.Vector3[] = [];
        if (want !== 'ev') pts.push(HUB.clone());
        pts.push(target);
        path.current = pts;
      }
    } else {
      const want: StationId = focus ?? (now - lastFocus.current > RETURN_DELAY ? 'me' : (goal.current ?? 'me'));
      if (want !== goal.current) {
        goal.current = want;
        const target = new THREE.Vector3(SPOTS[want].pos[0], 0, SPOTS[want].pos[1]);
        const comingFromEv = pos.x > 1.2 && pos.z < -0.5;
        const pts: THREE.Vector3[] = [];
        if (pos.z > 4.7) pts.push(DOOR_OUTSIDE.clone(), DOOR_STEP.clone(), DOOR_INSIDE.clone());
        if (want === 'ev' || comingFromEv) pts.push(HUB.clone());
        pts.push(target);
        path.current = pts;
      }

      const moving = stepAlongPath(pos, path.current, WALK_SPEED, dt);
      const spot = SPOTS[goal.current ?? 'me'];
      heading.current = turnToward(heading.current, moving ?? spot.face, dt * (moving !== null ? 10 : 5));

      motion.current.walk = THREE.MathUtils.lerp(motion.current.walk, moving !== null ? 1 : 0, dt * 8);
      const waving = moving === null && focus === 'me';
      motion.current.wave = THREE.MathUtils.lerp(motion.current.wave, waving ? 1 : 0, dt * 6);
      motion.current.pet = THREE.MathUtils.lerp(motion.current.pet ?? 0, 0, dt * 8);
    }

    sceneBus.mennoPos.x = pos.x;
    sceneBus.mennoPos.z = pos.z;
    if (groupRef.current) {
      const gy = groundYForZ(pos.z);
      pos.y = THREE.MathUtils.lerp(pos.y, gy, 1 - Math.exp(-dt * 12));
      groupRef.current.position.set(pos.x - origin[0], pos.y, pos.z - origin[2]);
      groupRef.current.rotation.y = heading.current;
    }
  });

  return (
    <group ref={groupRef}>
      <Character
        motion={motion}
        shirtColor="#dfd0b4"
        patagonia
        pantsColor="#3b5e8a"
        hairColor="#6f4c34"
        beardColor="#5b3e2b"
        hasGlasses
        hasBeard
        beardStyle="shadow"
        buttonUp
        hairStyle="side-sweep"
        scale={1.12}
        bobOffset={0}
      />
    </group>
  );
}
