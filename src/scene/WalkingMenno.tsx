import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import type { StationId } from '../data/stations';
import { Character, CharacterMotion } from './props/Character';
import { focusedStation } from './sceneBus';
import { stepAlongPath, turnToward, WALK_SPEED } from './walker';

/** Where Menno stands at each station, in world coordinates, and which way he faces. */
const SPOTS: Record<StationId, { pos: [number, number]; face: number }> = {
  me: { pos: [-1.75, 2.0], face: 0.35 },
  garden: { pos: [-1.35, -0.5], face: Math.PI },
  dnd: { pos: [0.3, 1.45], face: Math.PI / 2 },
  ev: { pos: [2.05, -1.85], face: Math.PI },
};

/** Open floor in the middle of the room; routes that would clip furniture pass through it. */
const HUB = new THREE.Vector3(0.05, 0, 0.35);

/** Seconds without focus before Menno wanders back to his desk. */
const RETURN_DELAY = 2.5;

/**
 * Menno's character. He walks to whichever station the visitor hovers or opens,
 * waves when you point at him, and drifts back to his desk afterwards.
 * Rendered inside a parent group placed at `origin` (world coordinates).
 */
export function WalkingMenno({ origin }: { origin: [number, number, number] }) {
  const groupRef = useRef<THREE.Group>(null);
  const motion = useRef<CharacterMotion>({ walk: 0, wave: 0 });
  const pos = useMemo(() => new THREE.Vector3(SPOTS.me.pos[0], 0, SPOTS.me.pos[1]), []);
  const path = useRef<THREE.Vector3[]>([]);
  const heading = useRef(SPOTS.me.face);
  const goal = useRef<StationId>('me');
  const lastFocus = useRef(0);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    const now = clock.getElapsedTime();
    const focus = focusedStation();
    if (focus) lastFocus.current = now;
    const want: StationId = focus ?? (now - lastFocus.current > RETURN_DELAY ? 'me' : goal.current);

    if (want !== goal.current) {
      goal.current = want;
      const target = new THREE.Vector3(SPOTS[want].pos[0], 0, SPOTS[want].pos[1]);
      // The EV whiteboard sits behind the D&D table, so go round through the hub.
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

    if (groupRef.current) {
      groupRef.current.position.set(pos.x - origin[0], 0, pos.z - origin[2]);
      groupRef.current.rotation.y = heading.current;
    }
  });

  return (
    <group ref={groupRef}>
      <Character
        motion={motion}
        shirtColor="#9a4a32"
        flannel
        pantsColor="#3d5578"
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
