import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { duskFade, timeState } from '../timeOfDay';
import { getToonGradient, INK_OUTLINE } from '../toon';

/**
 * Cast-iron wood burner on a slate hearth, flue pipe up to the ceiling and a log basket.
 * The fire always glows behind the glass; as dusk settles it is the first light to warm up.
 */
export function WoodBurner({
  position,
  duskActive,
}: {
  position: [number, number, number];
  duskActive: boolean;
}) {
  const grad = useMemo(() => getToonGradient(), []);
  const fireMat = useRef<THREE.MeshStandardMaterial>(null);
  const lightRef = useRef<THREE.PointLight>(null);
  const iron = '#2b2a2c';

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const fade = duskFade(timeState.hours, 0.28, 0.56);
    const flicker = 0.82 + Math.sin(t * 7.3) * 0.08 + Math.sin(t * 13.1 + 1.7) * 0.06 + Math.sin(t * 2.1) * 0.04;
    if (fireMat.current) fireMat.current.emissiveIntensity = (1.25 + fade * 1.2) * flicker;
    if (lightRef.current) lightRef.current.intensity = fade * 2.6 * flicker;
  });

  return (
    <group position={position}>
      {/* Slate hearth */}
      <mesh position={[0, 0.025, 0.08]} receiveShadow>
        <boxGeometry args={[1.05, 0.05, 0.86]} />
        <meshToonMaterial color="#4a4d52" gradientMap={grad} />
        <Outlines thickness={0.01} color={INK_OUTLINE} />
      </mesh>
      {/* Legs */}
      {[
        [-0.22, -0.15],
        [0.22, -0.15],
        [-0.22, 0.15],
        [0.22, 0.15],
      ].map(([x, z], i) => (
        <mesh key={i} position={[x, 0.1, z]} castShadow>
          <boxGeometry args={[0.05, 0.1, 0.05]} />
          <meshToonMaterial color={iron} gradientMap={grad} />
        </mesh>
      ))}
      {/* Firebox */}
      <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.56, 0.62, 0.44]} />
        <meshToonMaterial color={iron} gradientMap={grad} />
        <Outlines thickness={0.014} color={INK_OUTLINE} />
      </mesh>
      {/* Top plate */}
      <mesh position={[0, 0.79, 0]} castShadow>
        <boxGeometry args={[0.62, 0.04, 0.5]} />
        <meshToonMaterial color="#1f1e20" gradientMap={grad} />
        <Outlines thickness={0.01} color={INK_OUTLINE} />
      </mesh>
      {/* Door frame + glowing fire behind the glass */}
      <mesh position={[0, 0.47, 0.222]}>
        <boxGeometry args={[0.42, 0.4, 0.012]} />
        <meshToonMaterial color="#1a191b" gradientMap={grad} />
      </mesh>
      <mesh position={[0, 0.45, 0.23]}>
        <planeGeometry args={[0.32, 0.28]} />
        <meshStandardMaterial ref={fireMat} color="#3a1606" emissive="#ff7a26" emissiveIntensity={1.3} roughness={1} />
      </mesh>
      {/* Logs inside, silhouetted against the flames */}
      <mesh position={[0, 0.34, 0.235]} rotation={[0, 0, 0.12]}>
        <boxGeometry args={[0.26, 0.035, 0.005]} />
        <meshBasicMaterial color="#1c0d05" />
      </mesh>
      <mesh position={[0.02, 0.37, 0.236]} rotation={[0, 0, -0.18]}>
        <boxGeometry args={[0.22, 0.03, 0.005]} />
        <meshBasicMaterial color="#1c0d05" />
      </mesh>
      {/* Door handle */}
      <mesh position={[0.23, 0.5, 0.245]} castShadow>
        <boxGeometry args={[0.025, 0.11, 0.03]} />
        <meshStandardMaterial color="#b8925a" metalness={0.6} roughness={0.4} />
      </mesh>
      {/* Flue pipe to the ceiling */}
      <mesh position={[0, 2.46, -0.06]} castShadow>
        <cylinderGeometry args={[0.075, 0.075, 3.3, 14]} />
        <meshToonMaterial color={iron} gradientMap={grad} />
        <Outlines thickness={0.01} color={INK_OUTLINE} />
      </mesh>
      <mesh position={[0, 0.83, -0.06]}>
        <cylinderGeometry args={[0.1, 0.1, 0.05, 14]} />
        <meshToonMaterial color="#1f1e20" gradientMap={grad} />
      </mesh>
      {/* Woven log basket */}
      <group position={[0.62, 0, 0.12]}>
        <mesh position={[0, 0.15, 0]} castShadow>
          <cylinderGeometry args={[0.17, 0.14, 0.3, 14, 1, true]} />
          <meshToonMaterial color="#a77b4b" gradientMap={grad} side={THREE.DoubleSide} />
          <Outlines thickness={0.01} color={INK_OUTLINE} />
        </mesh>
        {[
          [-0.05, 0.3, 0, 0.3],
          [0.06, 0.31, 0.04, -0.4],
          [0, 0.34, -0.05, 1.2],
        ].map(([x, y, z, r], i) => (
          <mesh key={i} position={[x, y, z]} rotation={[Math.PI / 2, 0, r]} castShadow>
            <cylinderGeometry args={[0.045, 0.045, 0.34, 8]} />
            <meshToonMaterial color={i === 1 ? '#8a6240' : '#6f4b2e'} gradientMap={grad} />
          </mesh>
        ))}
      </group>
      {duskActive && (
        <pointLight ref={lightRef} position={[0, 0.5, 0.6]} color="#ff9a4a" intensity={0} distance={4.2} decay={2} />
      )}
    </group>
  );
}
