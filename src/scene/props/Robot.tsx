import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { PAPER_PALETTE, prefersReducedMotion } from '../paperCraft';
import { INK_OUTLINE } from '../toon';
import { soundEffects } from '../soundEffects';
import { HoverGlow } from './HoverGlow';
import { nextPropLine } from '../../data/propLines';
import type { SceneIconName } from '../../components/SceneIcon';

interface RobotProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  interactive?: boolean;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string, icon?: SceneIconName) => void;
}

const SHELL = '#EFE6D6';
const JOINT = '#4A4038';

/**
 * Paper-craft humanoid helper robot standing in the studio corner behind the kitchen island.
 * Cream shell panels, dark joints, a lake-blue visor with glowing eyes and a sage chest light.
 * Idles with a slow head scan and blink (still under prefers-reduced-motion).
 */
export function Robot({ position, rotation = [0, 0.7, 0], interactive = true, onHoverChange, onInspectProp }: RobotProps) {
  const reducedMotion = useMemo(() => prefersReducedMotion(), []);
  const [hovered, setHovered] = useState(false);
  const headRef = useRef<THREE.Group>(null);
  const eyesRef = useRef<THREE.Group>(null);
  const armRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    if (headRef.current) headRef.current.rotation.y = Math.sin(t * 0.35) * 0.45 + (hovered ? 0.25 : 0);
    if (eyesRef.current) eyesRef.current.scale.y = (t % 5.2) < 0.12 ? 0.15 : 1;
    if (armRef.current) armRef.current.rotation.x = hovered ? -1.9 + Math.sin(t * 6) * 0.25 : -0.08;
  });

  const outline = { thickness: hovered ? 0.024 : 0.012, color: hovered ? '#F0C869' : INK_OUTLINE };
  const shell = <meshStandardMaterial color={SHELL} roughness={0.85} />;
  const joint = <meshStandardMaterial color={JOINT} roughness={0.7} metalness={0.15} />;

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        soundEffects.play('robot');
        onInspectProp?.(nextPropLine('robot'), 'humanoid-robot');
      }}
      onPointerOver={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        setHovered(true);
        onHoverChange?.(true, 'Wave at the robot');
      }}
      onPointerOut={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        setHovered(false);
        onHoverChange?.(false);
      }}
    >
      <HoverGlow active={hovered && interactive} radius={0.55} y={0.03} lightY={1.4} lightDistance={3} />

      {/* Feet + legs */}
      {[-0.13, 0.13].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 0.05, 0.04]} castShadow>
            <boxGeometry args={[0.16, 0.1, 0.26]} />
            {joint}
          </mesh>
          <mesh position={[0, 0.34, 0]} castShadow>
            <capsuleGeometry args={[0.07, 0.36, 4, 10]} />
            {shell}
            <Outlines {...outline} />
          </mesh>
          <mesh position={[0, 0.58, 0]}>
            <sphereGeometry args={[0.075, 10, 8]} />
            {joint}
          </mesh>
          <mesh position={[0, 0.8, 0]} castShadow>
            <capsuleGeometry args={[0.08, 0.3, 4, 10]} />
            {shell}
            <Outlines {...outline} />
          </mesh>
        </group>
      ))}

      {/* Hips + torso */}
      <mesh position={[0, 1.02, 0]} castShadow>
        <boxGeometry args={[0.42, 0.14, 0.24]} />
        {joint}
      </mesh>
      <mesh position={[0, 1.33, 0]} castShadow receiveShadow>
        <capsuleGeometry args={[0.2, 0.26, 4, 14]} />
        {shell}
        <Outlines {...outline} />
      </mesh>
      {/* Chest light */}
      <mesh position={[0, 1.4, 0.2]}>
        <circleGeometry args={[0.045, 16]} />
        <meshStandardMaterial color={PAPER_PALETTE.sageLight} emissive={PAPER_PALETTE.sageLight} emissiveIntensity={0.9} />
      </mesh>

      {/* Arms (right arm waves when hovered) */}
      {[-1, 1].map((side) => (
        <group key={side} ref={side === 1 ? armRef : undefined} position={[side * 0.29, 1.52, 0]}>
          <mesh>
            <sphereGeometry args={[0.07, 10, 8]} />
            {joint}
          </mesh>
          <mesh position={[side * 0.02, -0.22, 0]} castShadow>
            <capsuleGeometry args={[0.055, 0.28, 4, 10]} />
            {shell}
            <Outlines {...outline} />
          </mesh>
          <mesh position={[side * 0.03, -0.46, 0.02]} castShadow>
            <capsuleGeometry args={[0.05, 0.2, 4, 10]} />
            {joint}
          </mesh>
        </group>
      ))}

      {/* Neck + head */}
      <mesh position={[0, 1.68, 0]}>
        <cylinderGeometry args={[0.05, 0.06, 0.08, 10]} />
        {joint}
      </mesh>
      <group ref={headRef} position={[0, 1.82, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.3, 0.24, 0.26]} />
          {shell}
          <Outlines {...outline} />
        </mesh>
        {/* Visor */}
        <mesh position={[0, 0.01, 0.135]}>
          <boxGeometry args={[0.24, 0.11, 0.012]} />
          <meshStandardMaterial color={PAPER_PALETTE.lake} roughness={0.35} />
        </mesh>
        <group ref={eyesRef} position={[0, 0.01, 0.145]}>
          {[-0.055, 0.055].map((x) => (
            <mesh key={x} position={[x, 0, 0]}>
              <circleGeometry args={[0.022, 12]} />
              <meshStandardMaterial color="#d8f1f6" emissive="#9CC4D0" emissiveIntensity={1.3} />
            </mesh>
          ))}
        </group>
        {/* Antenna */}
        <mesh position={[0, 0.17, 0]}>
          <cylinderGeometry args={[0.008, 0.008, 0.12, 6]} />
          {joint}
        </mesh>
        <mesh position={[0, 0.24, 0]}>
          <sphereGeometry args={[0.025, 10, 8]} />
          <meshStandardMaterial color={PAPER_PALETTE.terracotta} emissive={PAPER_PALETTE.terracotta} emissiveIntensity={0.6} />
        </mesh>
      </group>
    </group>
  );
}
