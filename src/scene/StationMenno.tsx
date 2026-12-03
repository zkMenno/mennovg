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
import type { SceneIconName } from '../components/SceneIcon';

interface StationMennoProps {
  active: boolean;
  showPin: boolean;
  evening: boolean;
  duskActive: boolean;
  onSelect: (id: StationId) => void;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string, icon?: SceneIconName) => void;
}

/**
 * Menno's Studio Workstation: oak & black-steel desk with monitor riser, Second Brain ultrawide,
 * reference tablet, glowing brass architect task lamp, Menno standing right beside his desk,
 * clickable matte-black & brass studio floor lamp, and a rolling oak studio supply cabinet
 * with a sage felt top pad (for the sleeping studio cat!).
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
  const deskBulbMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const lampFadeRef = useRef(evening ? 1 : 0);
  // null = follow smooth dusk fade; a click overrides until night/day flips.
  const [lampOverride, setLampOverride] = useState<boolean | null>(null);
  const [lampHovered, setLampHovered] = useState(false);
  useEffect(() => setLampOverride(null), [evening]);
  const isLampLit = lampOverride ?? evening;

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const dusk = duskFade(timeState.hours, 0.48, 0.74);
    const target = lampOverride !== null ? (lampOverride ? 1 : 0) : dusk;
    lampFadeRef.current = THREE.MathUtils.lerp(lampFadeRef.current, target, 1 - Math.exp(-dt * 5.0));
    const f = lampFadeRef.current;
    if (lampLightRef.current) {
      lampLightRef.current.intensity = f * (lampOverride && !evening ? 1.8 : 5.2);
    }
    if (shadeMatRef.current) {
      const hoverBoost = lampHovered ? 0.42 : 0;
      shadeMatRef.current.emissiveIntensity = 0.08 + f * 1.15 + hoverBoost;
    }
    if (deskBulbMatRef.current) {
      deskBulbMatRef.current.emissiveIntensity = 0.18 + dusk * 1.45;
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
          {/* === Modern Oak & Black-Steel Studio Desk === */}
          <group position={[-1.05, 0, -0.15]} rotation={[0, Math.PI / 2, 0]}>
            {/* Hover/click target = the desk outline only (T-027): an invisible box around the
                desk, monitor and chair, so the Talk to Menno zone no longer swallows Menno himself
                (he walks to other stations), the cabinet, the dog or the cat. */}
            <mesh position={[0, 0.82, 0.12]} userData={{ noHighlight: true, noOcclude: true }}>
              <boxGeometry args={[2.3, 1.64, 1.34]} />
              <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
            </mesh>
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
              <meshToonMaterial color="#36393b" gradientMap={grad} />
            </mesh>

            {/* Oak & matte-black monitor riser shelf */}
            <group position={[0, 0.84, -0.22]}>
              <mesh position={[0, 0.055, 0]} castShadow receiveShadow>
                <boxGeometry args={[0.96, 0.028, 0.28]} />
                <meshStandardMaterial color="#b98a5b" roughness={0.76} />
              </mesh>
              {[-0.42, 0.42].map((rx, idx) => (
                <mesh key={idx} position={[rx, 0.022, 0]} castShadow>
                  <boxGeometry args={[0.032, 0.044, 0.24]} />
                  <meshToonMaterial color="#2b2927" gradientMap={grad} />
                </mesh>
              ))}
            </group>

            {/* Ultrawide Monitor showing Second Brain / Agentic Knowledge Base */}
            <group position={[0, 1.38, -0.22]}>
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

            {/* Angled studio reference tablet / sketchpad on aluminum stand */}
            <group position={[0.72, 0.94, -0.04]} rotation={[0, -0.34, 0]}>
              <mesh position={[0, -0.08, -0.03]} castShadow>
                <boxGeometry args={[0.14, 0.02, 0.14]} />
                <meshStandardMaterial color="#3c4044" metalness={0.5} roughness={0.4} />
              </mesh>
              <mesh rotation={[-0.36, 0, 0]} castShadow>
                <boxGeometry args={[0.24, 0.31, 0.018]} />
                <meshToonMaterial color="#2a2d30" gradientMap={grad} />
                <Outlines thickness={0.008} color={INK_OUTLINE} />
              </mesh>
              <mesh position={[0, 0.004, 0.014]} rotation={[-0.36, 0, 0]}>
                <planeGeometry args={[0.21, 0.27]} />
                <meshStandardMaterial
                  color="#f5efe2"
                  emissive="#f5e6c8"
                  emissiveIntensity={evening ? 0.42 : 0.12}
                  roughness={0.35}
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

            {/* Studio pen & stylus organizer cup */}
            <group position={[-0.79, 0.84, 0.16]}>
              <mesh position={[0, 0.055, 0]} castShadow>
                <cylinderGeometry args={[0.044, 0.04, 0.11, 12]} />
                <meshStandardMaterial color="#3b4246" roughness={0.6} metalness={0.3} />
              </mesh>
              <mesh position={[-0.012, 0.12, 0.008]} rotation={[0.14, 0, 0.12]}>
                <cylinderGeometry args={[0.006, 0.006, 0.15, 6]} />
                <meshStandardMaterial color="#d4a254" roughness={0.4} metalness={0.5} />
              </mesh>
              <mesh position={[0.014, 0.115, -0.01]} rotation={[-0.12, 0, -0.15]}>
                <cylinderGeometry args={[0.006, 0.006, 0.14, 6]} />
                <meshStandardMaterial color="#c86d4d" roughness={0.65} />
              </mesh>
            </group>

            {/* Brass architect desk lamp with warm dusk bulb */}
            <group position={[-0.84, 0.84, -0.18]}>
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
                <meshStandardMaterial color="#2c2b29" metalness={0.4} roughness={0.48} />
              </mesh>
              <mesh position={[0.18, 0.45, 0.06]}>
                <sphereGeometry args={[0.04, 10, 10]} />
                <meshStandardMaterial
                  ref={deskBulbMatRef}
                  color="#fff3d4"
                  emissive="#ffc974"
                  emissiveIntensity={0.18}
                  roughness={0.3}
                />
              </mesh>
            </group>

            {/* Small desk succulent & stacked studio grid notebooks */}
            <Plant position={[0.92, 0.84, -0.26]} variant="table" scale={0.72} potColor="#efe7da" />
            <mesh position={[0.78, 0.858, 0.24]} rotation={[0, -0.22, 0]} castShadow>
              <boxGeometry args={[0.26, 0.032, 0.19]} />
              <meshToonMaterial color="#5d8354" gradientMap={grad} />
            </mesh>
            <mesh position={[0.77, 0.888, 0.23]} rotation={[0, -0.12, 0]} castShadow>
              <boxGeometry args={[0.23, 0.024, 0.17]} />
              <meshToonMaterial color="#e9dec9" gradientMap={grad} />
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

        </group>
      </StationWrapper>

      {/* Not part of the Talk to Menno target: Menno (who walks around the Studio) and the cabinet */}
      <group position={[-2.2, 0, 1.75]}>
          {/* Menno: walks to the station you point at, waves when you point at him */}
          <WalkingMenno origin={[-2.2, 0, 1.75]} />

          {/* Compact oak & steel studio supply cabinet with sage felt top pad (cat naps here!) */}
          <group position={[0.35, 0, 0.85]} rotation={[0, 0.22, 0]}>
            {/* Matte-black caster feet */}
            {[
              [-0.22, 0.03, -0.18],
              [0.22, 0.03, -0.18],
              [-0.22, 0.03, 0.18],
              [0.22, 0.03, 0.18],
            ].map(([cx, cy, cz], idx) => (
              <mesh key={idx} position={[cx, cy, cz]} castShadow>
                <cylinderGeometry args={[0.026, 0.026, 0.06, 8]} />
                <meshToonMaterial color="#2b2a29" gradientMap={grad} />
              </mesh>
            ))}
            {/* Warm birch-oak cabinet carcass */}
            <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.56, 0.32, 0.46]} />
              <meshStandardMaterial color="#cfa574" roughness={0.78} />
              <Outlines thickness={0.013} color={INK_OUTLINE} />
            </mesh>
            {/* Two clean drawer fronts with slim brass pulls */}
            {[0.29, 0.15].map((dy, idx) => (
              <group key={idx} position={[0, dy, 0.236]}>
                <mesh castShadow>
                  <boxGeometry args={[0.5, 0.115, 0.012]} />
                  <meshStandardMaterial color="#dfd1b9" roughness={0.82} />
                </mesh>
                <mesh position={[0, 0.015, 0.014]}>
                  <boxGeometry args={[0.14, 0.018, 0.016]} />
                  <meshStandardMaterial color="#cfa052" metalness={0.72} roughness={0.32} />
                </mesh>
              </group>
            ))}
            {/* Soft sage-felt top cushion pad (top at y = 0.41 for the sleeping cat) */}
            <mesh position={[0, 0.395, 0]} castShadow receiveShadow>
              <boxGeometry args={[0.52, 0.03, 0.42]} />
              <meshToonMaterial color="#708771" gradientMap={grad} />
            </mesh>
          </group>
      </group>

      {/* === Interactive Matte-Black & Brass Studio Architect Floor Lamp === */}
      <group
        position={[-4.25, 0, 2.75]}
        onClick={(e) => {
          if (!showPin) return;
          e.stopPropagation();
          const next = !isLampLit;
          setLampOverride(next);
          soundscape.playSfx('lamp');
          onInspectProp?.(
            next ? 'Studio task floor lamp on: warm glow over the desk' : 'Studio task floor lamp off',
            'solar-charger',
          );
        }}
        onPointerOver={(e) => {
          if (!showPin) return;
          e.stopPropagation();
          setLampHovered(true);
          onHoverChange?.(true, isLampLit ? 'Turn the lamp off' : 'Turn the lamp on');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setLampHovered(false);
          onHoverChange?.(false);
        }}
      >
        <HoverGlow active={lampHovered} radius={0.5} y={0.025} lightY={1.5} lightDistance={2.8} />
        {/* Weighted matte-black studio base */}
        <mesh position={[0, 0.03, 0]} castShadow>
          <cylinderGeometry args={[0.24, 0.26, 0.06, 16]} />
          <meshStandardMaterial
            color="#2b2a29"
            emissive="#ffdc88"
            emissiveIntensity={lampHovered ? 0.35 : 0}
            metalness={0.45}
            roughness={0.45}
          />
          <Outlines thickness={lampHovered ? 0.032 : 0.012} color={lampHovered ? '#fff0b3' : INK_OUTLINE} />
        </mesh>
        {/* Slim matte-black stem with brushed-brass collar */}
        <mesh position={[0, 0.96, 0]} castShadow>
          <cylinderGeometry args={[0.022, 0.026, 1.86, 10]} />
          <meshStandardMaterial
            color="#2b2a29"
            emissive="#ffdc88"
            emissiveIntensity={lampHovered ? 0.25 : 0}
            metalness={0.5}
            roughness={0.42}
          />
        </mesh>
        {/* Brushed brass angled arm joint */}
        <mesh position={[0.12, 1.92, -0.08]} rotation={[0.25, 0.55, -0.58]} castShadow>
          <cylinderGeometry args={[0.018, 0.018, 0.38, 10]} />
          <meshStandardMaterial color="#cfa052" metalness={0.72} roughness={0.32} />
        </mesh>
        {/* Matte-black conical studio task shade with warm glowing interior */}
        <group position={[0.22, 1.96, -0.14]} rotation={[0.22, 0.55, -0.32]}>
          <mesh castShadow>
            <coneGeometry args={[0.24, 0.34, 16]} />
            <meshStandardMaterial
              color="#2b2a29"
              emissive="#ffdc88"
              emissiveIntensity={lampHovered ? 0.3 : 0}
              metalness={0.45}
              roughness={0.42}
            />
            <Outlines thickness={lampHovered ? 0.034 : 0.014} color={lampHovered ? '#fff0b3' : INK_OUTLINE} />
          </mesh>
          <mesh position={[0, -0.14, 0]}>
            <sphereGeometry args={[0.11, 12, 12]} />
            <meshStandardMaterial
              ref={shadeMatRef}
              color="#f8edd8"
              emissive="#ffca78"
              emissiveIntensity={0.08}
              roughness={0.65}
            />
          </mesh>
        </group>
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
