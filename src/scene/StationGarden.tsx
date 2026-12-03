import { useMemo } from 'react';
import { Outlines } from '@react-three/drei';
import { StationId } from '../data/stations';
import { createPermacultureTexture } from './textures';
import { Plant } from './props/Plant';
import { StationWrapper } from './StationWrapper';
import { getToonGradient, INK_OUTLINE } from './toon';

interface StationGardenProps {
  active: boolean;
  showPin: boolean;
  evening: boolean;
  onSelect: (id: StationId) => void;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
}

/** Farmhouse butcher-block kitchen island with a large unrolled permaculture design sheet */
export function StationGarden({
  active,
  showPin,
  evening,
  onSelect,
  onHoverChange,
}: StationGardenProps) {
  const grad = useMemo(() => getToonGradient(), []);
  const permacultureTex = useMemo(() => createPermacultureTexture(), []);

  return (
    <StationWrapper
      id="garden"
      active={active}
      showPin={showPin}
      onSelect={onSelect}
      onHoverChange={onHoverChange}
    >
      <group position={[-2.05, 0, -1.75]}>
        {/* Cream painted shiplap island base */}
        <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.85, 0.96, 1.48]} />
          <meshToonMaterial color="#f4ede0" gradientMap={grad} />
          <Outlines thickness={0.016} color={INK_OUTLINE} />
        </mesh>

        {/* Recessed farmhouse cabinet panels on front */}
        {[-0.9, 0, 0.9].map((x, idx) => (
          <group key={idx} position={[x, 0.5, 0.75]}>
            <mesh>
              <boxGeometry args={[0.74, 0.68, 0.03]} />
              <meshToonMaterial color="#e8decb" gradientMap={grad} />
            </mesh>
            <mesh position={[0, 0.22, 0.03]}>
              <boxGeometry args={[0.16, 0.025, 0.03]} />
              <meshToonMaterial color="#2b2826" gradientMap={grad} />
            </mesh>
          </group>
        ))}

        {/* Thick butcher-block oak countertop with overhang */}
        <mesh position={[0, 1.0, 0.04]} castShadow receiveShadow>
          <boxGeometry args={[3.1, 0.1, 1.72]} />
          <meshToonMaterial color="#c49460" gradientMap={grad} />
          <Outlines thickness={0.016} color={INK_OUTLINE} />
        </mesh>

        {/* Big unrolled permaculture design sheet (GardenLayer) */}
        <mesh
          position={[-0.12, 1.058, 0.02]}
          rotation={[-Math.PI / 2, 0, 0.03]}
          receiveShadow
        >
          <planeGeometry args={[2.05, 1.32]} />
          <meshToonMaterial map={permacultureTex} gradientMap={grad} />
        </mesh>

        {/* Rolled blueprint edge / paper curl */}
        <mesh position={[-1.14, 1.08, 0.05]} rotation={[Math.PI / 2, 0, 0.03]} castShadow>
          <cylinderGeometry args={[0.04, 0.04, 1.32, 12]} />
          <meshToonMaterial color="#f4ebda" gradientMap={grad} />
          <Outlines thickness={0.01} color={INK_OUTLINE} />
        </mesh>

        {/* Brass drafting ruler (tucked neatly along the bottom-left edge, clear of the logo) */}
        <mesh position={[-0.58, 1.066, 0.56]} rotation={[0, 0.08, 0]} castShadow>
          <boxGeometry args={[0.62, 0.012, 0.055]} />
          <meshStandardMaterial color="#d1a256" metalness={0.7} roughness={0.32} />
        </mesh>

        {/* Terracotta cup with colored drafting pencils */}
        <group position={[1.15, 1.05, -0.38]}>
          <mesh position={[0, 0.08, 0]} castShadow>
            <cylinderGeometry args={[0.065, 0.055, 0.16, 12]} />
            <meshToonMaterial color="#cf6d49" gradientMap={grad} />
            <Outlines thickness={0.01} color={INK_OUTLINE} />
          </mesh>
          {[
            { pos: [-0.02, 0.16, 0.01], rot: [0.15, 0, 0.18], color: '#5f9a4b' },
            { pos: [0.02, 0.17, -0.01], rot: [-0.12, 0, -0.2], color: '#cf6d49' },
            { pos: [0.0, 0.165, 0.02], rot: [0.2, 0, -0.06], color: '#4c92ad' },
          ].map((p, i) => (
            <mesh
              key={i}
              position={p.pos as [number, number, number]}
              rotation={p.rot as [number, number, number]}
              castShadow
            >
              <cylinderGeometry args={[0.008, 0.008, 0.22, 6]} />
              <meshToonMaterial color={p.color} gradientMap={grad} />
            </mesh>
          ))}
        </group>

        {/* Small potted herb on the corner of the island */}
        <Plant position={[1.2, 1.05, 0.36]} variant="table" scale={0.92} potColor="#cf7854" />

        {/* Two modern farmhouse bar stools with rattan seats */}
        {[-0.72, 0.72].map((x, i) => (
          <group key={i} position={[x, 0, 1.06]}>
            <mesh position={[0, 0.68, 0]} castShadow receiveShadow>
              <cylinderGeometry args={[0.24, 0.22, 0.06, 18]} />
              <meshToonMaterial color="#d4ae76" gradientMap={grad} />
              <Outlines thickness={0.013} color={INK_OUTLINE} />
            </mesh>
            {[
              [-0.14, 0.34, -0.14],
              [0.14, 0.34, -0.14],
              [-0.14, 0.34, 0.14],
              [0.14, 0.34, 0.14],
            ].map((leg, j) => (
              <mesh key={j} position={leg as [number, number, number]} castShadow>
                <cylinderGeometry args={[0.018, 0.015, 0.68, 8]} />
                <meshToonMaterial color="#2e2b29" gradientMap={grad} />
              </mesh>
            ))}
          </group>
        ))}

        {/* Two matte-black modern dome pendant lights */}
        {[-0.75, 0.75].map((x, idx) => (
          <group key={idx} position={[x, 2.95, 0]}>
            <mesh position={[0, 0.65, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 1.3, 8]} />
              <meshToonMaterial color="#2a2725" gradientMap={grad} />
            </mesh>
            <mesh castShadow>
              <coneGeometry args={[0.26, 0.22, 18, 1, true]} />
              <meshToonMaterial color="#2e2b29" gradientMap={grad} side={2} />
            </mesh>
            <mesh position={[0, -0.04, 0]}>
              <sphereGeometry args={[0.065, 12, 12]} />
              <meshStandardMaterial
                color="#fff3d1"
                emissive="#ffca72"
                emissiveIntensity={evening ? 2.4 : 0.7}
              />
            </mesh>
          </group>
        ))}

        <pointLight
          position={[0, 2.65, 0]}
          color="#ffcb7d"
          intensity={evening ? 4.5 : 0}
          distance={7}
          decay={2}
        />
      </group>
    </StationWrapper>
  );
}
