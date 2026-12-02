import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { ComponentProps } from 'react';
import { Character, CharacterMotion } from './props/Character';

type CharacterLook = Omit<ComponentProps<typeof Character>, 'motion' | 'seated' | 'position' | 'rotation'>;
import { stepAlongPath, turnToward, WALK_SPEED } from './walker';

/** World position of the D&D table group; players are rendered inside it. */
const TABLE_ORIGIN = new THREE.Vector3(1.95, 0, 1.45);

/** Places a player may wander to (world x, z) and the way they face there. */
const DESTINATIONS: { pos: [number, number]; face: number; seconds: number }[] = [
  { pos: [0.2, 2.95], face: -Math.PI / 2, seconds: 7 }, // pet the dog
  { pos: [-0.45, -0.7], face: -Math.PI / 2, seconds: 8 }, // kitchen island
  { pos: [1.4, -1.85], face: Math.PI, seconds: 7 }, // EV whiteboard
];

/** One wanderer at a time; the next leaves 15–25 s after the last one sits down. */
export const wanderState = { active: -1, nextAt: 10 };

type Phase = 'seated' | 'out' | 'away' | 'back';

export interface TablePlayerProps {
  index: number;
  seat: [number, number]; // local x, z of the seated figure
  seatRotation: number;
  look: Partial<CharacterLook> & { shirtColor: string; pantsColor: string; hairColor: string; skinColor: string };
  bobOffset: number;
}

/**
 * A D&D player who sits at the table and now and then gets up, walks to another
 * station, lingers, and comes back to their chair.
 */
export function TablePlayer({ index, seat, seatRotation, look, bobOffset }: TablePlayerProps) {
  const [standing, setStanding] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const motion = useRef<CharacterMotion>({ walk: 0, wave: 0 });
  const phase = useRef<Phase>('seated');
  const path = useRef<THREE.Vector3[]>([]);
  const returnPath = useRef<THREE.Vector3[]>([]);
  const heading = useRef(seatRotation);
  const pos = useMemo(() => new THREE.Vector3(seat[0], 0, seat[1]), [seat]);
  const awayUntil = useRef(0);
  const dest = useRef(DESTINATIONS[0]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    const now = clock.getElapsedTime();

    // Pick who wanders next (player 0 decides for everyone, once per gap).
    if (index === 0 && wanderState.active === -1 && now > wanderState.nextAt) {
      wanderState.active = Math.floor(Math.random() * 4);
    }

    if (phase.current === 'seated' && wanderState.active === index) {
      // Build the route in world space, then convert to the table's local space.
      const sideZ = seat[1] < 0 ? -0.15 : 3.05; // the aisle on this player's side of the table
      const worldSeatX = seat[0] + TABLE_ORIGIN.x;
      const d = DESTINATIONS[Math.floor(Math.random() * DESTINATIONS.length)];
      dest.current = d;
      const route = [
        [worldSeatX, sideZ],
        [0.2, sideZ],
        d.pos,
      ].map(([x, z]) => new THREE.Vector3(x - TABLE_ORIGIN.x, 0, z - TABLE_ORIGIN.z));
      path.current = route.map((v) => v.clone());
      returnPath.current = [...route.slice(0, -1)].reverse().map((v) => v.clone());
      returnPath.current.push(new THREE.Vector3(seat[0], 0, seat[1] + (seat[1] < 0 ? -0.35 : 0.35)));
      pos.set(seat[0], 0, seat[1] + (seat[1] < 0 ? -0.35 : 0.35)); // step back from the table
      phase.current = 'out';
      setStanding(true);
    }

    let moving: number | null = null;
    if (phase.current === 'out') {
      moving = stepAlongPath(pos, path.current, WALK_SPEED * 0.9, dt);
      if (moving === null) {
        phase.current = 'away';
        awayUntil.current = now + dest.current.seconds;
      }
    } else if (phase.current === 'away') {
      if (now > awayUntil.current) {
        phase.current = 'back';
        path.current = returnPath.current;
      }
    } else if (phase.current === 'back') {
      moving = stepAlongPath(pos, path.current, WALK_SPEED * 0.9, dt);
      if (moving === null) {
        phase.current = 'seated';
        pos.set(seat[0], 0, seat[1]);
        heading.current = seatRotation;
        setStanding(false);
        wanderState.active = -1;
        wanderState.nextAt = now + 15 + Math.random() * 10;
      }
    }

    if (phase.current !== 'seated') {
      const face = phase.current === 'away' ? dest.current.face : seatRotation;
      heading.current = turnToward(heading.current, moving ?? face, dt * (moving !== null ? 10 : 5));
    }
    motion.current.walk = THREE.MathUtils.lerp(motion.current.walk, moving !== null ? 1 : 0, dt * 8);

    if (groupRef.current) {
      groupRef.current.position.copy(pos);
      groupRef.current.rotation.y = heading.current;
    }
  });

  return (
    <group ref={groupRef} position={[seat[0], 0, seat[1]]} rotation={[0, seatRotation, 0]}>
      <Character {...look} seated={!standing} motion={motion} bobOffset={bobOffset} />
    </group>
  );
}
