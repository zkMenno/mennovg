import { useEffect, useMemo } from 'react';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import dtOverviewSlideUrl from '../../assets/slides/dt-169-day-1.webp';
import { getToonGradient, INK_OUTLINE } from '../toon';

/**
 * Map-mode crop inside the Dungeon Tracker overview slide (2400 x 1350 px):
 * the battle map thumbnail, cut to a 4:3 window around the two goblin tokens.
 * Reusing the slide keeps this zero extra bytes (no new asset).
 */
const MAP_CROP = { x: 1065, y: 1044, w: 264, h: 198 };

const BODY_W = 0.3;
const BODY_D = 0.225;
const BODY_H = 0.012;
const SCREEN_W = 0.276;
const SCREEN_D = 0.201;

function createMapScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = MAP_CROP.w * 2;
  canvas.height = MAP_CROP.h * 2;
  const ctx = canvas.getContext('2d')!;
  // Dark map background until the slide image has loaded
  ctx.fillStyle = '#121a24';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;

  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, MAP_CROP.x, MAP_CROP.y, MAP_CROP.w, MAP_CROP.h, 0, 0, canvas.width, canvas.height);
    tex.needsUpdate = true;
  };
  img.src = dtOverviewSlideUrl;
  return tex;
}

interface TableTabletProps {
  /** Table-top position; y is the table surface height. */
  position: [number, number, number];
  /** Yaw so the map reads upright from the default camera. */
  rotationY?: number;
}

/** Paper-craft tablet lying flat on the D&D table, showing Dungeon Tracker's map mode. */
export function TableTablet({ position, rotationY = 0 }: TableTabletProps) {
  const grad = useMemo(() => getToonGradient(), []);
  const screenTex = useMemo(() => createMapScreenTexture(), []);
  useEffect(() => () => screenTex.dispose(), [screenTex]);

  // Layers sit >= 4 mm apart (AGENTS.md coplanar rule): table top, tablet body, screen.
  const bodyY = 0.004 + BODY_H / 2;
  const screenY = 0.004 + BODY_H + 0.004;

  return (
    <group position={position} rotation={[0, rotationY, 0]}>
      <mesh position={[0, bodyY, 0]} castShadow receiveShadow>
        <boxGeometry args={[BODY_W, BODY_H, BODY_D]} />
        <meshToonMaterial color="#2b2622" gradientMap={grad} />
        <Outlines thickness={0.008} color={INK_OUTLINE} />
      </mesh>
      <mesh position={[0, screenY, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[SCREEN_W, SCREEN_D]} />
        <meshBasicMaterial map={screenTex} toneMapped={false} />
      </mesh>
    </group>
  );
}
