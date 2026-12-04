import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { StationId } from '../data/stations';
import { createEVWhiteboardTexture } from './textures';
import { Plant } from './props/Plant';
import { StationWrapper } from './StationWrapper';
import { duskFade, timeState } from './timeOfDay';
import { getToonGradient, INK_OUTLINE } from './toon';

interface StationEVProps {
  active: boolean;
  showPin: boolean;
  duskActive: boolean;
  onSelect: (id: StationId) => void;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
}

/**
 * EV Shortlist Prototyping Corner:
 * Large rolling architectural whiteboard with sketched wireframes & sticky notes,
 * marker tray, wall corkboard with pinned cards, drafting stool & small sketch table.
 */
export function StationEV({
  active,
  showPin,
  duskActive,
  onSelect,
  onHoverChange,
}: StationEVProps) {
  const grad = useMemo(() => getToonGradient(), []);
  const whiteboardTex = useMemo(() => createEVWhiteboardTexture(), []);
  const lightRef = useRef<THREE.PointLight>(null);
  const boardMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const lastHourRef = useRef(Number.NaN);

  useFrame(() => {
    const h = timeState.hours;
    if (Math.abs(h - lastHourRef.current) < 1e-4) return;
    lastHourRef.current = h;
    const fade = duskFade(h, 0.64, 0.88);
    if (lightRef.current) lightRef.current.intensity = fade * 4.2;
    if (boardMatRef.current) boardMatRef.current.emissiveIntensity = 0.05 + fade * 0.22;
  });

  return (
    <StationWrapper
      id="ev"
      active={active}
      showPin={showPin}
      onSelect={onSelect}
      onHoverChange={onHoverChange}
    >
      <group position={[2.45, 0, -2.95]}>
        {/* === Large Rolling Prototyping Whiteboard (EV Shortlist) === */}
        <group position={[0, 0, -0.25]} rotation={[0, -0.16, 0]}>
          {/* Matte-black rolling frame legs */}
          {[-1.08, 1.08].map((x, i) => (
            <group key={i} position={[x, 0, 0]}>
              <mesh position={[0, 1.05, 0]} castShadow>
                <cylinderGeometry args={[0.032, 0.032, 2.05, 10]} />
                <meshToonMaterial color="#2f2d2b" gradientMap={grad} />
              </mesh>
              {/* Horizontal foot bar */}
              <mesh position={[0, 0.06, 0]} castShadow>
                <boxGeometry args={[0.07, 0.055, 0.68]} />
                <meshToonMaterial color="#2f2d2b" gradientMap={grad} />
              </mesh>
            </group>
          ))}
          {/* Lower crossbar */}
          <mesh position={[0, 0.38, 0]}>
            <boxGeometry args={[2.16, 0.045, 0.045]} />
            <meshToonMaterial color="#2f2d2b" gradientMap={grad} />
          </mesh>

          {/* Warm oak-framed whiteboard panel */}
          <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.12, 1.38, 0.07]} />
            <meshToonMaterial color="#b98a57" gradientMap={grad} />
            <Outlines thickness={0.016} color={INK_OUTLINE} />
          </mesh>
          {/* Sketched EV Shortlist dry-erase surface */}
          <mesh position={[0, 1.5, 0.04]}>
            <planeGeometry args={[1.98, 1.24]} />
            <meshStandardMaterial
              ref={boardMatRef}
              map={whiteboardTex}
              emissive="#fff7e6"
              emissiveIntensity={0.05}
              roughness={0.35}
            />
          </mesh>

          {/* Marker tray + colorful dry-erase markers & eraser */}
          <mesh position={[0, 0.8, 0.08]} castShadow>
            <boxGeometry args={[1.65, 0.035, 0.1]} />
            <meshToonMaterial color="#3b3734" gradientMap={grad} />
          </mesh>
          {[
            [-0.45, '#3b9b72'],
            [-0.25, '#cf5d47'],
            [-0.05, '#3b7cb8'],
          ].map(([mx, col], i) => (
            <mesh key={i} position={[mx as number, 0.83, 0.09]} rotation={[0, 0, Math.PI / 2]}>
              <cylinderGeometry args={[0.014, 0.014, 0.14, 8]} />
              <meshToonMaterial color={col as string} gradientMap={grad} />
            </mesh>
          ))}
          <mesh position={[0.45, 0.84, 0.09]}>
            <boxGeometry args={[0.14, 0.045, 0.06]} />
            <meshToonMaterial color="#59504a" gradientMap={grad} />
          </mesh>
        </group>

        {/* === Warm Overhead Picture Light illuminating the Whiteboard in Evening mode === */}
        <group position={[0, 2.55, -0.95]}>
          <mesh castShadow>
            <boxGeometry args={[0.72, 0.06, 0.12]} />
            <meshStandardMaterial color="#cfa052" metalness={0.72} roughness={0.32} />
          </mesh>
          {duskActive && (
            <pointLight
              ref={lightRef}
              position={[0, -0.25, 0.65]}
              color="#ffd694"
              intensity={0}
              distance={5.8}
              decay={2}
            />
          )}
        </group>

        {/* === Small Prototyping Side Stand with Sticky-Note Stack & Plant === */}
        <group position={[-1.45, 0, 0.35]}>
          <mesh position={[0, 0.64, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.36, 0.36, 0.05, 18]} />
            <meshToonMaterial color="#bf905e" gradientMap={grad} />
            <Outlines thickness={0.013} color={INK_OUTLINE} />
          </mesh>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a, i) => (
            <mesh
              key={i}
              position={[Math.cos(a) * 0.18, 0.31, Math.sin(a) * 0.18]}
              castShadow
            >
              <cylinderGeometry args={[0.024, 0.02, 0.62, 8]} />
              <meshToonMaterial color="#87603c" gradientMap={grad} />
            </mesh>
          ))}
          {/* Sticky note pad & prototype notebook */}
          <mesh position={[-0.08, 0.68, 0.06]} rotation={[0, 0.25, 0]}>
            <boxGeometry args={[0.16, 0.035, 0.16]} />
            <meshToonMaterial color="#fde28a" gradientMap={grad} />
          </mesh>
          <Plant position={[0.12, 0.66, -0.08]} variant="table" scale={0.72} potColor="#cf6d49" />
        </group>

        {/* === Wooden Drafting Stool === */}
        <group position={[0.78, 0, 0.72]}>
          <mesh position={[0, 0.62, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.24, 0.22, 0.06, 16]} />
            <meshToonMaterial color="#d2ab74" gradientMap={grad} />
            <Outlines thickness={0.013} color={INK_OUTLINE} />
          </mesh>
          {[
            [-0.14, 0.31, -0.14],
            [0.14, 0.31, -0.14],
            [-0.14, 0.31, 0.14],
            [0.14, 0.31, 0.14],
          ].map((leg, i) => (
            <mesh key={i} position={leg as [number, number, number]} castShadow>
              <cylinderGeometry args={[0.018, 0.015, 0.62, 8]} />
              <meshToonMaterial color="#2e2b29" gradientMap={grad} />
            </mesh>
          ))}
        </group>
      </group>
    </StationWrapper>
  );
}
