import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { getToonGradient, INK_OUTLINE } from '../toon';

interface CharacterProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  shirtColor?: string;
  pantsColor?: string;
  hairColor?: string;
  skinColor?: string;
  seated?: boolean;
  holdingMug?: boolean;
  scale?: number;
  bobOffset?: number;
  hasGlasses?: boolean;
}

/** Stylized cozy Ghibli-inspired figurine character with cel shading & gentle idle motion */
export function Character({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  shirtColor = '#667f60',
  pantsColor = '#3f4f61',
  hairColor = '#5b4331',
  skinColor = '#f2cca8',
  seated = false,
  holdingMug = false,
  scale = 1,
  bobOffset = 0,
  hasGlasses = false,
}: CharacterProps) {
  const grad = useMemo(() => getToonGradient(), []);
  const upperBodyRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (!upperBodyRef.current) return;
    const t = clock.getElapsedTime() + bobOffset;
    upperBodyRef.current.position.y = (seated ? 0.52 : 0.72) + Math.sin(t * 1.8) * 0.012;
    upperBodyRef.current.rotation.z = Math.sin(t * 0.9) * 0.018;
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {seated ? (
        <group>
          <mesh position={[-0.09, 0.44, 0.14]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <capsuleGeometry args={[0.075, 0.22, 6, 10]} />
            <meshToonMaterial color={pantsColor} gradientMap={grad} />
          </mesh>
          <mesh position={[0.09, 0.44, 0.14]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <capsuleGeometry args={[0.075, 0.22, 6, 10]} />
            <meshToonMaterial color={pantsColor} gradientMap={grad} />
          </mesh>
          <mesh position={[-0.09, 0.24, 0.27]} castShadow>
            <capsuleGeometry args={[0.065, 0.24, 6, 10]} />
            <meshToonMaterial color={pantsColor} gradientMap={grad} />
          </mesh>
          <mesh position={[0.09, 0.24, 0.27]} castShadow>
            <capsuleGeometry args={[0.065, 0.24, 6, 10]} />
            <meshToonMaterial color={pantsColor} gradientMap={grad} />
          </mesh>
        </group>
      ) : (
        <group>
          <mesh position={[-0.09, 0.36, 0]} castShadow>
            <capsuleGeometry args={[0.075, 0.46, 6, 10]} />
            <meshToonMaterial color={pantsColor} gradientMap={grad} />
            <Outlines thickness={0.012} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[0.09, 0.36, 0]} castShadow>
            <capsuleGeometry args={[0.075, 0.46, 6, 10]} />
            <meshToonMaterial color={pantsColor} gradientMap={grad} />
            <Outlines thickness={0.012} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[-0.09, 0.05, 0.04]} castShadow>
            <boxGeometry args={[0.12, 0.08, 0.2]} />
            <meshToonMaterial color="#4a392d" gradientMap={grad} />
          </mesh>
          <mesh position={[0.09, 0.05, 0.04]} castShadow>
            <boxGeometry args={[0.12, 0.08, 0.2]} />
            <meshToonMaterial color="#4a392d" gradientMap={grad} />
          </mesh>
        </group>
      )}

      <group ref={upperBodyRef} position={[0, seated ? 0.52 : 0.72, 0]}>
        <mesh position={[0, 0.24, 0]} castShadow>
          <capsuleGeometry args={[0.17, 0.24, 8, 14]} />
          <meshToonMaterial color={shirtColor} gradientMap={grad} />
          <Outlines thickness={0.014} color={INK_OUTLINE} />
        </mesh>

        <mesh
          position={[-0.22, 0.2, seated ? 0.1 : 0]}
          rotation={[seated ? -0.75 : 0.08, 0, 0.22]}
          castShadow
        >
          <capsuleGeometry args={[0.055, 0.26, 6, 10]} />
          <meshToonMaterial color={shirtColor} gradientMap={grad} />
        </mesh>

        <mesh
          position={[0.22, holdingMug ? 0.24 : 0.2, holdingMug ? 0.14 : seated ? 0.1 : 0]}
          rotation={[holdingMug ? -1.05 : seated ? -0.75 : -0.05, 0, -0.22]}
          castShadow
        >
          <capsuleGeometry args={[0.055, 0.26, 6, 10]} />
          <meshToonMaterial color={shirtColor} gradientMap={grad} />
        </mesh>

        {holdingMug && (
          <group position={[0.25, 0.25, 0.29]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.048, 0.044, 0.1, 12]} />
              <meshToonMaterial color="#f5ede0" gradientMap={grad} />
              <Outlines thickness={0.01} color={INK_OUTLINE} />
            </mesh>
            <mesh position={[0, 0.045, 0]}>
              <cylinderGeometry args={[0.04, 0.04, 0.015, 10]} />
              <meshToonMaterial color="#4b2f1f" gradientMap={grad} />
            </mesh>
          </group>
        )}

        <mesh position={[0, 0.59, 0]} castShadow>
          <sphereGeometry args={[0.155, 16, 16]} />
          <meshToonMaterial color={skinColor} gradientMap={grad} />
          <Outlines thickness={0.014} color={INK_OUTLINE} />
        </mesh>

        <mesh position={[0, 0.65, -0.025]} castShadow>
          <sphereGeometry args={[0.162, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
          <meshToonMaterial color={hairColor} gradientMap={grad} />
        </mesh>

        <mesh position={[-0.05, 0.6, 0.138]}>
          <sphereGeometry args={[0.014, 8, 8]} />
          <meshToonMaterial color="#2a221d" gradientMap={grad} />
        </mesh>
        <mesh position={[0.05, 0.6, 0.138]}>
          <sphereGeometry args={[0.014, 8, 8]} />
          <meshToonMaterial color="#2a221d" gradientMap={grad} />
        </mesh>

        {hasGlasses && (
          <group position={[0, 0.6, 0.15]}>
            <mesh position={[-0.052, 0, 0]}>
              <torusGeometry args={[0.032, 0.005, 8, 16]} />
              <meshToonMaterial color="#2c2723" gradientMap={grad} />
            </mesh>
            <mesh position={[0.052, 0, 0]}>
              <torusGeometry args={[0.032, 0.005, 8, 16]} />
              <meshToonMaterial color="#2c2723" gradientMap={grad} />
            </mesh>
            <mesh>
              <boxGeometry args={[0.04, 0.006, 0.006]} />
              <meshToonMaterial color="#2c2723" gradientMap={grad} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}
