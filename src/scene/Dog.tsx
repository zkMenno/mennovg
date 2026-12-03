import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { getToonGradient, INK_OUTLINE } from './toon';
import { HoverGlow } from './props/HoverGlow';

interface DogProps {
  interactive: boolean;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string) => void;
}

const RESPONSES = [
  '🐕 Happy wiggles! The dog leans into the scratch and wags like crazy.',
  '🐕 Woof! A paw lands on your hand: more pets, please.',
  '🐕 The dog flops over for belly rubs.',
  '🐕 A soft boop on the nose, then back to guarding the living room.',
];

/**
 * A golden farm dog lying by the front of the living room. Click to pet:
 * the tail wags fast, it hops up and a heart floats away.
 */
export function Dog({ interactive, onHoverChange, onInspectProp }: DogProps) {
  const grad = useMemo(() => getToonGradient(), []);
  const [hovered, setHovered] = useState(false);
  const petUntil = useRef(0);
  const petCount = useRef(0);
  const bodyRef = useRef<THREE.Group>(null);
  const tailRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const heartRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const now = performance.now();
    const petting = now < petUntil.current;
    const p = petting ? 1 - (petUntil.current - now) / 2200 : 0; // 0 -> 1 during the reaction
    if (tailRef.current) {
      tailRef.current.rotation.y = Math.sin(t * (petting ? 22 : hovered ? 9 : 2.2)) * (petting ? 0.7 : 0.35);
    }
    if (bodyRef.current) {
      // A little hop at the start of a pet, otherwise slow breathing.
      const hop = petting && p < 0.35 ? Math.sin((p / 0.35) * Math.PI) * 0.12 : 0;
      bodyRef.current.position.y = hop + Math.sin(t * 1.6) * 0.006;
    }
    if (headRef.current) {
      const look = hovered || petting ? 0.35 : Math.sin(t * 0.4) * 0.15;
      headRef.current.rotation.y = THREE.MathUtils.lerp(headRef.current.rotation.y, look, 0.08);
      headRef.current.rotation.z = petting ? Math.sin(t * 10) * 0.08 : 0;
    }
    if (heartRef.current) {
      heartRef.current.visible = petting;
      heartRef.current.position.y = 0.75 + p * 0.7;
      heartRef.current.scale.setScalar(petting ? 0.6 + Math.sin(p * Math.PI) * 0.6 : 0.001);
    }
  });

  const fur = '#d9a35e';
  const furDark = '#a8743c';
  const outline = { thickness: hovered ? 0.02 : 0.012, color: hovered ? '#ffe29a' : INK_OUTLINE };

  return (
    <group
      position={[-0.35, 0, 3.35]}
      rotation={[0, 0.9, 0]}
      onClick={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        petUntil.current = performance.now() + 2200;
        onInspectProp?.(RESPONSES[petCount.current++ % RESPONSES.length]);
      }}
      onPointerOver={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        setHovered(true);
        onHoverChange?.(true, 'Pet the Dog');
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        onHoverChange?.(false, 'Pet the Dog');
      }}
    >
      <HoverGlow active={hovered} radius={0.62} y={0.025} lightY={0.75} lightDistance={2.4} offset={[0.08, 0]} />
      <group ref={bodyRef}>
        {/* Body lying down */}
        <mesh position={[0, 0.2, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <capsuleGeometry args={[0.16, 0.42, 8, 14]} />
          <meshToonMaterial color={fur} gradientMap={grad} />
          <Outlines {...outline} />
        </mesh>
        {/* Front legs stretched forward */}
        {[-0.08, 0.08].map((z) => (
          <mesh key={z} position={[0.36, 0.06, z]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <capsuleGeometry args={[0.045, 0.2, 6, 8]} />
            <meshToonMaterial color={fur} gradientMap={grad} />
          </mesh>
        ))}
        {/* Back haunches */}
        <mesh position={[-0.22, 0.17, 0.1]} castShadow>
          <sphereGeometry args={[0.13, 14, 12]} />
          <meshToonMaterial color={fur} gradientMap={grad} />
        </mesh>
        {/* Head */}
        <group ref={headRef} position={[0.33, 0.36, 0]}>
          <mesh castShadow>
            <sphereGeometry args={[0.13, 16, 14]} />
            <meshToonMaterial color={fur} gradientMap={grad} />
            <Outlines {...outline} />
          </mesh>
          {/* Snout */}
          <mesh position={[0.12, -0.03, 0]} castShadow>
            <capsuleGeometry args={[0.06, 0.08, 6, 10]} />
            <meshToonMaterial color="#e8c08a" gradientMap={grad} />
          </mesh>
          <mesh position={[0.2, -0.01, 0]}>
            <sphereGeometry args={[0.028, 10, 8]} />
            <meshToonMaterial color="#2a1f1a" gradientMap={grad} />
          </mesh>
          {/* Eyes */}
          {[-0.055, 0.055].map((z) => (
            <mesh key={z} position={[0.1, 0.04, z]}>
              <sphereGeometry args={[0.016, 8, 8]} />
              <meshToonMaterial color="#1e1612" gradientMap={grad} />
            </mesh>
          ))}
          {/* Floppy ears */}
          {[-1, 1].map((side) => (
            <mesh key={side} position={[-0.02, 0.02, side * 0.12]} rotation={[side * 0.35, 0, -0.2]} castShadow>
              <capsuleGeometry args={[0.04, 0.1, 6, 8]} />
              <meshToonMaterial color={furDark} gradientMap={grad} />
            </mesh>
          ))}
          {/* Red collar */}
          <mesh position={[-0.07, -0.08, 0]} rotation={[0, 0, Math.PI / 2 - 0.4]}>
            <torusGeometry args={[0.1, 0.018, 8, 18]} />
            <meshToonMaterial color="#b8463a" gradientMap={grad} />
          </mesh>
        </group>
        {/* Tail */}
        <group ref={tailRef} position={[-0.36, 0.24, 0]}>
          <mesh position={[-0.12, 0.05, 0]} rotation={[0, 0, 0.9]} castShadow>
            <capsuleGeometry args={[0.03, 0.2, 6, 8]} />
            <meshToonMaterial color={furDark} gradientMap={grad} />
          </mesh>
        </group>
      </group>
      {/* Heart that floats up when petted */}
      <group ref={heartRef} position={[0.3, 0.75, 0]} visible={false}>
        <mesh rotation={[0, 0, Math.PI / 4]} position={[0, 0, 0]}>
          <boxGeometry args={[0.1, 0.1, 0.03]} />
          <meshBasicMaterial color="#e5566a" />
        </mesh>
        {[-0.05, 0.05].map((x) => (
          <mesh key={x} position={[x * 0.7, 0.04, 0]}>
            <sphereGeometry args={[0.052, 12, 10]} />
            <meshBasicMaterial color="#e5566a" />
          </mesh>
        ))}
      </group>
    </group>
  );
}
