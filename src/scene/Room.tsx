import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import {
  createBohoRugTexture,
  createBotanicalArtTexture,
  createOakBeamTexture,
  createPlasterWallTexture,
  createShiplapTexture,
  createWoodFloorTexture,
} from './textures';
import { Plant } from './props/Plant';
import { WoodBurner } from './props/WoodBurner';
import { WallClock } from './props/WallClock';
import { CodingTv } from './props/CodingTv';
import { nightFactor, timeState } from './timeOfDay';
import { INK_OUTLINE } from './toon';

const WIN_DAY = new THREE.Color('#fff6e0');
const WIN_DUSK = new THREE.Color('#ffbe78');
const WIN_NIGHT = new THREE.Color('#24344d');
const WIN_EM_DAY = new THREE.Color('#ffecd0');
const WIN_EM_DUSK = new THREE.Color('#ffaa5c');
const WIN_EM_NIGHT = new THREE.Color('#1c2a42');

interface RoomProps {
  evening: boolean;
  duskActive: boolean;
  interactive?: boolean;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string) => void;
}

export function Room({ evening, duskActive, interactive = true, onHoverChange, onInspectProp }: RoomProps) {
  const woodFloorTex = useMemo(() => createWoodFloorTexture(), []);
  const bohoRugTex = useMemo(() => createBohoRugTexture(), []);
  const botanicalTex = useMemo(() => createBotanicalArtTexture(), []);
  const plasterTex = useMemo(() => createPlasterWallTexture(), []);
  const shiplapTex = useMemo(() => createShiplapTexture(), []);
  const oakBeamTex = useMemo(() => createOakBeamTexture(), []);
  const windowGlassRef = useRef<THREE.MeshStandardMaterial>(null);

  useFrame(() => {
    const mat = windowGlassRef.current;
    if (!mat) return;
    const t = nightFactor(timeState.hours);
    if (t < 0.5) {
      const k = t * 2;
      mat.color.copy(WIN_DAY).lerp(WIN_DUSK, k);
      mat.emissive.copy(WIN_EM_DAY).lerp(WIN_EM_DUSK, k);
    } else {
      const k = (t - 0.5) * 2;
      mat.color.copy(WIN_DUSK).lerp(WIN_NIGHT, k);
      mat.emissive.copy(WIN_EM_DUSK).lerp(WIN_EM_NIGHT, k);
    }
    mat.emissiveIntensity = THREE.MathUtils.lerp(0.85, 0.48, t);
  });

  return (
    <group>
      {/* Main architectural floor slab (11.2 x 9.2) */}
      <mesh position={[0, -0.15, 0]} receiveShadow>
        <boxGeometry args={[11.4, 0.3, 9.4]} />
        <meshStandardMaterial map={oakBeamTex} color="#8a5e3c" roughness={0.86} />
        <Outlines thickness={0.015} color={INK_OUTLINE} />
      </mesh>
      <mesh position={[0, 0.005, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[11.2, 9.2]} />
        <meshStandardMaterial map={woodFloorTex} roughness={0.82} metalness={0.04} />
      </mesh>

      {/* Back wall (z = -4.6) — warm hand-troweled butter-cream plaster */}
      <mesh position={[0, 2.2, -4.72]} receiveShadow castShadow>
        <boxGeometry args={[11.4, 4.4, 0.24]} />
        <meshStandardMaterial map={plasterTex} color="#fbf5e8" roughness={0.94} />
        <Outlines thickness={0.016} color={INK_OUTLINE} />
      </mesh>
      {/* Back wall farmhouse shiplap wainscoting */}
      <mesh position={[0, 0.65, -4.58]} receiveShadow>
        <boxGeometry args={[11.2, 1.3, 0.04]} />
        <meshStandardMaterial map={shiplapTex} roughness={0.88} />
      </mesh>
      <mesh position={[0, 1.31, -4.56]} castShadow receiveShadow>
        <boxGeometry args={[11.2, 0.06, 0.08]} />
        <meshStandardMaterial color="#e4d6bc" roughness={0.82} />
      </mesh>

      {/* Left wall (x = -5.6) — warm hand-troweled butter-cream plaster */}
      <mesh position={[-5.72, 2.2, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.24, 4.4, 9.4]} />
        <meshStandardMaterial map={plasterTex} color="#f5ecd9" roughness={0.94} />
        <Outlines thickness={0.016} color={INK_OUTLINE} />
      </mesh>
      {/* Left wall shiplap wainscoting */}
      <mesh position={[-5.58, 0.65, 0]} receiveShadow>
        <boxGeometry args={[0.04, 1.3, 9.2]} />
        <meshStandardMaterial map={shiplapTex} color="#f4ebda" roughness={0.88} />
      </mesh>
      <mesh position={[-5.56, 1.31, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.08, 0.06, 9.2]} />
        <meshStandardMaterial color="#dfd1b8" roughness={0.82} />
      </mesh>

      {/* Exposed hand-planed farmhouse oak ceiling beams */}
      <mesh position={[0, 4.18, -4.38]} castShadow receiveShadow>
        <boxGeometry args={[11.3, 0.28, 0.34]} />
        <meshStandardMaterial map={oakBeamTex} roughness={0.84} />
        <Outlines thickness={0.014} color={INK_OUTLINE} />
      </mesh>
      <mesh position={[-5.42, 4.18, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.34, 0.28, 9.3]} />
        <meshStandardMaterial map={oakBeamTex} roughness={0.84} />
        <Outlines thickness={0.014} color={INK_OUTLINE} />
      </mesh>

      {/* Matte-black industrial-farmhouse window on left wall */}
      <group position={[-5.58, 2.55, 0.6]}>
        {/* Outer black steel frame */}
        <mesh>
          <boxGeometry args={[0.08, 2.0, 2.7]} />
          <meshStandardMaterial color="#272524" roughness={0.55} metalness={0.35} />
        </mesh>
        {/* Glowing window glass (smoothly shifts Day -> Golden Sunset -> Night) */}
        <mesh position={[0.03, 0, 0]}>
          <boxGeometry args={[0.03, 1.84, 2.54]} />
          <meshStandardMaterial
            ref={windowGlassRef}
            color="#fff6e0"
            emissive="#ffecd0"
            emissiveIntensity={0.85}
            roughness={0.2}
          />
        </mesh>
        {/* Window muntin bars */}
        <mesh position={[0.05, 0, 0]}>
          <boxGeometry args={[0.04, 1.9, 0.05]} />
          <meshStandardMaterial color="#272524" roughness={0.55} metalness={0.35} />
        </mesh>
        <mesh position={[0.05, 0, -0.84]}>
          <boxGeometry args={[0.04, 1.9, 0.04]} />
          <meshStandardMaterial color="#272524" roughness={0.55} metalness={0.35} />
        </mesh>
        <mesh position={[0.05, 0, 0.84]}>
          <boxGeometry args={[0.04, 1.9, 0.04]} />
          <meshStandardMaterial color="#272524" roughness={0.55} metalness={0.35} />
        </mesh>
        <mesh position={[0.05, 0.06, 0]}>
          <boxGeometry args={[0.04, 0.05, 2.6]} />
          <meshStandardMaterial color="#272524" roughness={0.55} metalness={0.35} />
        </mesh>
        {/* Warm oak windowsill */}
        <mesh position={[0.1, -1.03, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.24, 0.07, 2.86]} />
          <meshStandardMaterial color="#9f7852" roughness={0.78} />
        </mesh>
        {/* Little terracotta pot on the windowsill */}
        <Plant position={[0.1, -0.99, 0.82]} variant="table" scale={0.75} potColor="#cf815f" />
      </group>

      {/* Woven boho rug under the lounge / host corner */}
      <mesh position={[-2.1, 0.018, 1.65]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.9, 2.55]} />
        <meshStandardMaterial map={bohoRugTex} roughness={0.96} />
      </mesh>

      {/* Floating oak shelves on the back wall (center-left, behind island) */}
      <group position={[-2.15, 2.45, -4.42]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2.1, 0.07, 0.34]} />
          <meshStandardMaterial color="#9c754f" roughness={0.78} />
        </mesh>
        {/* Shelf books & ceramics */}
        <mesh position={[-0.72, 0.16, 0]} castShadow>
          <boxGeometry args={[0.12, 0.26, 0.2]} />
          <meshStandardMaterial color="#6e8465" roughness={0.85} />
        </mesh>
        <mesh position={[-0.58, 0.14, 0]} castShadow>
          <boxGeometry args={[0.1, 0.22, 0.19]} />
          <meshStandardMaterial color="#c46d4e" roughness={0.85} />
        </mesh>
        <mesh position={[-0.45, 0.17, 0]} castShadow>
          <boxGeometry args={[0.11, 0.28, 0.2]} />
          <meshStandardMaterial color="#d8b982" roughness={0.85} />
        </mesh>
        {/* Ceramic vase */}
        <mesh position={[0.15, 0.17, 0]} castShadow>
          <cylinderGeometry args={[0.07, 0.1, 0.28, 14]} />
          <meshStandardMaterial color="#f0e7d8" roughness={0.65} />
        </mesh>
        {/* Small potted plant on shelf */}
        <Plant position={[0.72, 0.035, 0]} variant="table" scale={0.85} potColor="#b56548" />
      </group>

      {/* Wood burner on the back wall, between the kitchen island and the whiteboard */}
      <WoodBurner position={[0.12, 0, -4.22]} duskActive={duskActive} />

      {/* Framed boho botanical print on the back wall (shifted left to make room for the stove flue) */}
      <group position={[-0.55, 2.52, -4.56]}>
        <mesh castShadow>
          <boxGeometry args={[0.96, 1.22, 0.06]} />
          <meshStandardMaterial color="#876342" roughness={0.78} />
        </mesh>
        <mesh position={[0, 0, 0.035]}>
          <planeGeometry args={[0.84, 1.1]} />
          <meshStandardMaterial map={botanicalTex} roughness={0.85} />
        </mesh>
      </group>

      {/* Woven macramé wall hanging on the left wall (near lounge) */}
      <group position={[-5.56, 2.5, -2.15]}>
        {/* Wooden dowel */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.025, 0.025, 1.0, 10]} />
          <meshStandardMaterial color="#8b6543" roughness={0.8} />
        </mesh>
        {/* Woven cream diamond body */}
        <mesh position={[0.02, -0.34, 0]} castShadow>
          <boxGeometry args={[0.04, 0.62, 0.72]} />
          <meshStandardMaterial color="#efe6d6" roughness={0.95} />
        </mesh>
        {/* Tassel fringe strips */}
        {[-0.28, -0.14, 0, 0.14, 0.28].map((z, idx) => (
          <mesh key={idx} position={[0.02, -0.76, z]}>
            <cylinderGeometry args={[0.016, 0.012, 0.26, 6]} />
            <meshStandardMaterial color="#e5dac6" roughness={0.95} />
          </mesh>
        ))}
      </group>

      {/* Analog wall clock on the back wall (synced live to the 96s day cycle) */}
      <WallClock position={[1.05, 3.05, -4.57]} />

      {/* Wall-mounted TV behind Menno's desk showing live AI coding progress */}
      <CodingTv
        position={[-5.58, 2.45, 3.05]}
        rotation={[0, Math.PI / 2, 0]}
        evening={evening}
        interactive={interactive}
        onHoverChange={onHoverChange}
        onInspectProp={onInspectProp}
      />

      {/* Wall-mounted birch maker pegboard above the 3D printer corner */}
      <group position={[4.58, 2.38, -4.56]}>
        {/* Pegboard backing panel */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[1.38, 1.04, 0.04]} />
          <meshStandardMaterial color="#e6cfa8" roughness={0.86} />
          <Outlines thickness={0.012} color={INK_OUTLINE} />
        </mesh>
        {/* Subtle peg hole grid */}
        {[-0.48, -0.24, 0, 0.24, 0.48].map((px) =>
          [-0.32, -0.1, 0.12, 0.34].map((py) => (
            <mesh key={`${px}-${py}`} position={[px, py, 0.022]}>
              <circleGeometry args={[0.014, 6]} />
              <meshBasicMaterial color="#9c7a52" />
            </mesh>
          )),
        )}
        {/* Mini floating studio shelf on pegboard with caliper / filament & sketch tins */}
        <mesh position={[-0.24, -0.28, 0.09]} castShadow>
          <boxGeometry args={[0.66, 0.04, 0.15]} />
          <meshStandardMaterial color="#a87c52" roughness={0.82} />
        </mesh>
        <mesh position={[-0.42, -0.18, 0.09]} castShadow>
          <cylinderGeometry args={[0.05, 0.045, 0.16, 10]} />
          <meshStandardMaterial color="#5e7f63" roughness={0.78} />
        </mesh>
        <mesh position={[-0.22, -0.19, 0.09]} castShadow>
          <boxGeometry args={[0.16, 0.14, 0.1]} />
          <meshStandardMaterial color="#c96b4b" roughness={0.82} />
        </mesh>
        {/* Hanging steel T-square / ruler & workshop pliers */}
        <mesh position={[0.26, 0.02, 0.04]} rotation={[0, 0, 0.06]} castShadow>
          <boxGeometry args={[0.05, 0.52, 0.018]} />
          <meshStandardMaterial color="#58636d" roughness={0.45} metalness={0.5} />
        </mesh>
        <mesh position={[0.26, 0.26, 0.04]} rotation={[0, 0, 0.06]} castShadow>
          <boxGeometry args={[0.22, 0.055, 0.02]} />
          <meshStandardMaterial color="#3c444c" roughness={0.5} metalness={0.4} />
        </mesh>
        {/* Coiled prototyping cable / filament loop */}
        <mesh position={[0.48, -0.08, 0.045]} castShadow>
          <torusGeometry args={[0.1, 0.022, 8, 16]} />
          <meshStandardMaterial color="#3b7cb8" roughness={0.65} />
        </mesh>
        {/* Pinned studio sketches & sticky notes */}
        <mesh position={[-0.36, 0.22, 0.026]} rotation={[0, 0, -0.06]}>
          <planeGeometry args={[0.26, 0.3]} />
          <meshStandardMaterial color="#fbf6ea" roughness={0.94} />
        </mesh>
        <mesh position={[-0.04, 0.26, 0.026]} rotation={[0, 0, 0.08]}>
          <planeGeometry args={[0.18, 0.18]} />
          <meshStandardMaterial color="#f5d57a" roughness={0.94} />
        </mesh>
      </group>

      {/* Studio architectural blueprint & rolled-plan stand beside the shelves */}
      <group position={[-3.85, 0, -4.12]}>
        <mesh position={[0, 0.28, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.18, 0.15, 0.56, 14]} />
          <meshStandardMaterial color="#c97452" roughness={0.82} />
          <Outlines thickness={0.013} color={INK_OUTLINE} />
        </mesh>
        {[
          [-0.05, 0.54, 0.02, 0.12, -0.08, '#f6efe0'],
          [0.05, 0.58, -0.03, -0.1, 0.09, '#d8e6df'],
          [0.0, 0.51, 0.05, 0.06, 0.14, '#efe4cc'],
        ].map(([rx, ry, rz, rotX, rotZ, col], idx) => (
          <mesh
            key={idx}
            position={[rx as number, ry as number, rz as number]}
            rotation={[rotX as number, 0, rotZ as number]}
            castShadow
          >
            <cylinderGeometry args={[0.036, 0.036, 0.56, 10]} />
            <meshStandardMaterial color={col as string} roughness={0.9} />
          </mesh>
        ))}
      </group>

      {/* Tall statement fiddle-leaf plant on the left wall (the corner is the helper robot's) */}
      <Plant position={[-4.95, 0, -1.85]} scale={1.35} variant="floor" potColor="#c46d4e" />
      {/* Smaller accent plant in the front-left corner */}
      <Plant position={[-4.85, 0, 3.6]} scale={0.95} variant="floor" potColor="#d39c6a" />
    </group>
  );
}
