import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { StationId } from '../data/stations';
import { Character, CharacterMotion } from './props/Character';
import { focusedStation, sceneBus } from './sceneBus';
import { stepAlongPath, turnToward, WALK_SPEED } from './walker';

/** Where Menno stands at each station, in world coordinates, and which way he faces. */
const SPOTS: Record<StationId, { pos: [number, number]; face: number }> = {
  me: { pos: [-1.75, 2.0], face: 0.35 },
  garden: { pos: [-1.35, -0.5], face: Math.PI },
  dnd: { pos: [0.3, 1.45], face: Math.PI / 2 },
  ev: { pos: [2.05, -1.85], face: Math.PI },
};

/** Right beside the golden dog ([-0.35, 3.35]) for BotW-style crouching pets. */
const DOG_SPOT = { pos: [-1.02, 3.12] as [number, number], face: 1.25 };

/** Open floor in the middle of the room; routes that would clip furniture pass through it. */
const HUB = new THREE.Vector3(0.05, 0, 0.35);

/** Seconds without focus before Menno wanders back to his desk. */
const RETURN_DELAY = 2.5;

/** Seconds after the last WASD input before Menno goes back to following the cursor. */
const MANUAL_HOLD = 6;
const KEY_WALK_SPEED = 1.9;
const BODY_RADIUS = 0.22;

/** Walkable floor and furniture footprints (world x/z) for keyboard walking. */
const FLOOR = { minX: -4.6, maxX: 4.6, minZ: -3.6, maxZ: 3.8 };
const BLOCKERS: { minX: number; maxX: number; minZ: number; maxZ: number }[] = [
  { minX: -3.4, maxX: -0.7, minZ: -2.4, maxZ: -0.62 }, // kitchen island + stools
  { minX: 1.3, maxX: 3.6, minZ: -4.2, maxZ: -2.4 }, // EV whiteboard corner
  { minX: 0.62, maxX: 3.5, minZ: 0.3, maxZ: 2.6 }, // D&D table, chairs and DM
  { minX: -3.8, maxX: -2.65, minZ: 0.7, maxZ: 2.5 }, // oak desk
];

function walkable(x: number, z: number): boolean {
  if (x < FLOOR.minX || x > FLOOR.maxX || z < FLOOR.minZ || z > FLOOR.maxZ) return false;
  return !BLOCKERS.some(
    (b) => x > b.minX - BODY_RADIUS && x < b.maxX + BODY_RADIUS && z > b.minZ - BODY_RADIUS && z < b.maxZ + BODY_RADIUS,
  );
}

/** Where Menno stands at each station (exported for the E-to-interact shortcut). */
export function nearestStation(x: number, z: number, maxDist = 1.2): StationId | null {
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

/**
 * Menno's character. He walks to whichever station the visitor hovers or opens,
 * waves when you point at him, walks over to kneel & pet the dog when clicked,
 * and drifts back to his desk afterwards.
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

  useFrame(({ clock, camera }, delta) => {
    const dt = Math.min(delta, 0.1);
    const now = clock.getElapsedTime();

    // === Keyboard walking (WASD / arrows), camera-relative ===
    const k = sceneBus.moveKeys;
    const ix = (k.has('d') ? 1 : 0) - (k.has('a') ? 1 : 0);
    const iz = (k.has('w') ? 1 : 0) - (k.has('s') ? 1 : 0);
    if ((ix !== 0 || iz !== 0) && petPhase.current !== 'petting') {
      petPhase.current = 'none';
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
        groupRef.current.position.set(pos.x - origin[0], 0, pos.z - origin[2]);
        groupRef.current.rotation.y = heading.current;
      }
      return;
    }
    if (now < manualUntil.current && sceneBus.petDogNonce === seenPetNonce.current) {
      // Keyboard-controlled: stand where the visitor parked him, then resume following.
      motion.current.walk = THREE.MathUtils.lerp(motion.current.walk, 0, dt * 8);
      goal.current = null;
      lastFocus.current = now;
      return;
    }

    // Did the visitor just click the dog? Walk right up to him first!
    if (sceneBus.petDogNonce !== seenPetNonce.current) {
      seenPetNonce.current = sceneBus.petDogNonce;
      petPhase.current = 'walking';
      sceneBus.pettingDog = false;
      const target = new THREE.Vector3(DOG_SPOT.pos[0], 0, DOG_SPOT.pos[1]);
      const comingFromEv = pos.x > 1.2 && pos.z < -0.5;
      path.current = comingFromEv ? [HUB.clone(), target] : [target];
    }

    const focus = focusedStation();
    if (focus) lastFocus.current = now;

    if (petPhase.current === 'walking') {
      const moving = stepAlongPath(pos, path.current, WALK_SPEED, dt);
      heading.current = turnToward(heading.current, moving ?? DOG_SPOT.face, dt * 10);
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
      heading.current = turnToward(heading.current, DOG_SPOT.face, dt * 8);
      motion.current.walk = THREE.MathUtils.lerp(motion.current.walk, 0, dt * 10);
      motion.current.wave = THREE.MathUtils.lerp(motion.current.wave, 0, dt * 10);
      motion.current.pet = THREE.MathUtils.lerp(motion.current.pet ?? 0, 1, dt * 7);

      if (now >= petEndTime.current) {
        petPhase.current = 'none';
        sceneBus.pettingDog = false;
        // Return cleanly to the current station or desk
        const want: StationId = focus ?? 'me';
        goal.current = want;
        const target = new THREE.Vector3(SPOTS[want].pos[0], 0, SPOTS[want].pos[1]);
        path.current = want === 'ev' ? [HUB.clone(), target] : [target];
      }
    } else {
      const want: StationId = focus ?? (now - lastFocus.current > RETURN_DELAY ? 'me' : (goal.current ?? 'me'));
      if (want !== goal.current) {
        goal.current = want;
        const target = new THREE.Vector3(SPOTS[want].pos[0], 0, SPOTS[want].pos[1]);
        const comingFromEv = pos.x > 1.2 && pos.z < -0.5;
        const viaHub = want === 'ev' || comingFromEv;
        path.current = viaHub ? [HUB.clone(), target] : [target];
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
      groupRef.current.position.set(pos.x - origin[0], 0, pos.z - origin[2]);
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
        buttonUp
        hairStyle="side-sweep"
        scale={1.12}
        bobOffset={0}
      />
    </group>
  );
}
