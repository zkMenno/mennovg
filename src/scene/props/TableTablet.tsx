import { useEffect, useMemo } from 'react';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { getToonGradient, INK_OUTLINE } from '../toon';

/** Screen canvas size (4:3), drawn once: a small dungeon battle map in Dungeon Tracker's map mode. */
const MAP_W = 528;
const MAP_H = 396;

const BODY_W = 0.3;
const BODY_D = 0.225;
const BODY_H = 0.012;
const SCREEN_W = 0.276;
const SCREEN_D = 0.201;

function createMapScreenTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = MAP_W;
  canvas.height = MAP_H;
  const ctx = canvas.getContext('2d')!;
  const cell = 33; // 16 x 12 grid

  // Dark rock around the rooms
  ctx.fillStyle = '#1b1712';
  ctx.fillRect(0, 0, MAP_W, MAP_H);

  // Rooms and a corridor (grid cells): stone floor
  const rooms: [number, number, number, number][] = [
    [1, 1, 6, 5], // west hall
    [9, 2, 6, 7], // east chamber
    [7, 3, 2, 2], // corridor
    [3, 6, 2, 3], // south passage
    [2, 9, 5, 2], // crypt
  ];
  ctx.fillStyle = '#8d7c62';
  for (const [x, y, w, h] of rooms) ctx.fillRect(x * cell, y * cell, w * cell, h * cell);

  // Worn flagstones: a few lighter and darker tiles
  const tint = ['#9a896d', '#807055', '#94836a'];
  for (const [x, y, w, h] of rooms) {
    for (let i = x; i < x + w; i += 1) {
      for (let j = y; j < y + h; j += 1) {
        if ((i * 7 + j * 3) % 5 === 0) {
          ctx.fillStyle = tint[(i + j) % 3];
          ctx.fillRect(i * cell + 1, j * cell + 1, cell - 2, cell - 2);
        }
      }
    }
  }

  // Water pool in the east chamber
  ctx.fillStyle = '#3f6f8a';
  ctx.beginPath();
  ctx.ellipse(13.2 * cell, 7.2 * cell, 1.3 * cell, 0.8 * cell, 0, 0, Math.PI * 2);
  ctx.fill();

  // Grid lines over the floor
  ctx.strokeStyle = 'rgba(30, 24, 16, 0.35)';
  ctx.lineWidth = 1;
  for (const [x, y, w, h] of rooms) {
    for (let i = x; i <= x + w; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * cell + 0.5, y * cell);
      ctx.lineTo(i * cell + 0.5, (y + h) * cell);
      ctx.stroke();
    }
    for (let j = y; j <= y + h; j += 1) {
      ctx.beginPath();
      ctx.moveTo(x * cell, j * cell + 0.5);
      ctx.lineTo((x + w) * cell, j * cell + 0.5);
      ctx.stroke();
    }
  }

  // Walls: thick ink outline around each room
  ctx.strokeStyle = '#0d0b08';
  ctx.lineWidth = 4;
  for (const [x, y, w, h] of rooms) ctx.strokeRect(x * cell, y * cell, w * cell, h * cell);
  // Open the doorways where rooms meet the corridor and passage
  ctx.fillStyle = '#8d7c62';
  ctx.fillRect(7 * cell - 3, 3 * cell + 3, 6, 2 * cell - 6);
  ctx.fillRect(9 * cell - 3, 3 * cell + 3, 6, 2 * cell - 6);
  ctx.fillRect(3 * cell + 3, 6 * cell - 3, 2 * cell - 6, 6);
  ctx.fillRect(3 * cell + 3, 9 * cell - 3, 2 * cell - 6, 6);

  // Tokens: party (warm) and goblins (green), ringed like Dungeon Tracker's painted tokens
  const token = (gx: number, gy: number, fill: string, ring: string) => {
    const cx = (gx + 0.5) * cell;
    const cy = (gy + 0.5) * cell;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
    ctx.beginPath();
    ctx.arc(cx + 2, cy + 3, cell * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = fill;
    ctx.beginPath();
    ctx.arc(cx, cy, cell * 0.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ring;
    ctx.lineWidth = 3;
    ctx.stroke();
  };
  token(3, 2, '#c0392b', '#f1c40f');
  token(4, 3, '#2e6fb0', '#f1c40f');
  token(2, 4, '#7d4fa3', '#f1c40f');
  token(11, 4, '#4f7a2e', '#1b1712');
  token(12, 5, '#4f7a2e', '#1b1712');
  token(10, 7, '#6b3d2a', '#c0392b');

  // Movement ruler from the fighter to the goblins
  ctx.strokeStyle = '#f1c40f';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.moveTo(4.5 * cell, 3.5 * cell);
  ctx.lineTo(10.6 * cell, 4.5 * cell);
  ctx.stroke();
  ctx.setLineDash([]);

  // Fog of war over the unexplored crypt
  ctx.fillStyle = 'rgba(12, 10, 8, 0.72)';
  ctx.fillRect(2 * cell, 9 * cell, 5 * cell, 2 * cell);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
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
