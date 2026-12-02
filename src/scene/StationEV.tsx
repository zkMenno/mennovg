import { useMemo } from 'react';
import { Outlines } from '@react-three/drei';
import { StationId } from '../data/stations';
import { createEVMonitorTexture } from './textures';
import { Plant } from './props/Plant';
import { StationWrapper } from './StationWrapper';
import { getToonGradient, INK_OUTLINE } from './toon';

interface StationEVProps {
  active: boolean;
  showPin: boolean;
  evening: boolean;
  onSelect: (id: StationId) => void;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
}

/** Modern farmhouse office corner with oak desk, ultrawide monitor showing EV Shortlist progress, brass lamp & chair */
export function StationEV({
  active,
  showPin,
  evening,
  onSelect,
  onHoverChange,
}: StationEVProps) {
  const grad = useMemo(() => getToonGradient(), []);
  const monitorTex = useMemo(() => createEVMonitorTexture(), []);

  return (
    <StationWrapper
      id="ev"
      active={active}
      showPin={showPin}
      onSelect={onSelect}
      onHoverChange={onHoverChange}
    >
      <group position={[2.45, 0, -2.95]}>
        {/* Modern oak desk top */}
        <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.35, 0.08, 1.05]} />
          <meshToonMaterial color="#c2925e" gradientMap={grad} />
          <Outlines thickness={0.015} color={INK_OUTLINE} />
        </mesh>

        {/* Matte-black steel desk legs */}
        {[-1.02, 1.02].map((x, i) => (
          <group key={i} position={[x, 0.39, 0]}>
            <mesh position={[0, 0, -0.4]} castShadow>
              <boxGeometry args={[0.05, 0.78, 0.05]} />
              <meshToonMaterial color="#2b2927" gradientMap={grad} />
            </mesh>
            <mesh position={[0, 0, 0.4]} castShadow>
              <boxGeometry args={[0.05, 0.78, 0.05]} />
              <meshToonMaterial color="#2b2927" gradientMap={grad} />
            </mesh>
            <mesh position={[0, -0.36, 0]}>
              <boxGeometry args={[0.05, 0.04, 0.85]} />
              <meshToonMaterial color="#2b2927" gradientMap={grad} />
            </mesh>
          </group>
        ))}

        {/* Desk mat */}
        <mesh position={[-0.04, 0.844, 0.16]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.15, 0.48]} />
          <meshToonMaterial color="#3e3936" gradientMap={grad} />
        </mesh>

        {/* Ultrawide PC Monitor displaying EV Shortlist progress */}
        <group position={[0, 1.32, -0.24]}>
          <mesh position={[0, -0.47, 0.04]} castShadow>
            <boxGeometry args={[0.38, 0.025, 0.24]} />
            <meshToonMaterial color="#2f2e2d" gradientMap={grad} />
          </mesh>
          <mesh position={[0, -0.24, -0.04]} castShadow>
            <boxGeometry args={[0.09, 0.46, 0.05]} />
            <meshToonMaterial color="#2f2e2d" gradientMap={grad} />
          </mesh>
          <mesh castShadow>
            <boxGeometry args={[1.38, 0.78, 0.055]} />
            <meshToonMaterial color="#25282c" gradientMap={grad} />
            <Outlines thickness={0.015} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[0, 0, 0.032]}>
            <planeGeometry args={[1.3, 0.7]} />
            <meshStandardMaterial
              map={monitorTex}
              emissiveMap={monitorTex}
              emissive="#ffffff"
              emissiveIntensity={evening ? 0.95 : 0.45}
              roughness={0.22}
            />
          </mesh>
          {evening && (
            <pointLight
              position={[0, 0, 0.55]}
              color="#79d6b3"
              intensity={1.6}
              distance={3.8}
              decay={2}
            />
          )}
        </group>

        {/* Mechanical keyboard & wireless mouse */}
        <mesh position={[-0.1, 0.86, 0.18]} castShadow>
          <boxGeometry args={[0.52, 0.028, 0.18]} />
          <meshToonMaterial color="#f2eadc" gradientMap={grad} />
          <Outlines thickness={0.008} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0.34, 0.858, 0.2]} castShadow>
          <boxGeometry args={[0.09, 0.028, 0.14]} />
          <meshToonMaterial color="#302e2c" gradientMap={grad} />
        </mesh>

        {/* Brass architect desk lamp */}
        <group position={[-0.86, 0.84, -0.18]}>
          <mesh position={[0, 0.02, 0]} castShadow>
            <cylinderGeometry args={[0.11, 0.12, 0.04, 14]} />
            <meshStandardMaterial color="#d1a256" metalness={0.72} roughness={0.32} />
          </mesh>
          <mesh position={[0, 0.26, -0.02]} rotation={[0.15, 0, -0.18]} castShadow>
            <cylinderGeometry args={[0.015, 0.015, 0.48, 8]} />
            <meshStandardMaterial color="#d1a256" metalness={0.72} roughness={0.32} />
          </mesh>
          <mesh position={[0.14, 0.52, 0.04]} rotation={[0.35, 0, -0.65]} castShadow>
            <coneGeometry args={[0.12, 0.18, 14]} />
            <meshStandardMaterial color="#d1a256" metalness={0.7} roughness={0.34} />
          </mesh>
          {evening && (
            <pointLight
              position={[0.2, 0.45, 0.12]}
              color="#ffd28a"
              intensity={3.0}
              distance={4.5}
              decay={2}
            />
          )}
        </group>

        {/* Small potted succulent */}
        <Plant position={[0.88, 0.84, -0.16]} variant="table" scale={0.78} potColor="#efe7da" />

        {/* Mid-century modern office chair */}
        <group position={[0.05, 0, 0.92]} rotation={[0, -0.32, 0]}>
          <mesh position={[0, 0.24, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.035, 0.44, 10]} />
            <meshToonMaterial color="#2e2b29" gradientMap={grad} />
          </mesh>
          {[0, 1.25, 2.5, 3.75, 5.0].map((a, i) => (
            <mesh
              key={i}
              position={[Math.cos(a) * 0.17, 0.05, Math.sin(a) * 0.17]}
              rotation={[0, -a, 0]}
              castShadow
            >
              <boxGeometry args={[0.32, 0.035, 0.04]} />
              <meshToonMaterial color="#2e2b29" gradientMap={grad} />
            </mesh>
          ))}
          <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.56, 0.08, 0.52]} />
            <meshToonMaterial color="#b36c41" gradientMap={grad} />
            <Outlines thickness={0.013} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[0, 0.78, 0.24]} rotation={[0.14, 0, 0]} castShadow>
            <boxGeometry args={[0.54, 0.52, 0.08]} />
            <meshToonMaterial color="#b36c41" gradientMap={grad} />
            <Outlines thickness={0.013} color={INK_OUTLINE} />
          </mesh>
        </group>
      </group>
    </StationWrapper>
  );
}
