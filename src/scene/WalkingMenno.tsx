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
  const goal = useRef<StationId>('me');
  const lastFocus = useRef(0);

  const seenPetNonce = useRef(sceneBus.petDogNonce);
  const petPhase = useRef<'none' | 'walking' | 'petting'>('none');
  const petEndTime = useRef(0);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    const now = clock.getElapsedTime();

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
      const want: StationId = focus ?? (now - lastFocus.current > RETURN_DELAY ? 'me' : goal.current);
      if (want !== goal.current) {
        goal.current = want;
        const target = new THREE.Vector3(SPOTS[want].pos[0], 0, SPOTS[want].pos[1]);
        const comingFromEv = pos.x > 1.2 && pos.z < -0.5;
        const viaHub = want === 'ev' || comingFromEv;
        path.current = viaHub ? [HUB.clone(), target] : [target];
      }

      const moving = stepAlongPath(pos, path.current, WALK_SPEED, dt);
      const spot = SPOTS[goal.current];
      heading.current = turnToward(heading.current, moving ?? spot.face, dt * (moving !== null ? 10 : 5));

      motion.current.walk = THREE.MathUtils.lerp(motion.current.walk, moving !== null ? 1 : 0, dt * 8);
      const waving = moving === null && focus === 'me';
      motion.current.wave = THREE.MathUtils.lerp(motion.current.wave, waving ? 1 : 0, dt * 6);
      motion.current.pet = THREE.MathUtils.lerp(motion.current.pet ?? 0, 0, dt * 8);
    }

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
