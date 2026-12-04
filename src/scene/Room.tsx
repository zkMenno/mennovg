import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import {
  createOakBeamTexture,
  createPlasterWallTexture,
  createWoodFloorTexture,
} from './textures';
import { Plant } from './props/Plant';
import { WoodBurner } from './props/WoodBurner';
import { WallClock } from './props/WallClock';
import { CodingTv } from './props/CodingTv';
import { nightFactor, timeState } from './timeOfDay';
import { INK_OUTLINE } from './toon';
import type { SceneIconName } from '../components/SceneIcon';

const WIN_DAY = new THREE.Color('#fff6e0');
const WIN_DUSK = new THREE.Color('#ffbe78');
const WIN_NIGHT = new THREE.Color('#24344d');
const WIN_EM_DAY = new THREE.Color('#ffecd0');
const WIN_EM_DUSK = new THREE.Color('#ffaa5c');
const WIN_EM_NIGHT = new THREE.Color('#1c2a42');

/** Clean architectural flat-weave studio desk rug (warm oatmeal, sage border, subtle grid). */
function createStudioRugTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#ebe2d2';
    ctx.fillRect(0, 0, 512, 384);

    // Subtle flat-weave horizontal texture
    for (let y = 0; y < 384; y += 4) {
      ctx.fillStyle = y % 8 === 0 ? 'rgba(130, 118, 102, 0.09)' : 'rgba(255, 252, 245, 0.12)';
      ctx.fillRect(0, y, 512, 2);
    }

    // Subtle architectural drafting grid inside the rug field
    ctx.strokeStyle = 'rgba(94, 114, 98, 0.14)';
    ctx.lineWidth = 1.5;
    for (let x = 64; x <= 448; x += 64) {
      ctx.beginPath();
      ctx.moveTo(x, 42);
      ctx.lineTo(x, 342);
      ctx.stroke();
    }
    for (let y = 64; y <= 320; y += 64) {
      ctx.beginPath();
      ctx.moveTo(42, y);
      ctx.lineTo(470, y);
      ctx.stroke();
    }

    // Crisp matte-sage outer band & charcoal hairline trim
    ctx.strokeStyle = '#6c826e';
    ctx.lineWidth = 16;
    ctx.strokeRect(18, 18, 476, 348);

    ctx.strokeStyle = '#3d3b38';
    ctx.lineWidth = 3;
    ctx.strokeRect(34, 34, 444, 316);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

/** Framed Solarpunk studio elevation & solar schematic poster. */
function createStudioSchematicTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 384;
  canvas.height = 512;
  const ctx = canvas.getContext('2d');
  if (ctx) {
    ctx.fillStyle = '#f6efe0';
    ctx.fillRect(0, 0, 384, 512);

    // Fine drafting grid
    ctx.strokeStyle = 'rgba(72, 92, 84, 0.13)';
    ctx.lineWidth = 1;
    for (let x = 24; x < 384; x += 24) {
      ctx.beginPath();
      ctx.moveTo(x, 20);
      ctx.lineTo(x, 492);
      ctx.stroke();
    }
    for (let y = 24; y < 512; y += 24) {
      ctx.beginPath();
      ctx.moveTo(20, y);
      ctx.lineTo(364, y);
      ctx.stroke();
    }

    // Outer technical border
    ctx.strokeStyle = '#383b3a';
    ctx.lineWidth = 3;
    ctx.strokeRect(20, 20, 344, 472);

    // Solar arc & compass circle at top
    ctx.strokeStyle = '#d49a45';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(192, 148, 72, Math.PI, 0);
    ctx.stroke();
    ctx.fillStyle = '#e4b35c';
    ctx.beginPath();
    ctx.arc(236, 94, 14, 0, Math.PI * 2);
    ctx.fill();

    // Stylized studio elevation silhouette
    ctx.fillStyle = '#6c876e';
    ctx.fillRect(86, 202, 212, 118);
    ctx.fillStyle = '#c86d4d';
    ctx.beginPath();
    ctx.moveTo(64, 206);
    ctx.lineTo(192, 134);
    ctx.lineTo(320, 206);
    ctx.closePath();
    ctx.fill();

    // Studio window panes on elevation
    ctx.fillStyle = '#f6efe0';
    ctx.fillRect(114, 232, 68, 56);
    ctx.fillRect(202, 232, 68, 56);
    ctx.strokeStyle = '#2f3234';
    ctx.lineWidth = 2.5;
    ctx.strokeRect(86, 202, 212, 118);

    // Bottom schematic bars & title block
    ctx.fillStyle = '#48665c';
    ctx.fillRect(52, 360, 128, 12);
    ctx.fillStyle = '#c86d4d';
    ctx.fillRect(52, 384, 92, 10);
    ctx.fillStyle = '#d4a254';
    ctx.fillRect(52, 404, 152, 10);

    ctx.strokeStyle = '#383b3a';
    ctx.lineWidth = 2;
    ctx.strokeRect(220, 424, 128, 52);
    ctx.fillStyle = '#383b3a';
    ctx.font = 'bold 16px sans-serif';
    ctx.fillText('STUDIO 01', 238, 452);
    ctx.font = '12px sans-serif';
    ctx.fillText('SOLARPUNK', 238, 468);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  tex.needsUpdate = true;
  return tex;
}

