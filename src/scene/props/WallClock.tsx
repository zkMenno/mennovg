import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { PAPER_PALETTE } from '../paperCraft';
import { timeState } from '../timeOfDay';
import { INK_OUTLINE } from '../toon';

interface WallClockProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  radius?: number;
}

const HOUR_TICKS = Array.from({ length: 12 }, (_, i) => {
  const angle = (i / 12) * Math.PI * 2;
  const isQuarter = i % 3 === 0;
  return { i, angle, isQuarter };
});

/**
 * Paper-craft analog wall clock synced live to `timeState.hours`.
 * Layers are stepped by >= 6 mm along local +Z so nothing z-fights at overview distance.
 */
export function WallClock({ position, rotation = [0, 0, 0], radius = 0.34 }: WallClockProps) {
  const hourHandRef = useRef<THREE.Group>(null);
  const minuteHandRef = useRef<THREE.Group>(null);

  useFrame(() => {
    const h = ((timeState.hours % 24) + 24) % 24;
    if (hourHandRef.current) {
      hourHandRef.current.rotation.z = -((h % 12) / 12) * Math.PI * 2;
    }
    if (minuteHandRef.current) {
      minuteHandRef.current.rotation.z = -(h % 1) * Math.PI * 2;
    }
  });

  return (
    <group position={position} rotation={rotation}>
      {/* Warm walnut outer casing */}
      <mesh rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[radius, radius, 0.045, 28]} />
        <meshStandardMaterial color={PAPER_PALETTE.walnut} roughness={0.82} />
        <Outlines thickness={0.013} color={INK_OUTLINE} />
      </mesh>

      {/* Cream linen clock face (+26 mm forward) */}
      <mesh position={[0, 0, 0.026]}>
        <circleGeometry args={[radius * 0.87, 28]} />
        <meshStandardMaterial color={PAPER_PALETTE.linenBright} roughness={0.92} />
      </mesh>

      {/* 12 crisp hour markers (+31 mm) */}
      {HOUR_TICKS.map(({ i, angle, isQuarter }) => {
        const dist = radius * (isQuarter ? 0.68 : 0.72);
        const x = Math.sin(angle) * dist;
        const y = Math.cos(angle) * dist;
        return (
          <mesh key={i} position={[x, y, 0.031]} rotation={[0, 0, -angle]}>
            <boxGeometry args={[isQuarter ? 0.022 : 0.012, isQuarter ? 0.068 : 0.04, 0.004]} />
            <meshBasicMaterial color={isQuarter ? PAPER_PALETTE.terracotta : PAPER_PALETTE.ink} />
          </mesh>
        );
      })}

      {/* Hour hand (+38 mm) */}
      <group ref={hourHandRef} position={[0, 0, 0.038]}>
        <mesh position={[0, radius * 0.24, 0]}>
          <boxGeometry args={[0.024, radius * 0.48, 0.005]} />
          <meshBasicMaterial color={PAPER_PALETTE.ink} />
        </mesh>
      </group>

      {/* Minute hand (+45 mm) */}
      <group ref={minuteHandRef} position={[0, 0, 0.045]}>
        <mesh position={[0, radius * 0.34, 0]}>
          <boxGeometry args={[0.015, radius * 0.68, 0.005]} />
          <meshBasicMaterial color={PAPER_PALETTE.ink} />
        </mesh>
      </group>

      {/* Terracotta center cap (+52 mm) */}
      <mesh position={[0, 0, 0.052]} rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.026, 0.026, 0.01, 14]} />
        <meshStandardMaterial color={PAPER_PALETTE.terracotta} roughness={0.6} />
      </mesh>
    </group>
  );
}
