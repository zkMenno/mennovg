import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { StationId } from '../data/stations';
import { WalkingMenno } from './WalkingMenno';
import { HoverGlow } from './props/HoverGlow';
import { Plant } from './props/Plant';
import { StationWrapper } from './StationWrapper';
import { createOakBeamTexture, createSecondBrainMonitorTexture } from './textures';
import { soundscape } from './soundscape';
import { duskFade, timeState } from './timeOfDay';
import { getToonGradient, INK_OUTLINE } from './toon';

interface StationMennoProps {
  active: boolean;
  showPin: boolean;
  evening: boolean;
  duskActive: boolean;
  onSelect: (id: StationId) => void;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string) => void;
}

/**
 * Menno's Desk Corner: oak & black-steel desk with Second Brain monitor, brass architect lamp,
 * Menno standing right beside his desk (glasses, Japanese man bun + loose hair, beard),
 * clickable brass floor lamp for dark mode, and the boho pouf (for the sleeping cat!).
 */
export function StationMenno({
  active,
  showPin,
  evening,
  duskActive,
  onSelect,
  onHoverChange,
  onInspectProp,
}: StationMennoProps) {
  const grad = useMemo(() => getToonGradient(), []);
  const oakTex = useMemo(() => createOakBeamTexture(), []);
  const monitorTex = useMemo(() => createSecondBrainMonitorTexture(), []);
  const lampLightRef = useRef<THREE.PointLight>(null);
  const shadeMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const lampFadeRef = useRef(evening ? 1 : 0);
  // null = follow smooth dusk fade; a click overrides until night/day flips.
  const [lampOverride, setLampOverride] = useState<boolean | null>(null);
  const [lampHovered, setLampHovered] = useState(false);
  useEffect(() => setLampOverride(null), [evening]);
  const isLampLit = lampOverride ?? evening;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const target =
      lampOverride !== null ? (lampOverride ? 1 : 0) : duskFade(timeState.hours, 0.48, 0.74);
    lampFadeRef.current = THREE.MathUtils.lerp(lampFadeRef.current, target, 1 - Math.exp(-dt * 5.0));
    const f = lampFadeRef.current;
    if (lampLightRef.current) {
      lampLightRef.current.intensity = f * (lampOverride && !evening ? 1.8 : 5.2);
    }
    if (shadeMatRef.current) {
      const hoverBoost = lampHovered ? 0.42 : 0;
      shadeMatRef.current.emissiveIntensity = 0.08 + f * 1.1 + hoverBoost;
    }
  });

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
          {/* Menno: walks to the station you point at, waves when you point at him */}
          <WalkingMenno origin={[-2.2, 0, 1.75]} />

          {/* === Modern Oak & Black-Steel Desk (moved here near Menno!) === */}
          <group position={[-1.05, 0, -0.15]} rotation={[0, Math.PI / 2, 0]}>
            {/* Desk top with hand-planed oak grain */}
            <mesh position={[0, 0.8, 0]} castShadow receiveShadow>
              <boxGeometry args={[2.25, 0.08, 1.02]} />
              <meshStandardMaterial map={oakTex} color="#d4a672" roughness={0.76} />
              <Outlines thickness={0.015} color={INK_OUTLINE} />
            </mesh>
            {/* Black steel frame legs */}
            {[-0.98, 0.98].map((x, i) => (
              <group key={i} position={[x, 0.39, 0]}>
                <mesh position={[0, 0, -0.38]} castShadow>
                  <boxGeometry args={[0.05, 0.78, 0.05]} />
                  <meshToonMaterial color="#2b2927" gradientMap={grad} />
                </mesh>
                <mesh position={[0, 0, 0.38]} castShadow>
                  <boxGeometry args={[0.05, 0.78, 0.05]} />
                  <meshToonMaterial color="#2b2927" gradientMap={grad} />
                </mesh>
                <mesh position={[0, -0.36, 0]}>
                  <boxGeometry args={[0.05, 0.04, 0.8]} />
                  <meshToonMaterial color="#2b2927" gradientMap={grad} />
                </mesh>
              </group>
            ))}

            {/* Desk mat */}
            <mesh position={[-0.04, 0.844, 0.16]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
              <planeGeometry args={[1.1, 0.46]} />
              <meshToonMaterial color="#3e3936" gradientMap={grad} />
            </mesh>

            {/* Ultrawide Monitor showing Second Brain / Agentic Knowledge Base */}
            <group position={[0, 1.32, -0.22]}>
              <mesh position={[0, -0.47, 0.04]} castShadow>
                <boxGeometry args={[0.38, 0.025, 0.24]} />
                <meshToonMaterial color="#2f2e2d" gradientMap={grad} />
              </mesh>
              <mesh position={[0, -0.24, -0.04]} castShadow>
                <boxGeometry args={[0.09, 0.46, 0.05]} />
                <meshToonMaterial color="#2f2e2d" gradientMap={grad} />
              </mesh>
              <mesh castShadow>
                <boxGeometry args={[1.34, 0.76, 0.055]} />
                <meshToonMaterial color="#25282c" gradientMap={grad} />
                <Outlines thickness={0.015} color={INK_OUTLINE} />
              </mesh>
              <mesh position={[0, 0, 0.032]}>
                <planeGeometry args={[1.26, 0.68]} />
                <meshStandardMaterial
                  map={monitorTex}
                  emissiveMap={monitorTex}
                  emissive="#ffffff"
                  emissiveIntensity={evening ? 0.92 : 0.45}
                  roughness={0.22}
                />
              </mesh>
            </group>

            {/* Keyboard & mouse */}
            <mesh position={[-0.1, 0.86, 0.18]} castShadow>
              <boxGeometry args={[0.5, 0.028, 0.17]} />
              <meshToonMaterial color="#f2eadc" gradientMap={grad} />
              <Outlines thickness={0.008} color={INK_OUTLINE} />
            </mesh>
            <mesh position={[0.32, 0.858, 0.2]} castShadow>
              <boxGeometry args={[0.09, 0.028, 0.14]} />
              <meshToonMaterial color="#302e2c" gradientMap={grad} />
            </mesh>

            {/* Coffee mug on the desk (no longer in Menno's hand) */}
            <group position={[-0.55, 0.84, 0.27]} rotation={[0, 0.5, 0]}>
              <mesh position={[0, 0.06, 0]} castShadow>
                <cylinderGeometry args={[0.058, 0.052, 0.12, 14]} />
                <meshToonMaterial color="#f5ede0" gradientMap={grad} />
                <Outlines thickness={0.01} color={INK_OUTLINE} />
              </mesh>
              <mesh position={[0, 0.113, 0]}>
                <cylinderGeometry args={[0.05, 0.05, 0.012, 12]} />
                <meshToonMaterial color="#4b2f1f" gradientMap={grad} />
              </mesh>
              <mesh position={[0.066, 0.062, 0]} castShadow>
                <torusGeometry args={[0.03, 0.009, 8, 14]} />
                <meshToonMaterial color="#f5ede0" gradientMap={grad} />
              </mesh>
            </group>

            {/* Brass architect desk lamp */}
            <group position={[-0.84, 0.84, -0.16]}>
              <mesh position={[0, 0.02, 0]} castShadow>
                <cylinderGeometry args={[0.1, 0.11, 0.04, 14]} />
                <meshStandardMaterial color="#d1a256" metalness={0.72} roughness={0.32} />
              </mesh>
              <mesh position={[0, 0.26, -0.02]} rotation={[0.15, 0, -0.18]} castShadow>
                <cylinderGeometry args={[0.015, 0.015, 0.46, 8]} />
                <meshStandardMaterial color="#d1a256" metalness={0.72} roughness={0.32} />
              </mesh>
              <mesh position={[0.14, 0.5, 0.04]} rotation={[0.35, 0, -0.65]} castShadow>
                <coneGeometry args={[0.11, 0.17, 14]} />
                <meshStandardMaterial color="#d1a256" metalness={0.7} roughness={0.34} />
              </mesh>
            </group>

            {/* Small desk succulent & notebooks */}
            <Plant position={[0.84, 0.84, -0.16]} variant="table" scale={0.76} potColor="#efe7da" />
            <mesh position={[0.78, 0.86, 0.22]} rotation={[0, -0.25, 0]} castShadow>
              <boxGeometry args={[0.26, 0.04, 0.19]} />
              <meshToonMaterial color="#5d8354" gradientMap={grad} />
            </mesh>

            {/* Mid-century cognac leather desk chair */}
            <group position={[-0.08, 0, 0.88]} rotation={[0, 0.35, 0]}>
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

          {/* Woven boho jute pouf (where the sleeping orange cat curls up) */}
          <mesh position={[0.35, 0.2, 0.85]} castShadow receiveShadow>
            <cylinderGeometry args={[0.36, 0.38, 0.38, 20]} />
            <meshToonMaterial color="#d2ab74" gradientMap={grad} />
            <Outlines thickness={0.014} color={INK_OUTLINE} />
          </mesh>
        </group>
      </StationWrapper>

      {/* === Interactive Brass & Linen Floor Lamp in Menno's Desk Corner === */}
      <group
        position={[-4.25, 0, 2.75]}
        onClick={(e) => {
          if (!showPin) return;
          e.stopPropagation();
          const next = !isLampLit;
          setLampOverride(next);
          soundscape.playSfx('lamp');
          onInspectProp?.(
            next ? '💡 Corner floor lamp on: warm glow over the desk' : '💡 Corner floor lamp off',
          );
        }}
        onPointerOver={(e) => {
          if (!showPin) return;
          e.stopPropagation();
          setLampHovered(true);
          onHoverChange?.(true, isLampLit ? 'Turn Lamp Off' : 'Turn Lamp On');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setLampHovered(false);
          onHoverChange?.(false);
        }}
      >
        <HoverGlow active={lampHovered} radius={0.5} y={0.025} lightY={1.5} lightDistance={2.8} />
        <mesh position={[0, 0.03, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.26, 0.06, 16]} />
          <meshStandardMaterial
            color="#cfa052"
            emissive="#ffdc88"
            emissiveIntensity={lampHovered ? 0.4 : 0}
            metalness={0.72}
            roughness={0.32}
          />
          <Outlines thickness={lampHovered ? 0.032 : 0.012} color={lampHovered ? '#fff0b3' : INK_OUTLINE} />
        </mesh>
        <mesh position={[0, 0.96, 0]} castShadow>
          <cylinderGeometry args={[0.024, 0.028, 1.86, 10]} />
          <meshStandardMaterial
            color="#cfa052"
            emissive="#ffdc88"
            emissiveIntensity={lampHovered ? 0.35 : 0}
            metalness={0.72}
            roughness={0.32}
          />
        </mesh>
        <mesh position={[0, 1.94, 0]} castShadow>
          <cylinderGeometry args={[0.22, 0.34, 0.44, 16]} />
          <meshStandardMaterial
            ref={shadeMatRef}
            color="#f7ecd6"
            emissive="#ffca78"
            emissiveIntensity={0.08}
            roughness={0.85}
          />
          <Outlines thickness={lampHovered ? 0.034 : 0.014} color={lampHovered ? '#fff0b3' : INK_OUTLINE} />
        </mesh>
        {(duskActive || isLampLit) && (
          <pointLight
            ref={lampLightRef}
            position={[0.45, 1.75, -0.35]}
            color="#ffcb7a"
            intensity={0}
            distance={7.0}
            decay={2}
          />
        )}
      </group>
    </group>
  );
}
