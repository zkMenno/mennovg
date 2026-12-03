import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

interface HoverGlowProps {
  active: boolean;
  /** Outer radius of the ground halo ring. */
  radius?: number;
  /** Local Y height of the ground halo ring (slightly above the floor/surface). */
  y?: number;
  /** Local Y height of the soft warm spotlight that illuminates the hovered prop. */
  lightY?: number;
  /** Tight reach of the hover highlight light. */
  lightDistance?: number;
  /** Optional offset when the prop's visual center isn't at local (0, *, 0). */
  offset?: [number, number];
}

/**
 * Point-and-click hover indicator for interactive props:
 * renders a gently pulsing golden selection ring + soft warm highlight glow so
 * clickable props stand out unmistakably when hovered.
 */
export function HoverGlow({
  active,
  radius = 0.55,
  y = 0.03,
  lightY = 0.85,
  lightDistance = 2.6,
  offset = [0, 0],
}: HoverGlowProps) {
  const ringRef = useRef<THREE.Mesh>(null);
  const discRef = useRef<THREE.Mesh>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const fade = useRef(0);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    fade.current = THREE.MathUtils.lerp(fade.current, active ? 1 : 0, 1 - Math.exp(-dt * 14));
    const f = fade.current;
    const pulse = 1 + Math.sin(clock.getElapsedTime() * 5.2) * 0.05;

    if (ringRef.current) {
      ringRef.current.visible = f > 0.01;
      ringRef.current.scale.setScalar(0.86 + f * 0.14 * pulse);
      const mat = ringRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = f * 0.85;
    }
    if (discRef.current) {
      discRef.current.visible = f > 0.01;
      discRef.current.scale.setScalar(0.86 + f * 0.14 * pulse);
      const mat = discRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = f * 0.22;
    }
    if (lightRef.current) {
      lightRef.current.intensity = f * 2.8;
    }
  });

  return (
    <group position={[offset[0], 0, offset[1]]}>
      <mesh ref={ringRef} position={[0, y, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <ringGeometry args={[radius * 0.78, radius, 32]} />
        <meshBasicMaterial
          color="#ffe394"
          transparent
          opacity={0}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <mesh ref={discRef} position={[0, y - 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
        <circleGeometry args={[radius * 0.78, 32]} />
        <meshBasicMaterial
          color="#ffd875"
          transparent
          opacity={0}
          depthWrite={false}
          side={THREE.DoubleSide}
        />
      </mesh>
      <pointLight
        ref={lightRef}
        position={[0, lightY, 0]}
        color="#ffe6a3"
        intensity={0}
        distance={lightDistance}
        decay={2}
      />
    </group>
  );
}
