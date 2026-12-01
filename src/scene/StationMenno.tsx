import { useMemo } from 'react';
import { Outlines } from '@react-three/drei';
import { StationId } from '../data/stations';
import { Character } from './props/Character';
import { StationWrapper } from './StationWrapper';
import { getToonGradient, INK_OUTLINE } from './toon';

interface StationProps {
  active: boolean;
  showPin: boolean;
  onSelect: (id: StationId) => void;
}

/** Lounge area with Menno figurine, modern linen armchair, terracotta pillow & woven pouf */
export function StationMenno({ active, showPin, onSelect }: StationProps) {
  const grad = useMemo(() => getToonGradient(), []);

  return (
    <StationWrapper id="me" active={active} showPin={showPin} onSelect={onSelect}>
      <group position={[-2.2, 0, 1.75]}>
        {/* Menno standing with coffee mug, facing warmly toward the visitor */}
        <Character
          position={[-0.25, 0, 0.15]}
          rotation={[0, 0.45, 0]}
          shirtColor="#66885b"
          pantsColor="#3e4f63"
          hairColor="#6a4e37"
          holdingMug
          scale={1.12}
          bobOffset={0}
        />

        {/* Modern farmhouse linen armchair */}
        <group position={[-1.25, 0, -0.35]} rotation={[0, 0.52, 0]}>
          {[
            [-0.42, 0.16, -0.38],
            [0.42, 0.16, -0.38],
            [-0.42, 0.16, 0.38],
            [0.42, 0.16, 0.38],
          ].map((pos, i) => (
            <mesh key={i} position={pos as [number, number, number]} castShadow>
              <cylinderGeometry args={[0.035, 0.025, 0.32, 8]} />
              <meshToonMaterial color="#966c44" gradientMap={grad} />
            </mesh>
          ))}
          <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.05, 0.24, 0.96]} />
            <meshToonMaterial color="#efe6d6" gradientMap={grad} />
            <Outlines thickness={0.015} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[0, 0.84, -0.38]} rotation={[-0.12, 0, 0]} castShadow receiveShadow>
            <boxGeometry args={[1.05, 0.72, 0.22]} />
            <meshToonMaterial color="#ebe1cf" gradientMap={grad} />
            <Outlines thickness={0.015} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[-0.48, 0.62, 0]} castShadow>
            <boxGeometry args={[0.14, 0.32, 0.94]} />
            <meshToonMaterial color="#e8ddc9" gradientMap={grad} />
            <Outlines thickness={0.014} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[0.48, 0.62, 0]} castShadow>
            <boxGeometry args={[0.14, 0.32, 0.94]} />
            <meshToonMaterial color="#e8ddc9" gradientMap={grad} />
            <Outlines thickness={0.014} color={INK_OUTLINE} />
          </mesh>
          {/* Boho terracotta accent throw pillow */}
          <mesh position={[0.2, 0.68, -0.18]} rotation={[0.22, -0.25, -0.18]} castShadow>
            <boxGeometry args={[0.38, 0.36, 0.14]} />
            <meshToonMaterial color="#d26c49" gradientMap={grad} />
            <Outlines thickness={0.013} color={INK_OUTLINE} />
          </mesh>
        </group>

        {/* Round oak side table */}
        <group position={[0.58, 0, -0.45]}>
          <mesh position={[0, 0.56, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.42, 0.42, 0.055, 24]} />
            <meshToonMaterial color="#bf905e" gradientMap={grad} />
            <Outlines thickness={0.014} color={INK_OUTLINE} />
          </mesh>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, i) => (
            <mesh
              key={i}
              position={[Math.cos(angle) * 0.22, 0.27, Math.sin(angle) * 0.22]}
              castShadow
            >
              <cylinderGeometry args={[0.028, 0.022, 0.54, 8]} />
              <meshToonMaterial color="#87603c" gradientMap={grad} />
            </mesh>
          ))}
          <mesh position={[-0.08, 0.61, 0.04]} rotation={[0, 0.3, 0]} castShadow>
            <boxGeometry args={[0.28, 0.045, 0.21]} />
            <meshToonMaterial color="#5d8354" gradientMap={grad} />
          </mesh>
          <mesh position={[-0.06, 0.65, 0.02]} rotation={[0, 0.12, 0]} castShadow>
            <boxGeometry args={[0.25, 0.035, 0.19]} />
            <meshToonMaterial color="#f0e4ce" gradientMap={grad} />
          </mesh>
        </group>

        {/* Woven boho jute pouf (where the orange cat sleeps!) */}
        <mesh position={[0.35, 0.2, 0.85]} castShadow receiveShadow>
          <cylinderGeometry args={[0.36, 0.38, 0.38, 20]} />
          <meshToonMaterial color="#d2ab74" gradientMap={grad} />
          <Outlines thickness={0.014} color={INK_OUTLINE} />
        </mesh>
      </group>
    </StationWrapper>
  );
}