const SLAT_OFFSETS = Array.from({ length: 15 }, (_, i) => -0.98 + i * 0.14);
const TRACK_SPOTS = [-4.0, -2.0, 0.0, 2.0, 4.0];

interface RoomProps {
  evening: boolean;
  duskActive: boolean;
  interactive?: boolean;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string, icon?: SceneIconName) => void;
}

export function Room({ evening, duskActive, interactive = true, onHoverChange, onInspectProp }: RoomProps) {
  const woodFloorTex = useMemo(() => createWoodFloorTexture(), []);
  const studioRugTex = useMemo(() => createStudioRugTexture(), []);
  const schematicTex = useMemo(() => createStudioSchematicTexture(), []);
  const plasterTex = useMemo(() => createPlasterWallTexture(), []);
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

      {/* Back wall (z = -4.6) — warm hand-troweled studio plaster */}
      <mesh position={[0, 2.2, -4.72]} receiveShadow castShadow>
        <boxGeometry args={[11.4, 4.4, 0.24]} />
        <meshStandardMaterial map={plasterTex} color="#fbf5e8" roughness={0.94} />
        <Outlines thickness={0.016} color={INK_OUTLINE} />
      </mesh>
      {/* Clean matte-charcoal architectural baseboard (back wall) */}
      <mesh position={[0, 0.08, -4.585]} receiveShadow>
        <boxGeometry args={[11.2, 0.16, 0.03]} />
        <meshStandardMaterial color="#343230" roughness={0.78} />
      </mesh>

      {/* Left wall (x = -5.6) — warm hand-troweled studio plaster */}
      <mesh position={[-5.72, 2.2, 0]} receiveShadow castShadow>
        <boxGeometry args={[0.24, 4.4, 9.4]} />
        <meshStandardMaterial map={plasterTex} color="#f5ecd9" roughness={0.94} />
        <Outlines thickness={0.016} color={INK_OUTLINE} />
      </mesh>
      {/* Clean matte-charcoal architectural baseboard (left wall, butted cleanly at corner) */}
      <mesh position={[-5.585, 0.08, 0.015]} receiveShadow>
        <boxGeometry args={[0.03, 0.16, 9.17]} />
        <meshStandardMaterial color="#343230" roughness={0.78} />
      </mesh>

      {/* Exposed timber studio ceiling beams */}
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

      {/* Matte-black studio track lighting rail mounted along back timber beam */}
      <group position={[0, 4.01, -4.34]}>
        <mesh castShadow>
          <boxGeometry args={[9.6, 0.04, 0.05]} />
          <meshStandardMaterial color="#2b2a29" roughness={0.55} metalness={0.45} />
        </mesh>
        {TRACK_SPOTS.map((sx) => (
          <group key={sx} position={[sx, -0.06, 0.04]} rotation={[-0.42, 0, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.055, 0.072, 0.14, 12]} />
              <meshStandardMaterial color="#2b2a29" roughness={0.5} metalness={0.45} />
            </mesh>
            <mesh position={[0, -0.068, 0]}>
              <cylinderGeometry args={[0.064, 0.064, 0.016, 12]} />
              <meshStandardMaterial color="#cfa052" metalness={0.72} roughness={0.32} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Matte-black architectural steel-framed studio window on left wall */}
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

      {/* Clean architectural flat-weave studio rug zoning Menno's workstation */}
      <mesh position={[-2.1, 0.018, 1.65]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[3.9, 2.55]} />
        <meshStandardMaterial map={studioRugTex} roughness={0.94} />
      </mesh>

      {/* Warm-oak vertical acoustic slat wall panel behind the studio shelving */}
      <group position={[-2.25, 2.02, -4.585]}>
        <mesh receiveShadow>
          <boxGeometry args={[2.16, 3.68, 0.02]} />
          <meshStandardMaterial color="#343331" roughness={0.94} />
        </mesh>
        {SLAT_OFFSETS.map((sx) => (
          <mesh key={sx} position={[sx, 0, 0.022]} castShadow receiveShadow>
            <boxGeometry args={[0.078, 3.64, 0.024]} />
            <meshStandardMaterial color="#b5895d" roughness={0.78} />
          </mesh>
        ))}
      </group>

      {/* Double-tier architectural studio shelves with matte-black steel brackets */}
      <group position={[-2.25, 0, -4.39]}>
        {/* Vertical wall uprights */}
        {[-0.86, 0.86].map((bx) => (
          <mesh key={bx} position={[bx, 2.46, -0.15]} castShadow>
            <boxGeometry args={[0.04, 1.32, 0.03]} />
            <meshStandardMaterial color="#2b2a29" roughness={0.55} metalness={0.4} />
          </mesh>
        ))}

        {/* Lower studio shelf (y = 2.08): reference books, design binders & archival box */}
        <group position={[0, 2.08, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.06, 0.06, 0.34]} />
            <meshStandardMaterial color="#9c754f" roughness={0.76} />
            <Outlines thickness={0.01} color={INK_OUTLINE} />
          </mesh>
          {/* Reference binders & studio books */}
          {[
            [-0.78, 0.16, 0.1, 0.26, '#5c7a62'],
            [-0.66, 0.15, 0.09, 0.24, '#3f4b52'],
            [-0.55, 0.17, 0.1, 0.28, '#c46d4e'],
            [-0.43, 0.14, 0.09, 0.22, '#d4b378'],
            [-0.31, 0.16, 0.1, 0.26, '#566d78'],
          ].map(([bx, by, bw, bh, col], i) => (
            <mesh key={i} position={[bx as number, by as number, 0]} castShadow>
              <boxGeometry args={[bw as number, bh as number, 0.21]} />
              <meshStandardMaterial color={col as string} roughness={0.84} />
            </mesh>
          ))}
          {/* Charcoal archival magazine file box */}
          <mesh position={[0.06, 0.17, 0]} castShadow>
            <boxGeometry args={[0.24, 0.28, 0.24]} />
            <meshStandardMaterial color="#3c3f42" roughness={0.78} />
          </mesh>
          {/* Brass index label plate on archival box */}
          <mesh position={[0.06, 0.2, 0.126]}>
            <planeGeometry args={[0.12, 0.05]} />
            <meshStandardMaterial color="#d4a657" metalness={0.65} roughness={0.35} />
          </mesh>
          {/* Terracotta prototype vessel & small studio cube */}
          <mesh position={[0.52, 0.12, 0.02]} castShadow>
            <cylinderGeometry args={[0.06, 0.075, 0.18, 12]} />
            <meshStandardMaterial color="#e8dfd0" roughness={0.68} />
          </mesh>
          <mesh position={[0.76, 0.1, 0]} rotation={[0, 0.35, 0]} castShadow>
            <boxGeometry args={[0.14, 0.14, 0.14]} />
            <meshStandardMaterial color="#6e8670" roughness={0.74} />
          </mesh>
        </group>

        {/* Upper studio shelf (y = 2.78): rolled sketches, supply tins & potted plant */}
        <group position={[0, 2.78, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[2.06, 0.06, 0.34]} />
            <meshStandardMaterial color="#9c754f" roughness={0.76} />
            <Outlines thickness={0.01} color={INK_OUTLINE} />
          </mesh>
          {/* Stacked horizontal design monographs */}
          <mesh position={[-0.64, 0.06, 0]} castShadow>
            <boxGeometry args={[0.38, 0.06, 0.24]} />
            <meshStandardMaterial color="#46584f" roughness={0.84} />
          </mesh>
          <mesh position={[-0.62, 0.115, 0]} castShadow>
            <boxGeometry args={[0.34, 0.05, 0.22]} />
            <meshStandardMaterial color="#e6dcc8" roughness={0.86} />
          </mesh>
          {/* Studio hardware / parts storage tin */}
          <mesh position={[-0.08, 0.12, 0]} castShadow>
            <boxGeometry args={[0.32, 0.18, 0.22]} />
            <meshStandardMaterial color="#c87250" roughness={0.75} />
          </mesh>
          <mesh position={[0.28, 0.1, 0]} castShadow>
            <cylinderGeometry args={[0.075, 0.075, 0.14, 12]} />
            <meshStandardMaterial color="#3c4347" roughness={0.62} metalness={0.3} />
          </mesh>
          {/* Small potted plant on upper shelf */}
          <Plant position={[0.72, 0.03, 0]} variant="table" scale={0.82} potColor="#b56548" />
        </group>
      </group>

      {/* Wood burner on the back wall, between the kitchen island and the whiteboard */}
      <WoodBurner position={[0.12, 0, -4.22]} duskActive={duskActive} />

      {/* Framed Solarpunk architectural schematic poster on the back wall */}
      <group position={[-0.55, 2.52, -4.56]}>
        <mesh castShadow>
          <boxGeometry args={[0.94, 1.2, 0.05]} />
          <meshStandardMaterial color="#2c2b29" roughness={0.62} metalness={0.3} />
        </mesh>
        <mesh position={[0, 0, 0.03]}>
          <planeGeometry args={[0.84, 1.1]} />
          <meshStandardMaterial map={schematicTex} roughness={0.85} />
        </mesh>
      </group>

      {/* Studio pin-up moodboard & project rail on the left wall (replacing boho macrame) */}
      <group position={[-5.56, 2.48, -2.15]}>
        {/* Matte-black architectural steel frame */}
        <mesh castShadow receiveShadow>
          <boxGeometry args={[0.045, 1.14, 1.54]} />
          <meshStandardMaterial color="#2c2b29" roughness={0.6} metalness={0.35} />
          <Outlines thickness={0.011} color={INK_OUTLINE} />
        </mesh>
        {/* Warm cork / acoustic felt pin-up surface */}
        <mesh position={[0.026, 0, 0]} receiveShadow>
          <boxGeometry args={[0.014, 1.04, 1.44]} />
          <meshStandardMaterial color="#c7a982" roughness={0.94} />
        </mesh>
        {/* Pinned wireframe sketch card */}
        <mesh position={[0.04, 0.16, -0.36]} rotation={[0, Math.PI / 2, 0.04]}>
          <planeGeometry args={[0.42, 0.52]} />
          <meshStandardMaterial color="#faf4e6" roughness={0.92} />
        </mesh>
        {/* Pinned sage architectural diagram card */}
        <mesh position={[0.04, -0.18, -0.22]} rotation={[0, Math.PI / 2, -0.05]}>
          <planeGeometry args={[0.38, 0.34]} />
          <meshStandardMaterial color="#dbe6dd" roughness={0.92} />
        </mesh>
        {/* Pinned color-swatch strip (terracotta, sage, ochre, slate) */}
        {[
          [0.24, '#c86d4d'],
          [0.08, '#6c876e'],
          [-0.08, '#d4a254'],
          [-0.24, '#3f4b52'],
        ].map(([cy, col], idx) => (
          <mesh key={idx} position={[0.04, cy as number, 0.24]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.16, 0.12]} />
            <meshStandardMaterial color={col as string} roughness={0.86} />
          </mesh>
        ))}
        {/* Pinned golden sticky note */}
        <mesh position={[0.04, 0.18, 0.5]} rotation={[0, Math.PI / 2, 0.07]}>
          <planeGeometry args={[0.24, 0.24]} />
          <meshStandardMaterial color="#f5d57a" roughness={0.92} />
        </mesh>
        {/* Brass pushpins */}
        {[
          [0.36, -0.36],
          [-0.04, -0.22],
          [0.28, 0.5],
        ].map(([py, pz], idx) => (
          <mesh key={idx} position={[0.05, py, pz]}>
            <sphereGeometry args={[0.018, 8, 8]} />
            <meshStandardMaterial color="#d4a657" metalness={0.7} roughness={0.3} />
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

      {/* Front-left corner group with the helper robot: tall statement fiddle-leaf in the corner
          (taller, not bigger: same pot and leaves, longer stem + extra tiers) and the small accent plant beside it */}
      <Plant position={[-5.12, 0, 4.05]} scale={1.35} variant="floor" potColor="#c46d4e" tall />
      <Plant position={[-4.4, 0, 4.18]} scale={0.95} variant="floor" potColor="#d39c6a" />
    </group>
  );
}
