import { useMemo, useState } from 'react';
import { Outlines } from '@react-three/drei';
import { StationId } from '../data/stations';
import { Character } from './props/Character';
import { StationWrapper } from './StationWrapper';
import { getToonGradient, INK_OUTLINE } from './toon';

interface StationMennoProps {
  active: boolean;
  showPin: boolean;
  evening: boolean;
  onSelect: (id: StationId) => void;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string) => void;
}

/** Lounge area with Menno (glasses, Japanese man bun + loose hair, beard), armchair, interactive corner floor lamp & second-brain table */
export function StationMenno({
  active,
  showPin,
  evening,
  onSelect,
  onHoverChange,
  onInspectProp,
}: StationMennoProps) {
  const grad = useMemo(() => getToonGradient(), []);
  const [lampOn, setLampOn] = useState(true);
  const [lampHovered, setLampHovered] = useState(false);

  const isLampLit = evening ? lampOn : !lampOn;

  return (
    <group>
      <StationWrapper
        id="me"
        active={active}
        showPin={showPin}
        onSelect={onSelect}
        onHoverChange={onHoverChange}
      >
        <group position={[-2.2, 0, 1.75]}>
          {/* Menno standing with coffee mug — round glasses, sandy-blond Japanese man bun + loose back hair, trimmed beard */}
          <Character
            position={[-0.25, 0, 0.15]}
            rotation={[0, 0.45, 0]}
            shirtColor="#6d9e98"
            pantsColor="#3e4f63"
            hairColor="#9e7b52"
            holdingMug
            hasGlasses
            hasBeard
            hairStyle="japanese-bun"
            scale={1.12}
            bobOffset={0}
          />

          {/* Modern farmhouse linen armchair with draped throw blanket */}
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
            {/* Boho terracotta throw pillow */}
            <mesh position={[0.2, 0.68, -0.18]} rotation={[0.22, -0.25, -0.18]} castShadow>
              <boxGeometry args={[0.38, 0.36, 0.14]} />
              <meshToonMaterial color="#d26c49" gradientMap={grad} />
              <Outlines thickness={0.013} color={INK_OUTLINE} />
            </mesh>
            {/* Cozy knitted sage throw blanket draped over left armrest */}
            <mesh position={[-0.5, 0.54, 0.18]} rotation={[0, 0, 0.12]} castShadow>
              <boxGeometry args={[0.18, 0.46, 0.42]} />
              <meshToonMaterial color="#759469" gradientMap={grad} />
              <Outlines thickness={0.011} color={INK_OUTLINE} />
            </mesh>
          </group>

          {/* Round oak side table with Second-Brain notebooks & tablet */}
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
            {/* Knowledge base notebooks */}
            <mesh position={[-0.1, 0.61, 0.06]} rotation={[0, 0.3, 0]} castShadow>
              <boxGeometry args={[0.28, 0.045, 0.21]} />
              <meshToonMaterial color="#5d8354" gradientMap={grad} />
            </mesh>
            <mesh position={[-0.08, 0.65, 0.04]} rotation={[0, 0.12, 0]} castShadow>
              <boxGeometry args={[0.25, 0.035, 0.19]} />
              <meshToonMaterial color="#f0e4ce" gradientMap={grad} />
            </mesh>
            {/* Resting field tablet on table */}
            <mesh position={[0.14, 0.6, -0.08]} rotation={[0, -0.35, 0]} castShadow>
              <boxGeometry args={[0.22, 0.018, 0.16]} />
              <meshToonMaterial color="#2f2a26" gradientMap={grad} />
            </mesh>
          </group>

          {/* Woven boho jute pouf */}
          <mesh position={[0.35, 0.2, 0.85]} castShadow receiveShadow>
            <cylinderGeometry args={[0.36, 0.38, 0.38, 20]} />
            <meshToonMaterial color="#d2ab74" gradientMap={grad} />
            <Outlines thickness={0.014} color={INK_OUTLINE} />
          </mesh>
        </group>
      </StationWrapper>

      {/* === Interactive Brass & Linen Floor Lamp in Menno's Corner (lights lounge in Dark Mode!) === */}
      <group
        position={[-4.25, 0, 1.35]}
        onClick={(e) => {
          if (!showPin) return;
          e.stopPropagation();
          const next = !lampOn;
          setLampOn(next);
          onInspectProp?.(
            (evening ? next : !next)
              ? '💡 Corner floor lamp switched on — cozy glow!'
              : '💡 Corner floor lamp switched off',
          );
        }}
        onPointerOver={(e) => {
          if (!showPin) return;
          e.stopPropagation();
          setLampHovered(true);
          onHoverChange?.(true, 'Toggle Corner Lamp');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setLampHovered(false);
          onHoverChange?.(false);
        }}
      >
        {/* Brass base */}
        <mesh position={[0, 0.03, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.26, 0.06, 16]} />
          <meshStandardMaterial color="#cfa052" metalness={0.72} roughness={0.32} />
          <Outlines thickness={lampHovered ? 0.022 : 0.012} color={lampHovered ? '#f7d58b' : INK_OUTLINE} />
        </mesh>
        {/* Tall slender brass stem */}
        <mesh position={[0, 0.96, 0]} castShadow>
          <cylinderGeometry args={[0.024, 0.028, 1.86, 10]} />
          <meshStandardMaterial color="#cfa052" metalness={0.72} roughness={0.32} />
        </mesh>
        {/* Warm pleated linen shade */}
        <mesh position={[0, 1.94, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.34, 0.44, 16]} />
          <meshStandardMaterial
            color="#f7ecd6"
            emissive="#ffca78"
            emissiveIntensity={isLampLit ? 1.15 : 0.08}
            roughness={0.85}
          />
          <Outlines thickness={lampHovered ? 0.024 : 0.014} color={lampHovered ? '#ffe29a' : INK_OUTLINE} />
        </mesh>
        {/* Warm light pool illuminating Menno's corner in Evening / Dark mode */}
        {isLampLit && (
          <pointLight
            position={[0.2, 1.75, 0.15]}
            color="#ffcb7a"
            intensity={evening ? 5.2 : 1.4}
            distance={6.8}
            decay={2}
          />
        )}
      </group>
    </group>
  );
}
