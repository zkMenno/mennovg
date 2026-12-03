import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import type { StationId } from '../data/stations';
import { getToonGradient } from './toon';
import { focusedStation } from './sceneBus';

/**
 * Hover / click animations for each station (replaces the old "grow bigger"
 * hover). Each effect eases in while its station is hovered or open.
 * All positions are world coordinates.
 */
export function StationFx() {
  return (
    <>
      <KnowledgeGraph />
      <SproutBurst />
      <DiceTumble />
      <NoteFlutter />
    </>
  );
}

/** Eased 0–1 focus amount for a station, updated every frame. */
function useFocusAmount(id: StationId) {
  const amount = useRef(0);
  useFrame((_, delta) => {
    const target = focusedStation() === id ? 1 : 0;
    amount.current = THREE.MathUtils.lerp(amount.current, target, 1 - Math.exp(-Math.min(delta, 0.1) * 6));
  });
  return amount;
}

/** About Me: glowing note-nodes rise from the Second Brain monitor and link up. */
function KnowledgeGraph() {
  const focus = useFocusAmount('me');
  const groupRef = useRef<THREE.Group>(null);
  const nodes = useMemo(
    () =>
      Array.from({ length: 8 }).map((_, i) => {
        const a = (i / 8) * Math.PI * 2;
        return new THREE.Vector3(Math.cos(a) * 0.42, (i % 3) * 0.16, Math.sin(a) * 0.42);
      }),
    [],
  );
  const links = useMemo(() => {
    const pts: [THREE.Vector3, THREE.Vector3][] = [];
    nodes.forEach((n, i) => pts.push([n, nodes[(i + 1) % nodes.length]]));
    pts.push([nodes[0], nodes[4]], [nodes[2], nodes[6]], [nodes[1], nodes[5]]);
    return pts;
  }, [nodes]);

  useFrame(({ clock }) => {
    const g = groupRef.current;
    if (!g) return;
    const f = focus.current;
    g.visible = f > 0.02;
    g.position.y = 1.35 + f * 0.55;
    g.rotation.y = clock.getElapsedTime() * 0.6;
    g.scale.setScalar(0.2 + f * 0.8);
  });

  return (
    <group ref={groupRef} position={[-3.2, 1.35, 1.65]} visible={false}>
      {nodes.map((n, i) => (
        <mesh key={i} position={n}>
          <icosahedronGeometry args={[0.045, 1]} />
          <meshBasicMaterial color={i % 3 === 0 ? '#ffd27a' : '#9fe3c9'} />
        </mesh>
      ))}
      {links.map(([a, b], i) => (
        <Line key={i} points={[a, b]} color="#bfe9d8" lineWidth={1.2} transparent opacity={0.7} />
      ))}
    </group>
  );
}

