import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { PAPER_PALETTE, prefersReducedMotion } from '../paperCraft';
import { INK_OUTLINE } from '../toon';
import type { SceneIconName } from '../../components/SceneIcon';

interface CodingTvProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  evening?: boolean;
  interactive?: boolean;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string, icon?: SceneIconName) => void;
}

const TASKS = [
  { label: 'GardenLayer: PostGIS layers', done: true },
  { label: 'DungeonTracker: Offline 5e sync', done: true },
  { label: 'EV-Shortlist: Pipeline schema', done: true },
  { label: 'mennovg: Studio 3D scene', done: false },
];

const LOG_LINES = [
  'agent/claude  > editing src/scene/Room.tsx',
  'agent/gemini  > verifying 1440px & 390px shots',
  'vite build    > 756 modules transformed (11.8s)',
  'ci/deploy     > Caddyfile & CSP headers OK',
  'agent/claude  > running tsc --noEmit ✓',
  'agent/gemini  > pushing dist/* to AppInfra',
];

const _frustum = new THREE.Frustum();
const _viewProj = new THREE.Matrix4();
const _sphere = new THREE.Sphere();

/** Screen mesh rendered this frame: every ancestor visible and its bounds inside the camera frustum. */
function screenVisible(mesh: THREE.Mesh | null, camera: THREE.Camera): boolean {
  if (!mesh) return false;
  for (let o: THREE.Object3D | null = mesh; o; o = o.parent) if (!o.visible) return false;
  const geo = mesh.geometry;
  if (!geo.boundingSphere) geo.computeBoundingSphere();
  _sphere.copy(geo.boundingSphere!).applyMatrix4(mesh.matrixWorld);
  _viewProj.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
  return _frustum.setFromProjectionMatrix(_viewProj).intersectsSphere(_sphere);
}

function drawCodingScreen(ctx: CanvasRenderingContext2D, w: number, h: number, phase: number) {
  // Deep night-slate IDE canvas
  ctx.fillStyle = '#151b26';
  ctx.fillRect(0, 0, w, h);

  // Top header bar
  ctx.fillStyle = '#1d2636';
  ctx.fillRect(0, 0, w, 46);
  ctx.fillStyle = '#2d3a50';
  ctx.fillRect(0, 45, w, 2);

  // Window traffic dots
  const dots = ['#d97757', '#e9c46a', '#6eb883'];
  dots.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(24 + i * 20, 23, 6, 0, Math.PI * 2);
    ctx.fill();
  });

  // Header title & live badge
  ctx.fillStyle = '#e8dfd1';
  ctx.font = 'bold 18px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('AI CODING HUB: CLAUDE + GEMINI', 96, 29);

  ctx.fillStyle = '#6eb883';
  ctx.beginPath();
  ctx.arc(w - 118, 23, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#a2cc98';
  ctx.font = 'bold 14px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('BUILDING', w - 104, 28);

  // Left card: Agent tasks
  const pad = 22;
  const colW = w * 0.48 - pad * 1.5;
  ctx.fillStyle = '#1b2332';
  ctx.fillRect(pad, 64, colW, 184);
  ctx.strokeStyle = '#2c394f';
  ctx.lineWidth = 2;
  ctx.strokeRect(pad, 64, colW, 184);

  ctx.fillStyle = '#9cc4d0';
  ctx.font = 'bold 13px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('ACTIVE AGENT TASKS', pad + 14, 88);

  const spinner = ['|', '/', '-', '\\'][Math.floor(phase * 4) % 4];
  TASKS.forEach((task, i) => {
    const y = 118 + i * 32;
    ctx.fillStyle = task.done ? '#76c893' : '#f0c869';
    ctx.font = 'bold 15px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(task.done ? '✓' : spinner, pad + 14, y);
    ctx.fillStyle = task.done ? '#d9d1c5' : '#fdf9f4';
    ctx.font = '14px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(task.label, pad + 36, y);
  });

  // Right card: Live terminal / build stream
  const rightX = w * 0.5 + 6;
  const rightW = w - rightX - pad;
  ctx.fillStyle = '#111620';
  ctx.fillRect(rightX, 64, rightW, 184);
  ctx.strokeStyle = '#2c394f';
  ctx.strokeRect(rightX, 64, rightW, 184);

  ctx.fillStyle = '#d99a2b';
  ctx.font = 'bold 13px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('BUILD & TEST STREAM', rightX + 14, 88);

  const offset = Math.floor(phase * 0.9) % LOG_LINES.length;
  for (let i = 0; i < 4; i++) {
    const line = LOG_LINES[(offset + i) % LOG_LINES.length];
    const y = 118 + i * 32;
    ctx.fillStyle = i === 3 ? '#f0c869' : '#9fb2c9';
    ctx.font = '13px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillText(line.slice(0, 34), rightX + 14, y);
  }

  // Bottom progress bar
  const barY = 272;
  const barW = w - pad * 2;
  const pct = 0.28 + ((phase * 0.14) % 0.72);
  const pctInt = Math.min(99, Math.round(pct * 100));

  ctx.fillStyle = '#c8bfb0';
  ctx.font = 'bold 14px ui-monospace, SFMono-Regular, Menlo, monospace';
  ctx.fillText('SHIPPING WAVE PROGRESS', pad, barY - 10);
  ctx.fillStyle = '#a2cc98';
  ctx.fillText(`${pctInt}%`, w - pad - 38, barY - 10);

  ctx.fillStyle = '#232e42';
  ctx.fillRect(pad, barY, barW, 20);
  ctx.fillStyle = '#6eb883';
  ctx.fillRect(pad, barY, barW * pct, 20);

  // Subtle scanline sheen
  ctx.fillStyle = 'rgba(255, 255, 255, 0.03)';
  for (let y = 0; y < h; y += 6) {
    ctx.fillRect(0, y, w, 2);
  }
}

