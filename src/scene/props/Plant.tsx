import { useMemo } from 'react';
import { Outlines } from '@react-three/drei';
import { getToonGradient, INK_OUTLINE } from '../toon';

interface PlantProps {
  position?: [number, number, number];
  scale?: number;
  variant?: 'floor' | 'table' | 'trailing';
  potColor?: string;
}

export function Plant({
  position = [0, 0, 0],
  scale = 1,
  variant = 'floor',
  potColor = '#cf6d49',
}: PlantProps) {
  const grad = useMemo(() => getToonGradient(), []);
  const leaves = useMemo(() => {
    if (variant === 'table') {
      return [
        { pos: [0, 0.24, 0] as [number, number, number], rot: [0.3, 0, 0.2] as [number, number, number], s: 0.12 },
        { pos: [0.06, 0.22, 0.04] as [number, number, number], rot: [-0.4, 1.1, 0.3] as [number, number, number], s: 0.11 },
        { pos: [-0.06, 0.23, -0.03] as [number, number, number], rot: [0.2, 2.3, -0.35] as [number, number, number], s: 0.11 },
        { pos: [0.02, 0.26, -0.05] as [number, number, number], rot: [-0.25, 3.8, 0.2] as [number, number, number], s: 0.1 },
        { pos: [-0.04, 0.22, 0.06] as [number, number, number], rot: [0.35, 5.0, -0.25] as [number, number, number], s: 0.1 },
      ];
    }
    return [
      { pos: [0, 0.85, 0] as [number, number, number], rot: [0.25, 0.2, 0.15] as [number, number, number], s: 0.32 },
      { pos: [0.24, 0.72, 0.12] as [number, number, number], rot: [0.55, 1.0, -0.2] as [number, number, number], s: 0.28 },
      { pos: [-0.22, 0.78, 0.16] as [number, number, number], rot: [0.45, 2.2, 0.25] as [number, number, number], s: 0.3 },
      { pos: [-0.18, 0.68, -0.2] as [number, number, number], rot: [-0.5, 3.4, -0.2] as [number, number, number], s: 0.27 },
      { pos: [0.2, 0.66, -0.18] as [number, number, number], rot: [-0.45, 4.7, 0.25] as [number, number, number], s: 0.26 },
      { pos: [0.05, 1.02, -0.04] as [number, number, number], rot: [0.1, 0.9, -0.1] as [number, number, number], s: 0.24 },
    ];
  }, [variant]);

  if (variant === 'table') {
    return (
      <group position={position} scale={scale}>
        <mesh position={[0, 0.09, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.11, 0.08, 0.18, 14]} />
          <meshToonMaterial color={potColor} gradientMap={grad} />
          <Outlines thickness={0.012} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0, 0.17, 0]}>
          <cylinderGeometry args={[0.095, 0.095, 0.02, 12]} />
          <meshToonMaterial color="#59402f" gradientMap={grad} />
        </mesh>
        {leaves.map((leaf, i) => (
          <mesh key={i} position={leaf.pos} rotation={leaf.rot} castShadow>
            <dodecahedronGeometry args={[leaf.s, 0]} />
            <meshToonMaterial color={i % 2 === 0 ? '#5ea045' : '#7cb852'} gradientMap={grad} />
          </mesh>
        ))}
      </group>
    );
  }

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.28, 0.21, 0.48, 18]} />
        <meshToonMaterial color={potColor} gradientMap={grad} />
        <Outlines thickness={0.016} color={INK_OUTLINE} />
      </mesh>
      <mesh position={[0, 0.46, 0]} castShadow>
        <cylinderGeometry args={[0.3, 0.29, 0.06, 18]} />
        <meshToonMaterial color={potColor} gradientMap={grad} />
      </mesh>
      <mesh position={[0, 0.46, 0]}>
        <cylinderGeometry args={[0.26, 0.26, 0.03, 16]} />
        <meshToonMaterial color="#59402f" gradientMap={grad} />
      </mesh>
      <mesh position={[0, 0.66, 0]} rotation={[0.06, 0, -0.08]} castShadow>
        <cylinderGeometry args={[0.022, 0.035, 0.45, 8]} />
        <meshToonMaterial color="#6e5038" gradientMap={grad} />
      </mesh>
      {leaves.map((leaf, i) => (
        <mesh key={i} position={leaf.pos} rotation={leaf.rot} scale={[1.1, 0.48, 1.35]} castShadow>
          <dodecahedronGeometry args={[leaf.s, 0]} />
          <meshToonMaterial color={i % 2 === 0 ? '#559642' : '#78b44f'} gradientMap={grad} />
          <Outlines thickness={0.014} color={INK_OUTLINE} />
        </mesh>
      ))}
    </group>
  );
}