/** GardenLayer: miniature orchard trees pop up right on every green canopy circle of the blueprint. */
function SproutBurst() {
  const grad = useMemo(() => getToonGradient(), []);
  const focus = useFocusAmount('garden');
  const refs = useRef<(THREE.Group | null)[]>([]);
  // Exact [cx, cy, radius, canopyColor] from createPermacultureTexture() (1024x720 mapped onto 2.05 x 1.32 plane)
  const trees = useMemo(
    () =>
      (
        [
          [220, 210, 68, '#5f944b'],
          [355, 175, 58, '#74a858'],
          [475, 165, 52, '#528243'],
          [290, 320, 54, '#6ea354'],
          [470, 470, 62, '#5c8f49'],
          [835, 290, 60, '#6aa050'],
          [875, 485, 55, '#588946'],
        ] as const
      ).map(([cx, cy, r, color], i) => ({
        x: (cx / 1024 - 0.5) * 2.05,
        z: (cy / 720 - 0.5) * 1.32,
        scale: r / 58,
        color,
        delay: i * 0.07,
      })),
    [],
  );

  useFrame(({ clock }) => {
    const f = focus.current;
    const t = clock.getElapsedTime();
    refs.current.forEach((g, i) => {
      if (!g) return;
      const tr = trees[i];
      // Staggered pop with a gentle elastic overshoot
      const k = THREE.MathUtils.clamp((f - tr.delay) / 0.38, 0, 1);
      const pop = k === 0 ? 0 : 1 + Math.sin(k * Math.PI) * 0.22;
      g.scale.setScalar(Math.max(0.0001, k * pop * tr.scale));
      g.rotation.z = Math.sin(t * 1.8 + i) * 0.06 * k;
      g.visible = k > 0;
    });
  });

  // Matches the blueprint plane's world transform: island [-2.05, 0, -1.75] + plane [-0.12, 1.058, 0.02], rotY 0.03
  return (
    <group position={[-2.17, 1.06, -1.73]} rotation={[0, 0.03, 0]}>
      {trees.map((tr, i) => (
        <group key={i} ref={(el) => (refs.current[i] = el)} position={[tr.x, 0, tr.z]} visible={false}>
          {/* Slender warm trunk */}
          <mesh position={[0, 0.09, 0]} castShadow>
            <cylinderGeometry args={[0.012, 0.018, 0.18, 8]} />
            <meshToonMaterial color="#7a5334" gradientMap={grad} />
          </mesh>
          {/* Fluffy multi-lobe orchard canopy */}
          <mesh position={[0, 0.21, 0]} castShadow>
            <dodecahedronGeometry args={[0.078, 1]} />
            <meshToonMaterial color={tr.color} gradientMap={grad} />
          </mesh>
          <mesh position={[-0.045, 0.185, 0.03]} castShadow>
            <dodecahedronGeometry args={[0.055, 1]} />
            <meshToonMaterial color="#7bb658" gradientMap={grad} />
          </mesh>
          <mesh position={[0.045, 0.19, -0.025]} castShadow>
            <dodecahedronGeometry args={[0.052, 1]} />
            <meshToonMaterial color="#578b44" gradientMap={grad} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/** Dungeon Tracker: a handful of dice hop up and tumble over the table. */
function DiceTumble() {
  const grad = useMemo(() => getToonGradient(), []);
  const focus = useFocusAmount('dnd');
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const dice = useMemo(
    () => [
      { x: -0.25, z: -0.1, color: '#d44d4d', geo: 'ico' as const },
      { x: 0.1, z: 0.25, color: '#4d79d4', geo: 'oct' as const },
      { x: 0.35, z: -0.2, color: '#e2b04a', geo: 'dod' as const },
      { x: -0.05, z: 0.05, color: '#5aa36b', geo: 'tet' as const },
    ],
    [],
  );

  useFrame(({ clock }) => {
    const f = focus.current;
    const t = clock.getElapsedTime();
    refs.current.forEach((m, i) => {
      if (!m) return;
      const hop = Math.abs(Math.sin(t * 3.2 + i * 1.3));
      m.position.y = 0.92 + f * (0.12 + hop * 0.32);
      m.rotation.set(t * (2.2 + i) * f, t * (1.6 + i * 0.5) * f, 0);
      m.visible = f > 0.03;
      m.scale.setScalar(0.4 + f * 0.6);
    });
  });

  return (
    <group position={[1.95, 0, 1.45]}>
      {dice.map((d, i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)} position={[d.x, 0.92, d.z]} visible={false} castShadow>
          {d.geo === 'ico' && <icosahedronGeometry args={[0.07, 0]} />}
          {d.geo === 'oct' && <octahedronGeometry args={[0.065, 0]} />}
          {d.geo === 'dod' && <dodecahedronGeometry args={[0.065, 0]} />}
          {d.geo === 'tet' && <tetrahedronGeometry args={[0.075, 0]} />}
          <meshToonMaterial color={d.color} gradientMap={grad} />
        </mesh>
      ))}
    </group>
  );
}

/** EV Shortlist: sticky notes peel off the whiteboard and flutter in front of it. */
function NoteFlutter() {
  const grad = useMemo(() => getToonGradient(), []);
  const focus = useFocusAmount('ev');
  const refs = useRef<(THREE.Mesh | null)[]>([]);
  const notes = useMemo(
    () => [
      { x: -0.7, y: 1.85, c: '#ffe27a' },
      { x: -0.25, y: 1.95, c: '#ffb8a8' },
      { x: 0.3, y: 1.8, c: '#b8e3ff' },
      { x: 0.72, y: 1.92, c: '#c8f0b0' },
      { x: 0.05, y: 1.25, c: '#ffe27a' },
    ],
    [],
  );

  useFrame(({ clock }) => {
    const f = focus.current;
    const t = clock.getElapsedTime();
    refs.current.forEach((m, i) => {
      if (!m) return;
      const n = notes[i];
      const k = THREE.MathUtils.clamp((f - i * 0.08) / 0.5, 0, 1);
      m.position.set(n.x + Math.sin(t * 1.4 + i) * 0.06 * k, n.y + 0.1 * k + Math.sin(t * 2 + i) * 0.04 * k, 0.07 + k * 0.32);
      m.rotation.set(Math.sin(t * 3 + i) * 0.35 * k, Math.sin(t * 2.3 + i * 2) * 0.4 * k, Math.sin(t + i) * 0.2 * k);
      m.visible = k > 0;
    });
  });

  return (
    <group position={[2.45, 0, -3.2]} rotation={[0, -0.16, 0]}>
      {notes.map((n, i) => (
        <mesh key={i} ref={(el) => (refs.current[i] = el)} position={[n.x, n.y, 0.07]} visible={false} castShadow>
          <boxGeometry args={[0.2, 0.2, 0.006]} />
          <meshToonMaterial color={n.c} gradientMap={grad} side={THREE.DoubleSide} />
        </mesh>
      ))}
    </group>
  );
}