/** Day 1 of the agent swarm build: 8 Nov 2026 (local time). */
const SWARM_START = { year: 2026, monthIndex: 10, day: 8 };

/** Days the swarm has been building, counting 8 Nov 2026 as day 1, in the visitor's local time. */
function swarmDay(now: Date = new Date()): number {
  const start = new Date(SWARM_START.year, SWARM_START.monthIndex, SWARM_START.day);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  // Round, so a DST shift (23 h or 25 h day) never skips or repeats a day.
  return Math.max(1, Math.round((today.getTime() - start.getTime()) / 86_400_000) + 1);
}

/**
 * Wall-mounted studio TV behind Menno's desk showing live AI coding progress
 * via a 100% CSP-safe procedural canvas texture.
 */
export function CodingTv({
  position,
  rotation = [0, Math.PI / 2, 0],
  evening = false,
  interactive = true,
  onHoverChange,
  onInspectProp,
}: CodingTvProps) {
  const reducedMotion = useMemo(() => prefersReducedMotion(), []);
  const [hovered, setHovered] = useState(false);

  const { canvas, texture } = useMemo(() => {
    const c = document.createElement('canvas');
    c.width = 640;
    c.height = 360;
    const ctx = c.getContext('2d');
    if (ctx) drawCodingScreen(ctx, c.width, c.height, 1.8);
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.needsUpdate = true;
    return { canvas: c, texture: tex };
  }, []);

  useEffect(() => () => texture.dispose(), [texture]);

  const accumRef = useRef(0);
  const phaseRef = useRef(1.8);
  const screenRef = useRef<THREE.Mesh>(null);

  useFrame(({ camera }, delta) => {
    if (reducedMotion) return;
    accumRef.current += delta;
    if (accumRef.current < 0.45) return;
    // T-011: the redraw + 640x360 upload (with mipmaps) only matters when the screen can be seen,
    // so skip it while the TV is hidden or outside the camera frustum. The log keeps its pace.
    if (!screenVisible(screenRef.current, camera)) return;
    accumRef.current = 0;
    phaseRef.current += 0.45;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      drawCodingScreen(ctx, canvas.width, canvas.height, phaseRef.current);
      texture.needsUpdate = true;
    }
  });

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        onInspectProp?.(`Day ${swarmDay()}: the agent swarm is still building. No sandbox escape so far.`, 'tv');
      }}
      onPointerOver={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        setHovered(true);
        onHoverChange?.(true, 'Check the coding monitor');
      }}
      onPointerOut={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        setHovered(false);
        onHoverChange?.(false);
      }}
    >
      {/* Wall mount bracket */}
      <mesh position={[0, 0, 0.015]} castShadow>
        <boxGeometry args={[0.56, 0.34, 0.03]} />
        <meshStandardMaterial color="#1f2329" roughness={0.6} metalness={0.4} />
      </mesh>

      {/* Matte charcoal TV chassis / bezel */}
      <mesh position={[0, 0, 0.055]} castShadow receiveShadow>
        <boxGeometry args={[1.56, 0.92, 0.055]} />
        <meshStandardMaterial color="#232830" roughness={0.45} metalness={0.25} />
        <Outlines thickness={hovered ? 0.022 : 0.013} color={hovered ? '#F0C869' : INK_OUTLINE} />
      </mesh>

      {/* Live AI coding progress screen (+88 mm, well clear of bezel front at +82.5 mm) */}
      <mesh ref={screenRef} position={[0, 0.01, 0.088]}>
        <planeGeometry args={[1.46, 0.82]} />
        <meshStandardMaterial
          map={texture}
          emissiveMap={texture}
          emissive="#ffffff"
          emissiveIntensity={evening ? 0.92 : 0.55}
          roughness={0.28}
        />
      </mesh>

      {/* Tiny sage power/status LED on bottom-right bezel */}
      <mesh position={[0.68, -0.43, 0.085]}>
        <boxGeometry args={[0.04, 0.012, 0.008]} />
        <meshStandardMaterial color={PAPER_PALETTE.sageLight} emissive={PAPER_PALETTE.sageLight} emissiveIntensity={1.6} />
      </mesh>
    </group>
  );
}
