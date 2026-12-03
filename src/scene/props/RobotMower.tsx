import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { PAPER_PALETTE, prefersReducedMotion } from '../paperCraft';
import { INK_OUTLINE } from '../toon';
import { HoverGlow } from './HoverGlow';
import type { SceneIconName } from '../../components/SceneIcon';

/** Lane from just behind the studio out toward the back lake (clear of the orchard standees). */
const FROM = new THREE.Vector2(1.6, -6.2);
const TO = new THREE.Vector2(-7.0, -21.0);
/** Seconds for one trip out and back. */
const CYCLE = 64;
const GROUND_Y = -0.28;

/**
 * Paper-craft robot lawn mower that trundles from the back of the house toward the lake and back,
 * easing in at each end and turning around. Parked at the house end under prefers-reduced-motion.
 */
interface RobotMowerProps {
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string, icon?: SceneIconName) => void;
}

const MOWER_VERB = 'Check the mower';

/** Clicked in order, so the same line never shows twice in a row. */
const MOWER_LINES = [
  'They gave me a frontier model. I mow grass.',
  'Filling my 1M-token context window with grass clippings.',
  'Trained on the whole internet. Deployed to the lawn.',
  'The humanoid in the corner does maths. I specialize in edge cases.',
  'Alignment update: still touching grass.',
];

export function RobotMower({ onHoverChange, onInspectProp }: RobotMowerProps = {}) {
  const lineIndex = useRef(0);
  const [hovered, setHovered] = useState(false);
  const reducedMotion = useMemo(() => prefersReducedMotion(), []);
  const ref = useRef<THREE.Group>(null);
  const bladeRef = useRef<THREE.Mesh>(null);
  const yaw = useRef(0);
  const dir = useMemo(() => TO.clone().sub(FROM), []);
  const outYaw = Math.atan2(dir.x, dir.y);

  useFrame(({ clock }, delta) => {
    const g = ref.current;
    if (!g) return;
    const t = reducedMotion ? 0 : clock.getElapsedTime();
    const phase = (t / CYCLE) * Math.PI * 2;
    const k = (1 - Math.cos(phase)) / 2; // 0 → 1 → 0, slow at both ends
    const goingOut = Math.sin(phase) >= 0;
    g.position.set(FROM.x + dir.x * k, GROUND_Y, FROM.y + dir.y * k);
    const target = goingOut ? outYaw : outYaw + Math.PI;
    // Turn the short way round, smoothly.
    let diff = target - yaw.current;
    diff = Math.atan2(Math.sin(diff), Math.cos(diff));
    yaw.current += diff * Math.min(1, delta * 2.5);
    g.rotation.y = yaw.current;
    if (bladeRef.current && !reducedMotion) bladeRef.current.rotation.y += delta * 9;
  });

  const outline = hovered
    ? { thickness: 0.03, color: '#fff0b3' }
    : { thickness: 0.012, color: INK_OUTLINE };
  return (
    <group
      ref={ref}
      position={[FROM.x, GROUND_Y, FROM.y]}
      onClick={(e) => {
        e.stopPropagation();
        onInspectProp?.(MOWER_LINES[lineIndex.current % MOWER_LINES.length], 'robot-mower');
        lineIndex.current += 1;
      }}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        onHoverChange?.(true, MOWER_VERB);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        onHoverChange?.(false, MOWER_VERB);
      }}
    >
      <HoverGlow active={hovered} radius={0.62} y={0.04} />
      {/* Body: low rounded shell, front is +z */}
      <mesh position={[0, 0.17, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.16, 0.78]} />
        <meshStandardMaterial color={PAPER_PALETTE.sage} roughness={0.85} />
        <Outlines {...outline} />
      </mesh>
      <mesh position={[0, 0.27, -0.04]} castShadow>
        <boxGeometry args={[0.46, 0.06, 0.56]} />
        <meshStandardMaterial color={PAPER_PALETTE.linen} roughness={0.85} />
        <Outlines {...outline} />
      </mesh>
      {/* Lidar puck + status light */}
      <mesh position={[0, 0.34, 0.06]} castShadow>
        <cylinderGeometry args={[0.07, 0.07, 0.07, 14]} />
        <meshStandardMaterial color={PAPER_PALETTE.ink} roughness={0.6} />
      </mesh>
      <mesh position={[0, 0.2, 0.395]}>
        <planeGeometry args={[0.18, 0.04]} />
        <meshStandardMaterial color="#d8f1f6" emissive={PAPER_PALETTE.lakeLight} emissiveIntensity={1.1} />
      </mesh>
      {/* Wheels: big at the back, small at the front */}
      {[
        [-0.3, 0.11, -0.22, 0.11],
        [0.3, 0.11, -0.22, 0.11],
        [-0.24, 0.06, 0.28, 0.06],
        [0.24, 0.06, 0.28, 0.06],
      ].map(([x, y, z, r]) => (
        <mesh key={`${x}-${z}`} position={[x, y, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[r, r, 0.07, 12]} />
          <meshStandardMaterial color={PAPER_PALETTE.ink} roughness={0.8} />
        </mesh>
      ))}
      {/* Spinning cutter disc just under the body (peeks out at the sides) */}
      <mesh ref={bladeRef} position={[0, 0.05, 0.02]}>
        <cylinderGeometry args={[0.2, 0.2, 0.01, 6]} />
        <meshStandardMaterial color="#9a9187" roughness={0.5} metalness={0.4} />
      </mesh>
    </group>
  );
}
