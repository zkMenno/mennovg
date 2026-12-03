import { ReactNode, Suspense, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines, useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import evModelUrl from '../assets/models/ev.glb';
import { getToonGradient, INK_OUTLINE } from './toon';
import { HoverGlow } from './props/HoverGlow';

function SculptedEvMesh() {
  const { scene } = useGLTF(evModelUrl);
  const cloned = useMemo(() => {
    const c = scene.clone(true);
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
    });
    return c;
  }, [scene]);
  return <primitive object={cloned} position={[0, 0.04, 0]} />;
}

useGLTF.preload(evModelUrl);

interface SolarpunkPropertyProps {
  isExterior: boolean;
  evening: boolean;
  onEnterHouse: () => void;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string) => void;
}

/**
 * Vertical board-and-batten timber cladding. One texture tile = 1 world unit
 * wide, so walls set `repeat.x` to their width to keep board size consistent.
 */
function createCladdingTexture(): THREE.CanvasTexture {
  const w = 256;
  const h = 256;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  const boards = 4;
  const bw = w / boards;
  const tones = ['#754c2e', '#6b4428', '#7e5333', '#643f25'];
  for (let i = 0; i < boards; i++) {
    ctx.fillStyle = tones[i % tones.length];
    ctx.fillRect(i * bw, 0, bw, h);
    // Soft vertical grain streaks
    for (let g = 0; g < 7; g++) {
      ctx.fillStyle = `rgba(42, 22, 10, ${0.07 + ((g * 37 + i * 11) % 7) * 0.014})`;
      const gx = i * bw + 6 + ((g * 23 + i * 7) % (bw - 12));
      ctx.fillRect(gx, 0, 1.5, h);
    }
    // Batten / groove between boards
    ctx.fillStyle = 'rgba(36, 19, 9, 0.62)';
    ctx.fillRect(i * bw, 0, 3, h);
    ctx.fillStyle = 'rgba(215, 178, 140, 0.14)';
    ctx.fillRect(i * bw + 3, 0, 2, h);
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Terracotta roof tiles in staggered courses (1 tile = 1 world unit square). */
function createRoofTileTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#d8703f';
  ctx.fillRect(0, 0, size, size);
  const rows = 4;
  const cols = 4;
  const rh = size / rows;
  const cw = size / cols;
  const tones = ['#dc7642', '#cf6a3a', '#e1804b', '#c8643a', '#d9733f'];
  for (let r = 0; r < rows; r++) {
    const offset = r % 2 === 0 ? 0 : cw / 2;
    for (let c = -1; c <= cols; c++) {
      const x = c * cw + offset;
      ctx.fillStyle = tones[(r * 3 + c + 5) % tones.length];
      ctx.beginPath();
      ctx.roundRect(x + 2, r * rh + 2, cw - 4, rh - 3, [2, 2, 10, 10]);
      ctx.fill();
      // Shadow line under each course
      ctx.fillStyle = 'rgba(110, 42, 18, 0.35)';
      ctx.fillRect(x + 2, r * rh + rh - 6, cw - 4, 4);
    }
  }
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

/** Clone a shared tiling texture with its own repeat (one clone per surface size). */
function tiled(base: THREE.Texture, rx: number, ry: number): THREE.Texture {
  const t = base.clone();
  t.repeat.set(rx, ry);
  t.needsUpdate = true;
  return t;
}

function createMeadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#8fba54';
  ctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 110; i++) {
    const x = (i * 173 + 91) % 1024;
    const y = (i * 251 + 43) % 1024;
    const r = 42 + (i % 65);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(182, 216, 106, 0.3)' : 'rgba(100, 148, 66, 0.24)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 200; i++) {
    const x = (i * 317 + 19) % 1024;
    const y = (i * 421 + 87) % 1024;
    ctx.fillStyle = i % 4 === 0 ? '#fff9e6' : i % 4 === 1 ? '#f6d860' : i % 4 === 2 ? '#b187d6' : '#f29572';
    ctx.beginPath();
    ctx.arc(x, y, 2.7, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(9, 9); // meadow disc is 130 m across
  return tex;
}

function FruitTree({
  position,
  scale = 1,
  fruitColor = '#d9483b',
}: {
  position: [number, number, number];
  scale?: number;
  fruitColor?: string;
}) {
  const grad = useMemo(() => getToonGradient(), []);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.14, 0.24, 1.7, 10]} />
        <meshToonMaterial color="#7d5336" gradientMap={grad} />
        <Outlines thickness={0.02} color={INK_OUTLINE} />
      </mesh>
      <mesh position={[0, 2.05, 0]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.05, 1]} />
        <meshToonMaterial color="#659e47" gradientMap={grad} />
        <Outlines thickness={0.022} color={INK_OUTLINE} />
      </mesh>
      <mesh position={[0.55, 1.85, 0.38]} castShadow>
        <dodecahedronGeometry args={[0.68, 1]} />
        <meshToonMaterial color="#7bb550" gradientMap={grad} />
      </mesh>
      <mesh position={[-0.52, 1.9, -0.35]} castShadow>
        <dodecahedronGeometry args={[0.72, 1]} />
        <meshToonMaterial color="#578c3d" gradientMap={grad} />
      </mesh>
      {[
        [0.65, 1.95, 0.72],
        [-0.5, 2.2, 0.75],
        [0.2, 1.65, 0.92],
        [0.85, 2.25, 0.1],
        [-0.75, 1.72, 0.42],
        [0.12, 2.65, 0.52],
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} castShadow>
          <sphereGeometry args={[0.11, 10, 10]} />
          <meshToonMaterial color={fruitColor} gradientMap={grad} />
        </mesh>
      ))}
    </group>
  );
}

const ORCHARD: { p: [number, number, number]; s: number; c: string }[] = [
  { p: [-15.6, -0.28, 3.4], s: 1.2, c: '#f0cb51' },
  { p: [-16.4, -0.28, -4.6], s: 1.35, c: '#df4b3d' },
  { p: [-15.2, -0.28, 9.4], s: 1.1, c: '#e88a3a' },
  { p: [-20.2, -0.28, 0.6], s: 1.25, c: '#df4b3d' },
  { p: [-19.6, -0.28, -9.8], s: 1.3, c: '#f0cb51' },
  { p: [-9.6, -0.28, -13.6], s: 1.2, c: '#e25a48' },
  { p: [-0.4, -0.28, -12.6], s: 1.3, c: '#f0cb51' },
  { p: [7.4, -0.28, -12.2], s: 1.15, c: '#df4b3d' },
  { p: [16.2, -0.28, -11.2], s: 1.3, c: '#e88a3a' },
  { p: [14.2, -0.28, -2.4], s: 1.2, c: '#df4b3d' },
  { p: [23.6, -0.28, 2.2], s: 1.25, c: '#f0cb51' },
  { p: [19.4, -0.28, -6.8], s: 1.35, c: '#e25a48' },
  { p: [9.6, -0.28, 10.6], s: 1.05, c: '#df4b3d' },
  { p: [-11.6, -0.28, 10.2], s: 1.1, c: '#f0cb51' },
];

/** Gentle S-curve across the front of the plot (x → z). */
function roadZ(x: number): number {
  return 14.2 + 1.7 * Math.sin(x * 0.16 + 0.6) + 0.6 * Math.sin(x * 0.07);
}

/**
 * Builds a flat ribbon following the road curve. `offset` shifts it sideways
 * (for edge lines); `dash` keeps only every other segment (centre line).
 */
function ribbonGeometry(width: number, offset: number, y: number, dash = false): THREE.BufferGeometry {
  const xs: number[] = [];
  for (let x = -125; x <= 125; x += 0.5) xs.push(x);
  const positions: number[] = [];
  const indices: number[] = [];
  const pts = xs.map((x) => new THREE.Vector2(x, roadZ(x)));
  pts.forEach((pt, i) => {
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    const dir = new THREE.Vector2().subVectors(next, prev).normalize();
    const n = new THREE.Vector2(-dir.y, dir.x);
    const c = pt.clone().addScaledVector(n, offset);
    positions.push(c.x + n.x * (width / 2), y, c.y + n.y * (width / 2));
    positions.push(c.x - n.x * (width / 2), y, c.y - n.y * (width / 2));
    if (i < pts.length - 1 && (!dash || Math.floor(i / 2) % 2 === 0)) {
      const a = i * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function CountryRoad({ evening }: { evening: boolean }) {
  const grad = useMemo(() => getToonGradient(), []);
  const geoms = useMemo(
    () => ({
      verge: ribbonGeometry(4.0, 0, -0.284),
      asphalt: ribbonGeometry(3.2, 0, -0.276),
      edgeL: ribbonGeometry(0.08, 1.38, -0.268),
      edgeR: ribbonGeometry(0.08, -1.38, -0.268),
      centre: ribbonGeometry(0.1, 0, -0.268, true),
    }),
    [],
  );
  const paint = evening ? '#d9d4c6' : '#f7f3e8';
  return (
    <group>
      <mesh geometry={geoms.verge} receiveShadow>
        <meshToonMaterial color={evening ? '#5f5a4d' : '#cdbb94'} gradientMap={grad} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geoms.asphalt} receiveShadow>
        <meshToonMaterial color={evening ? '#3c3d40' : '#5d5f63'} gradientMap={grad} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} />
      </mesh>
      <mesh geometry={geoms.edgeL}>
        <meshBasicMaterial color={paint} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      <mesh geometry={geoms.edgeR}>
        <meshBasicMaterial color={paint} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      <mesh geometry={geoms.centre}>
        <meshBasicMaterial color={evening ? '#d8b860' : '#f2cf5b'} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
    </group>
  );
}

/** Deterministic pseudo-random in [0, 1) so the layout is stable between reloads. */
function rand(seed: number): number {
  const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Ring of mixed conifers and broadleaf trees around the land, drawn as instanced
 * meshes (a few draw calls for ~180 trees). Leaves a gap where the road passes.
 */
function Forest({ evening }: { evening: boolean }) {
  const grad = useMemo(() => getToonGradient(), []);
  const { conifers, broadleaf } = useMemo(() => {
    const conifers: THREE.Matrix4[] = [];
    const broadleaf: THREE.Matrix4[] = [];
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    for (let i = 0; i < 320; i++) {
      const angle = rand(i) * Math.PI * 2;
      const radius = 25 + rand(i + 500) * 30;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      if (Math.abs(z - roadZ(x)) < 4) continue; // keep the lane clear
      if (inLake(x, z, 3) || nearRiver(x, z, 3.5)) continue; // and the water
      if (radius > 54) continue;
      const s = 0.85 + rand(i + 900) * 0.9;
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), rand(i + 70) * Math.PI);
      m.compose(new THREE.Vector3(x, -0.28, z), q, new THREE.Vector3(s, s * (0.9 + rand(i + 33) * 0.5), s));
      (rand(i + 1234) < 0.55 ? conifers : broadleaf).push(m.clone());
    }
    return { conifers, broadleaf };
  }, []);

  const pine = evening ? '#23402f' : '#3f6e45';
  const pineDark = evening ? '#1c3427' : '#33603b';
  const leaf = evening ? '#2c4a30' : '#5c8f45';
  const trunk = evening ? '#3a2a1e' : '#6b4a30';

  return (
    <group>
      <Instanced matrices={conifers} offset={[0, 0.6, 0]} color={trunk} grad={grad}>
        <cylinderGeometry args={[0.16, 0.22, 1.2, 7]} />
      </Instanced>
      <Instanced matrices={conifers} offset={[0, 2.2, 0]} color={pineDark} grad={grad}>
        <coneGeometry args={[1.35, 2.6, 9]} />
      </Instanced>
      <Instanced matrices={conifers} offset={[0, 3.5, 0]} color={pine} grad={grad}>
        <coneGeometry args={[1.0, 2.2, 9]} />
      </Instanced>
      <Instanced matrices={conifers} offset={[0, 4.6, 0]} color={pine} grad={grad}>
        <coneGeometry args={[0.62, 1.6, 9]} />
      </Instanced>
      <Instanced matrices={broadleaf} offset={[0, 0.8, 0]} color={trunk} grad={grad}>
        <cylinderGeometry args={[0.18, 0.26, 1.6, 7]} />
      </Instanced>
      <Instanced matrices={broadleaf} offset={[0, 2.6, 0]} color={leaf} grad={grad}>
        <icosahedronGeometry args={[1.45, 1]} />
      </Instanced>
      <Instanced matrices={broadleaf} offset={[0.6, 3.3, 0.3]} color={pine} grad={grad}>
        <icosahedronGeometry args={[0.95, 1]} />
      </Instanced>
    </group>
  );
}

/** One instanced mesh: each matrix is applied after a fixed local offset. */
function Instanced({
  matrices,
  offset,
  color,
  grad,
  children,
}: {
  matrices: THREE.Matrix4[];
  offset: [number, number, number];
  color: string;
  grad: THREE.Texture;
  children: ReactNode;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const local = new THREE.Matrix4().makeTranslation(...offset);
    matrices.forEach((mat, i) => mesh.setMatrixAt(i, mat.clone().multiply(local)));
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [matrices, offset]);
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, matrices.length]} castShadow receiveShadow>
      {children}
      <meshToonMaterial color={color} gradientMap={grad} />
    </instancedMesh>
  );
}

/** Rows of sunflowers (stem, leaves, petals, seed head), all instanced. */
function SunflowerField({ position }: { position: [number, number, number] }) {
  const grad = useMemo(() => getToonGradient(), []);
  const plants = useMemo(() => {
    const out: THREE.Matrix4[] = [];
    const q = new THREE.Quaternion();
    // Flower heads all face roughly toward the house / morning sun (−x, +z).
    const face = new THREE.Euler(0, -0.9, 0);
    let i = 0;
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 12; col++) {
        i++;
        const x = (row - 4) * 0.95 + (rand(i) - 0.5) * 0.25;
        const z = (col - 5.5) * 0.85 + (rand(i + 50) - 0.5) * 0.25;
        const h = 0.85 + rand(i + 99) * 0.35;
        q.setFromEuler(new THREE.Euler(face.x, face.y + (rand(i + 7) - 0.5) * 0.5, 0));
        out.push(new THREE.Matrix4().compose(new THREE.Vector3(x, 0, z), q, new THREE.Vector3(h, h, h)));
      }
    }
    return out;
  }, []);

  return (
    <group position={position}>
      {/* Tilled soil bed */}
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[9.6, 0.06, 10.8]} />
        <meshToonMaterial color="#7b5a3c" gradientMap={grad} />
      </mesh>
      <Instanced matrices={plants} offset={[0, 0.9, 0]} color="#4f7a34" grad={grad}>
        <cylinderGeometry args={[0.04, 0.06, 1.8, 6]} />
      </Instanced>
      <Instanced matrices={plants} offset={[0.14, 0.9, 0]} color="#5f9140" grad={grad}>
        <sphereGeometry args={[0.18, 8, 6]} />
      </Instanced>
      {/* Petals: a flattened, spiky disc */}
      <Instanced matrices={plants} offset={[0, 1.85, 0.08]} color="#f5c02a" grad={grad}>
        <cylinderGeometry args={[0.36, 0.36, 0.05, 14]} onUpdate={(g) => g.rotateX(Math.PI / 2)} />
      </Instanced>
      <Instanced matrices={plants} offset={[0, 1.85, 0.12]} color="#5a3518" grad={grad}>
        <cylinderGeometry args={[0.17, 0.17, 0.07, 12]} onUpdate={(g) => g.rotateX(Math.PI / 2)} />
      </Instanced>
    </group>
  );
}

/** Lake in the back of the view (ellipse) and the river that feeds it. */
const LAKE = { x: -14, z: -31, rx: 13, rz: 6.5 };
const RIVER_POINTS: [number, number][] = [
  [34, -64],
  [27, -50],
  [18, -44],
  [9, -40],
  [0, -36],
  [-6, -33],
];

function inLake(x: number, z: number, margin = 0): boolean {
  const dx = (x - LAKE.x) / (LAKE.rx + margin);
  const dz = (z - LAKE.z) / (LAKE.rz + margin);
  return dx * dx + dz * dz < 1;
}

const RIVER_SAMPLES = (() => {
  const curve = new THREE.CatmullRomCurve3(RIVER_POINTS.map(([x, z]) => new THREE.Vector3(x, 0, z)));
  return curve.getSpacedPoints(80);
})();

function nearRiver(x: number, z: number, dist: number): boolean {
  return RIVER_SAMPLES.some((p) => Math.hypot(p.x - x, p.z - z) < dist);
}

/** Flat ribbon along a list of points (used for the river). */
function pathRibbon(points: THREE.Vector3[], width: (t: number) => number, y: number): THREE.BufferGeometry {
  const positions: number[] = [];
  const indices: number[] = [];
  points.forEach((pt, i) => {
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const dir = new THREE.Vector3().subVectors(next, prev).setY(0).normalize();
    const n = new THREE.Vector3(-dir.z, 0, dir.x);
    const w = width(i / (points.length - 1)) / 2;
    positions.push(pt.x + n.x * w, y, pt.z + n.z * w, pt.x - n.x * w, y, pt.z - n.z * w);
    if (i < points.length - 1) {
      const a = i * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

/** Lake, river and a ring of soft distant hills, tinted by the fog. */
function Landscape({ evening }: { evening: boolean }) {
  const grad = useMemo(() => getToonGradient(), []);
  const river = useMemo(() => pathRibbon(RIVER_SAMPLES, (t) => 1.6 + t * 2.2, -0.272), []);
  const riverBank = useMemo(() => pathRibbon(RIVER_SAMPLES, (t) => 2.8 + t * 2.6, -0.276), []);
  const waterRef = useRef<THREE.MeshStandardMaterial>(null);
  useFrame(({ clock }) => {
    // A faint shimmer on the water
    if (waterRef.current) waterRef.current.roughness = 0.12 + Math.sin(clock.getElapsedTime() * 0.8) * 0.04;
  });
  const water = evening ? '#2a4a66' : '#5ca7c8';
  const shore = evening ? '#5b5848' : '#d8c896';

  const hills = useMemo(
    () =>
      Array.from({ length: 14 }).map((_, i) => {
        const a = Math.PI * (1.05 + (i / 13) * 0.9); // the back half of the horizon
        const r = 78 + rand(i + 300) * 18;
        return {
          x: Math.cos(a) * r,
          z: Math.sin(a) * r,
          w: 16 + rand(i + 310) * 18,
          h: 9 + rand(i + 320) * 13,
          tone: i % 3,
        };
      }),
    [],
  );
  const hillTones = evening ? ['#24342f', '#1f2d2a', '#2a3a35'] : ['#7fa36a', '#6e955f', '#8db07a'];

  return (
    <group>
      {/* Lake with a sandy shore */}
      <mesh position={[LAKE.x, -0.278, LAKE.z]} rotation={[-Math.PI / 2, 0, 0]} scale={[LAKE.rx + 1.4, LAKE.rz + 1.4, 1]}>
        <circleGeometry args={[1, 48]} />
        <meshToonMaterial color={shore} gradientMap={grad} />
      </mesh>
      <mesh position={[LAKE.x, -0.27, LAKE.z]} rotation={[-Math.PI / 2, 0, 0]} scale={[LAKE.rx, LAKE.rz, 1]}>
        <circleGeometry args={[1, 48]} />
        <meshStandardMaterial ref={waterRef} color={water} roughness={0.12} metalness={0.25} />
      </mesh>
      {/* A little jetty */}
      <mesh position={[LAKE.x + 3, -0.12, LAKE.z + LAKE.rz - 0.6]} castShadow>
        <boxGeometry args={[1.1, 0.1, 3.2]} />
        <meshToonMaterial color="#9b7a55" gradientMap={grad} />
      </mesh>
      {/* River */}
      <mesh geometry={riverBank}>
        <meshToonMaterial color={shore} gradientMap={grad} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={river}>
        <meshStandardMaterial color={water} roughness={0.15} metalness={0.25} side={THREE.DoubleSide} />
      </mesh>
      {/* Distant rolling hills */}
      {hills.map((h, i) => (
        <mesh key={i} position={[h.x, -0.3, h.z]} scale={[h.w, h.h, h.w * 0.6]}>
          <sphereGeometry args={[1, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshToonMaterial color={hillTones[h.tone]} gradientMap={grad} />
        </mesh>
      ))}
    </group>
  );
}

/** Polytunnel with rows of staked tomatoes, peppers and lettuces. */
function Polytunnel({ position }: { position: [number, number, number] }) {
  const grad = useMemo(() => getToonGradient(), []);
  const length = 6.4;
  const radius = 1.75;
  return (
    <group position={position}>
      {/* Translucent cover */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius, radius, length, 28, 1, true, 0, Math.PI]} />
        <meshStandardMaterial
          color="#f4f8f2"
          transparent
          opacity={0.32}
          roughness={0.4}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      {/* Hoops */}
      {Array.from({ length: 6 }).map((_, i) => (
        <mesh key={i} position={[-length / 2 + (i * length) / 5, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
          <torusGeometry args={[radius, 0.03, 6, 28, Math.PI]} />
          <meshToonMaterial color="#d9dcd6" gradientMap={grad} />
        </mesh>
      ))}
      {/* Two beds */}
      {[-0.7, 0.7].map((z) => (
        <mesh key={z} position={[0, 0.1, z]} receiveShadow>
          <boxGeometry args={[length - 0.4, 0.2, 0.8]} />
          <meshToonMaterial color="#6e4f35" gradientMap={grad} />
        </mesh>
      ))}
      {/* Tomatoes on stakes (back bed) */}
      {Array.from({ length: 7 }).map((_, i) => {
        const x = -2.6 + i * 0.85;
        return (
          <group key={`t${i}`} position={[x, 0.2, -0.7]}>
            <mesh position={[0, 0.55, 0]}>
              <cylinderGeometry args={[0.015, 0.015, 1.1, 5]} />
              <meshToonMaterial color="#a88a5c" gradientMap={grad} />
            </mesh>
            {[0.3, 0.6, 0.88].map((y, j) => (
              <mesh key={j} position={[(j - 1) * 0.06, y, 0.05]}>
                <icosahedronGeometry args={[0.17 - j * 0.03, 1]} />
                <meshToonMaterial color={j % 2 ? '#4f8a3a' : '#5f9a44'} gradientMap={grad} />
              </mesh>
            ))}
            {[
              [0.12, 0.42, 0.14],
              [-0.1, 0.55, 0.13],
              [0.06, 0.72, 0.15],
            ].map((p, j) => (
              <mesh key={`f${j}`} position={p as [number, number, number]}>
                <sphereGeometry args={[0.045, 10, 8]} />
                <meshToonMaterial color={j === 1 && i % 3 === 0 ? '#e8a23a' : '#d9412f'} gradientMap={grad} />
              </mesh>
            ))}
          </group>
        );
      })}
      {/* Peppers and lettuces (front bed) */}
      {Array.from({ length: 10 }).map((_, i) => {
        const x = -2.7 + i * 0.6;
        const lettuce = i % 2 === 0;
        return (
          <group key={`l${i}`} position={[x, 0.22, 0.7]}>
            <mesh position={[0, lettuce ? 0.1 : 0.2, 0]} scale={lettuce ? [1, 0.6, 1] : [0.8, 1.1, 0.8]}>
              <icosahedronGeometry args={[lettuce ? 0.17 : 0.14, 1]} />
              <meshToonMaterial color={lettuce ? '#8cc65a' : '#4a8236'} gradientMap={grad} />
            </mesh>
            {!lettuce && (
              <mesh position={[0.06, 0.18, 0.08]}>
                <capsuleGeometry args={[0.03, 0.05, 4, 8]} />
                <meshToonMaterial color={i % 4 === 1 ? '#e8c23a' : '#c9362a'} gradientMap={grad} />
              </mesh>
            )}
          </group>
        );
      })}
      {/* Door frame at one end */}
      <mesh position={[length / 2, 0.9, 0]}>
        <boxGeometry args={[0.06, 1.8, 0.9]} />
        <meshToonMaterial color="#8a5a34" gradientMap={grad} transparent opacity={0.9} />
      </mesh>
    </group>
  );
}

function RaisedBed({
  position,
  rotation = [0, 0, 0],
  size = [2.6, 0.42, 1.65],
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  size?: [number, number, number];
}) {
  const grad = useMemo(() => getToonGradient(), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, size[1] / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshToonMaterial color="#b27e4c" gradientMap={grad} />
        <Outlines thickness={0.018} color={INK_OUTLINE} />
      </mesh>
      <mesh position={[0, size[1] - 0.02, 0]} receiveShadow>
        <boxGeometry args={[size[0] - 0.18, 0.08, size[2] - 0.18]} />
        <meshToonMaterial color="#6e4b34" gradientMap={grad} />
      </mesh>
      {[
        [-0.75, 0.56, -0.32, '#5a9944', 0.28],
        [-0.2, 0.58, -0.28, '#81ba50', 0.3],
        [0.45, 0.56, -0.3, '#4c863b', 0.28],
        [0.82, 0.55, 0.28, '#73ad48', 0.26],
        [-0.65, 0.55, 0.3, '#8dc45a', 0.27],
        [0.05, 0.6, 0.25, '#5f9c46', 0.3],
      ].map(([x, y, z, col, r], i) => (
        <mesh key={i} position={[x as number, y as number, z as number]} castShadow>
          <dodecahedronGeometry args={[r as number, 0]} />
          <meshToonMaterial color={col as string} gradientMap={grad} />
        </mesh>
      ))}
      {[
        [-0.3, 0.78, 0.22, '#f2b84b'],
        [0.52, 0.76, -0.22, '#e25b45'],
        [0.2, 0.78, 0.35, '#f2b84b'],
      ].map(([x, y, z, col], i) => (
        <mesh key={i} position={[x as number, y as number, z as number]}>
          <sphereGeometry args={[0.09, 8, 8]} />
          <meshToonMaterial color={col as string} gradientMap={grad} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Rural hamlet / big suburban Solarpunk homestead surrounding Menno's living room.
 * Features neighboring cottages, clickable greenhouse, EV charger, beehive, raised beds & fruit trees.
 */
export function SolarpunkProperty({
  isExterior,
  evening,
  onEnterHouse,
  onHoverChange,
  onInspectProp,
}: SolarpunkPropertyProps) {
  const grad = useMemo(() => getToonGradient(), []);
  const house = useMemo(() => {
    const clad = createCladdingTexture();
    const tile = createRoofTileTexture();
    return {
      front: tiled(clad, 10.6, 1),
      side: tiled(clad, 8.9, 1),
      gable: tiled(clad, 1, 1),
      roofFront: tiled(tile, 11.3 / 0.9, 6.65 / 0.9),
      roofBack: tiled(tile, 11.3 / 0.9, 5.71 / 0.9),
      roofTerrace: tiled(tile, 8.4 / 0.9, 4.1 / 0.9),
    };
  }, []);
  // Walls as extruded shapes with real holes for the door and windows.
  const walls = useMemo(() => {
    const wallWithHoles = (w: number, h: number, holes: [number, number, number, number][], trimStart = 0) => {
      // trimStart shortens the -x end so corner walls butt instead of overlapping (overlap = z-fighting).
      const shape = new THREE.Shape();
      shape.moveTo(-w / 2 + trimStart, -h / 2);
      shape.lineTo(w / 2, -h / 2);
      shape.lineTo(w / 2, h / 2);
      shape.lineTo(-w / 2 + trimStart, h / 2);
      shape.closePath();
      holes.forEach(([cx, cy, hw, hh]) => {
        const p = new THREE.Path();
        p.moveTo(cx - hw / 2, cy - hh / 2);
        p.lineTo(cx - hw / 2, cy + hh / 2);
        p.lineTo(cx + hw / 2, cy + hh / 2);
        p.lineTo(cx + hw / 2, cy - hh / 2);
        p.closePath();
        shape.holes.push(p);
      });
      const g = new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: false });
      g.translate(0, 0, -0.12);
      return g;
    };
    return {
      // [centre x, centre y, width, height] relative to the wall centre (y = 2.15)
      front: wallWithHoles(10.6, 4.45, [
        [-0.6, -0.92, 1.32, 2.42],
        [-3.3, -0.1, 2.0, 1.35],
        [2.7, -0.1, 2.2, 1.35],
        [4.35, -0.1, 0.7, 1.35],
      ]),
      right: wallWithHoles(8.84, 4.45, [
        [-0.6, -0.55, 3.4, 2.4],
        [2.85, -0.1, 1.4, 1.35],
      ], 0.24),
    };
  }, []);
  const gableGeom = useMemo(() => {
    // Triangle in the (z, y) plane: eaves at ±4.42, ridge 2.65 above the wall top.
    const shape = new THREE.Shape();
    shape.moveTo(-4.42, 0);
    shape.lineTo(4.42, 0);
    shape.lineTo(0, 2.65);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: false });
  }, []);
  const meadowTex = useMemo(() => createMeadowTexture(), []);

  const gardenLight1Ref = useRef<THREE.PointLight>(null);
  const gardenLight2Ref = useRef<THREE.PointLight>(null);
  const greenhouseLightRef = useRef<THREE.PointLight>(null);
  const nightGlowRef = useRef(evening ? 1 : 0);

  const [hoveredProp, setHoveredProp] = useState<
    'house' | 'greenhouse' | 'ev' | 'hive' | 'doghouse' | 'greenwall' | 'gnome' | null
  >(null);

  useFrame((_, delta) => {
    // Smooth gradual fade-in of solar garden lights during dusk
    nightGlowRef.current = THREE.MathUtils.lerp(
      nightGlowRef.current,
      evening ? 1 : 0,
      1 - Math.exp(-delta * 1.3),
    );
    const g = nightGlowRef.current;
    if (gardenLight1Ref.current) gardenLight1Ref.current.intensity = g * 3.8;
    if (gardenLight2Ref.current) gardenLight2Ref.current.intensity = g * 3.4;
    if (greenhouseLightRef.current) greenhouseLightRef.current.intensity = g * 3.2;
  });

  return (
    <group>
      {/* === Surrounding Sunlit Rural Meadow === */}
      <mesh position={[0, -0.3, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[130, 64]} />
        <meshToonMaterial map={meadowTex} color={evening ? '#465d41' : '#ffffff'} gradientMap={grad} />
      </mesh>

      {/* Soft rural hamlet hills & hedgerows (suburban/countryside, not steep cliffs) */}
      {[
        { pos: [14, 1.1, -24], scale: [22, 3.4, 12], color: evening ? '#283830' : '#85b357' },
        { pos: [-24, 0.9, -4], scale: [13, 2.6, 18], color: evening ? '#2f4036' : '#a1c86b' },
      ].map((hill, i) => (
        <mesh
          key={i}
          position={hill.pos as [number, number, number]}
          scale={hill.scale as [number, number, number]}
        >
          <sphereGeometry args={[1, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshToonMaterial color={hill.color} gradientMap={grad} />
        </mesh>
      ))}

      {/* Curvy country lane with edge lines and a dashed centre line */}
      <CountryRoad evening={evening} />

      {/* Warm stone & wooden-plank garden walkway */}
      {/* Ends at the road verge (z ≈ 12.9) instead of overlapping the lane. */}
      <mesh position={[-0.6, -0.27, 8.45]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.1, 8.9]} />
        <meshToonMaterial color="#e0c7a0" gradientMap={grad} />
      </mesh>
      {/* Stepping stones branching to the herb spiral & pond */}
      {[
        [1.1, -0.265, 5.4],
        [2.4, -0.265, 5.2],
        [4.1, -0.265, 5.0],
        [5.4, -0.265, 4.7],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]} rotation={[-Math.PI / 2, 0, i * 0.4]}>
          <circleGeometry args={[0.38, 10]} />
          <meshToonMaterial color="#dfd4c0" gradientMap={grad} />
        </mesh>
      ))}

      {/* === Warm Solar Garden Path Bollards (glow softly in Evening / Dark mode) === */}
      {[
        [-1.85, -0.28, 5.8],
        [0.65, -0.28, 6.2],
        [-1.85, -0.28, 9.4],
        [0.65, -0.28, 9.6],
        [3.3, -0.28, 5.6],
        [6.1, -0.28, 3.6],
      ].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          {/* Dark timber/metal bollard post */}
          <mesh position={[0, 0.24, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.065, 0.48, 8]} />
            <meshToonMaterial color="#3b332d" gradientMap={grad} />
          </mesh>
          {/* Warm glowing lantern head */}
          <mesh position={[0, 0.52, 0]}>
            <cylinderGeometry args={[0.075, 0.065, 0.14, 10]} />
            <meshStandardMaterial
              color="#fff1c4"
              emissive="#ffbc59"
              emissiveIntensity={evening ? 2.6 : 0.22}
            />
          </mesh>
          {/* Tiny solar cap */}
          <mesh position={[0, 0.61, 0]}>
            <cylinderGeometry args={[0.095, 0.095, 0.035, 10]} />
            <meshToonMaterial color="#2f2a27" gradientMap={grad} />
          </mesh>
        </group>
      ))}

      {/* Smoothly fading warm evening garden & greenhouse pools of light */}
      <pointLight
        ref={gardenLight1Ref}
        position={[-0.6, 1.1, 7.6]}
        color="#ffc56e"
        intensity={0}
        distance={10}
        decay={2}
      />
      <pointLight
        ref={gardenLight2Ref}
        position={[5.2, 1.1, 4.4]}
        color="#ffcb78"
        intensity={0}
        distance={9}
        decay={2}
      />
      <pointLight
        ref={greenhouseLightRef}
        position={[12.6, 1.35, -6.6]}
        color="#ffd285"
        intensity={0}
        distance={8}
        decay={2}
      />

      {/* Cozy wooden garden bench outside the right wall */}
      <group position={[6.1, -0.28, 1.3]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.46, 0]} castShadow>
          <boxGeometry args={[1.45, 0.1, 0.48]} />
          <meshToonMaterial color="#b38252" gradientMap={grad} />
          <Outlines thickness={0.014} color={INK_OUTLINE} />
        </mesh>
        {[-0.55, 0.55].map((x, i) => (
          <mesh key={i} position={[x, 0.22, 0]} castShadow>
            <boxGeometry args={[0.12, 0.44, 0.42]} />
            <meshToonMaterial color="#8f633c" gradientMap={grad} />
          </mesh>
        ))}
      </group>

      {/* === Clickable Geodesic Glass Greenhouse Dome (off to the side) === */}
      <group
        position={[12.6, -0.28, -6.6]}
        onClick={(e) => {
          e.stopPropagation();
          onInspectProp?.('🌱 Geodesic Greenhouse — Heirloom tomatoes, figs & spring seedlings thriving at 24°C.');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredProp('greenhouse');
          onHoverChange?.(true, 'Inspect Greenhouse');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredProp(null);
          onHoverChange?.(false);
        }}
      >
        <HoverGlow active={hoveredProp === 'greenhouse'} radius={2.6} y={0.05} lightY={1.6} lightDistance={6} />
        <mesh position={[0, 0.16, 0]} receiveShadow>
          <cylinderGeometry args={[2.15, 2.25, 0.32, 12]} />
          <meshToonMaterial color="#c9c0b0" gradientMap={grad} />
          <Outlines
            thickness={hoveredProp === 'greenhouse' ? 0.036 : 0.018}
            color={hoveredProp === 'greenhouse' ? '#fff0b3' : INK_OUTLINE}
          />
        </mesh>
        <mesh position={[0, 0.28, 0]} castShadow>
          <icosahedronGeometry args={[2.05, 1]} />
          <meshStandardMaterial
            color="#c8ebfa"
            transparent
            opacity={0.48}
            roughness={0.18}
            metalness={0.1}
          />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <icosahedronGeometry args={[2.07, 1]} />
          <meshBasicMaterial color={hoveredProp === 'greenhouse' ? '#fff3c4' : '#e8eef2'} wireframe />
        </mesh>
        <mesh position={[-0.45, 0.65, 0.2]}>
          <dodecahedronGeometry args={[0.62, 0]} />
          <meshToonMaterial color="#5ea045" gradientMap={grad} />
        </mesh>
        <mesh position={[0.55, 0.58, -0.25]}>
          <dodecahedronGeometry args={[0.52, 0]} />
          <meshToonMaterial color="#7cb852" gradientMap={grad} />
        </mesh>
      </group>

      {/* === Clickable Stylized EV Parked & Charging from Roof Solar === */}
      <group
        position={[-8.8, -0.28, 8.2]}
        rotation={[0, 0.42, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onInspectProp?.('⚡ Carport solar charger: charging at 7.4 kW straight from the panels overhead (84%).');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredProp('ev');
          onHoverChange?.(true, 'Check Solar EV Charger');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredProp(null);
          onHoverChange?.(false);
        }}
      >
        <HoverGlow active={hoveredProp === 'ev'} radius={2.35} y={0.05} lightY={1.5} lightDistance={5.5} />
        <Suspense fallback={null}>
          <SculptedEvMesh />
        </Suspense>
        {/* Carport: gravel pad, timber posts and a solar roof */}
        <mesh position={[0.2, 0.03, 0]} receiveShadow>
          <boxGeometry args={[3.7, 0.06, 4.7]} />
          <meshToonMaterial color="#c9bba1" gradientMap={grad} />
        </mesh>
        {[
          [-1.55, -2.1],
          [1.95, -2.1],
          [-1.55, 2.1],
          [1.95, 2.1],
        ].map(([x, z], i) => (
          <mesh key={i} position={[x, 1.2, z]} castShadow>
            <boxGeometry args={[0.16, 2.4, 0.16]} />
            <meshToonMaterial color="#8a5a34" gradientMap={grad} />
            <Outlines thickness={0.012} color={INK_OUTLINE} />
          </mesh>
        ))}
        <group position={[0.2, 2.45, 0]} rotation={[0, 0, 0.06]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[4.0, 0.12, 4.9]} />
            <meshToonMaterial color="#9a6a42" gradientMap={grad} />
            <Outlines thickness={0.014} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[0, 0.08, 0]}>
            <boxGeometry args={[3.6, 0.05, 4.4]} />
            <meshStandardMaterial color="#1f3150" roughness={0.3} metalness={0.4} />
          </mesh>
        </group>
        {/* Charging cable from the post to the car's port */}
        <mesh>
          <tubeGeometry
            args={[
              new THREE.CatmullRomCurve3([
                new THREE.Vector3(1.33, 0.92, 0.6),
                new THREE.Vector3(1.22, 0.35, 0.75),
                new THREE.Vector3(1.0, 0.25, 0.95),
                new THREE.Vector3(0.86, 0.62, 1.05),
              ]),
              24,
              0.022,
              8,
              false,
            ]}
          />
          <meshToonMaterial color="#26282b" gradientMap={grad} />
        </mesh>
        <mesh position={[0.85, 0.62, 1.05]}>
          <boxGeometry args={[0.04, 0.09, 0.12]} />
          <meshStandardMaterial color="#57c995" emissive="#57c995" emissiveIntensity={1.2} />
        </mesh>
        <group position={[1.45, 0, 0.6]}>
          <mesh position={[0, 0.65, 0]} castShadow>
            <boxGeometry args={[0.22, 1.3, 0.22]} />
            <meshToonMaterial color="#f2ece0" gradientMap={grad} />
            <Outlines thickness={0.014} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[0, 0.95, 0.12]}>
            <boxGeometry args={[0.12, 0.16, 0.02]} />
            <meshStandardMaterial color="#57c995" emissive="#57c995" emissiveIntensity={1.6} />
          </mesh>
        </group>
      </group>

      {/* === Permaculture Raised Beds === */}
      <RaisedBed position={[-4.2, -0.28, 6.9]} size={[3.1, 0.44, 1.9]} />
      <RaisedBed position={[-4.2, -0.28, 9.6]} size={[3.1, 0.44, 1.8]} />
      <RaisedBed position={[4.4, -0.28, 8.6]} rotation={[0, -0.15, 0]} size={[2.9, 0.44, 1.8]} />

      {/* Lavender & wildflower border tufts along walkway */}
      {[
        [-1.95, -0.12, 5.2, '#9b72cf'],
        [-2.05, -0.12, 6.1, '#8c62c2'],
        [0.7, -0.12, 9.2, '#f2b84b'],
        [0.9, -0.12, 8.4, '#9b72cf'],
      ].map(([x, y, z, col], i) => (
        <mesh key={i} position={[x as number, y as number, z as number]} castShadow>
          <dodecahedronGeometry args={[0.26, 0]} />
          <meshToonMaterial color={col as string} gradientMap={grad} />
        </mesh>
      ))}

      {/* === Permaculture Herb Spiral === */}
      <group position={[1.8, -0.26, 6.8]}>
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <cylinderGeometry args={[1.25, 1.32, 0.16, 20]} />
          <meshToonMaterial color="#dfd4be" gradientMap={grad} />
        </mesh>
        <mesh position={[0, 0.24, 0]} castShadow>
          <cylinderGeometry args={[0.92, 1.0, 0.2, 18]} />
          <meshToonMaterial color="#75ae4a" gradientMap={grad} />
          <Outlines thickness={0.015} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0, 0.44, 0]} castShadow>
          <cylinderGeometry args={[0.56, 0.64, 0.22, 16]} />
          <meshToonMaterial color="#8bc256" gradientMap={grad} />
        </mesh>
        <mesh position={[0, 0.64, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.32, 0.2, 14]} />
          <meshToonMaterial color="#5d9442" gradientMap={grad} />
        </mesh>
      </group>

      {/* === Sparkling Garden Pond === */}
      <group position={[7.8, -0.26, 4.4]}>
        <mesh rotation={[-Math.PI / 2, 0, 0.2]} receiveShadow>
          <circleGeometry args={[2.1, 24]} />
          <meshToonMaterial color="#67bcd2" gradientMap={grad} />
        </mesh>
        {[0, 0.7, 1.4, 2.1, 2.9, 3.8, 4.6, 5.4].map((a, i) => (
          <mesh
            key={i}
            position={[Math.cos(a) * 2.05, 0.1, Math.sin(a) * 2.05]}
            scale={[1.2, 0.55, 0.9]}
            castShadow
          >
            <dodecahedronGeometry args={[0.3, 0]} />
            <meshToonMaterial color="#c8c0b2" gradientMap={grad} />
          </mesh>
        ))}
        <mesh position={[-0.4, 0.03, 0.35]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.32, 14]} />
          <meshToonMaterial color="#5da346" gradientMap={grad} />
        </mesh>
        <mesh position={[0.55, 0.03, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.25, 14]} />
          <meshToonMaterial color="#6db54f" gradientMap={grad} />
        </mesh>
      </group>

      {/* === Rainwater Harvesting Barrel === */}
      <group position={[5.65, -0.28, -2.1]}>
        <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.52, 0.52, 1.3, 16]} />
          <meshToonMaterial color="#4e7da8" gradientMap={grad} />
          <Outlines thickness={0.018} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0, 1.32, 0]}>
          <cylinderGeometry args={[0.54, 0.54, 0.06, 16]} />
          <meshToonMaterial color="#3c6285" gradientMap={grad} />
        </mesh>
      </group>

      {/* === Clickable Wooden Beehive === */}
      <group
        position={[8.1, -0.28, 0.9]}
        onClick={(e) => {
          e.stopPropagation();
          onInspectProp?.('🐝 Backyard Beehive — Pollinating the apple & pear guilds all summer long.');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredProp('hive');
          onHoverChange?.(true, 'Inspect Beehive');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredProp(null);
          onHoverChange?.(false);
        }}
      >
        <HoverGlow active={hoveredProp === 'hive'} radius={0.85} y={0.05} lightY={1.0} lightDistance={3.2} />
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[0.78, 0.85, 0.72]} />
          <meshToonMaterial color="#e8ba54" gradientMap={grad} />
          <Outlines
            thickness={hoveredProp === 'hive' ? 0.036 : 0.018}
            color={hoveredProp === 'hive' ? '#fff0b3' : INK_OUTLINE}
          />
        </mesh>
        <mesh position={[0, 1.0, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.66, 0.34, 4]} />
          <meshToonMaterial color="#4c555c" gradientMap={grad} />
          <Outlines thickness={0.018} color={INK_OUTLINE} />
        </mesh>
      </group>

      {/* === Fruit Trees framing the big suburban/rural plot === */}
      <FruitTree position={[-11.2, -0.28, 4.6]} scale={1.15} fruitColor="#df4b3d" />
      <FruitTree position={[-11.6, -0.28, -1.8]} scale={1.3} fruitColor="#f0cb51" />
      <FruitTree position={[-3.2, -0.28, -7.8]} scale={1.45} fruitColor="#df4b3d" />
      <FruitTree position={[3.8, -0.28, -8.2]} scale={1.35} fruitColor="#f0cb51" />
      <FruitTree position={[8.6, -0.28, -4.8]} scale={1.2} fruitColor="#e25a48" />
      <FruitTree position={[-14.2, -0.28, -6.4]} scale={1.25} fruitColor="#df4b3d" />
      {/* Orchard rows spreading across the open land */}
      {ORCHARD.map((t, i) => (
        <FruitTree key={i} position={t.p} scale={t.s} fruitColor={t.c} />
      ))}

      {/* === BACKYARD EASTER EGGS (orbit behind the house to discover!) === */}

      {/* 1. Lush Vertical Green Plant Wall on the exterior back of the farmhouse */}
      <group
        position={[-0.6, 1.95, -4.48]}
        onClick={(e) => {
          e.stopPropagation();
          onInspectProp?.('🌿 Easter Egg! Vertical Living Wall — 24 herbs & ferns thriving on the shaded north wall.');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredProp('greenwall');
          onHoverChange?.(true, 'Inspect Secret Living Wall');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredProp(null);
          onHoverChange?.(false);
        }}
      >
        <HoverGlow active={hoveredProp === 'greenwall'} radius={1.9} y={-2.18} lightY={0.1} lightDistance={4.8} offset={[0, -0.6]} />
        {/* Cedar trellis backing */}
        <mesh castShadow>
          <boxGeometry args={[4.4, 2.35, 0.08]} />
          <meshToonMaterial color="#8f643e" gradientMap={grad} />
          <Outlines
            thickness={hoveredProp === 'greenwall' ? 0.036 : 0.014}
            color={hoveredProp === 'greenwall' ? '#fff0b3' : INK_OUTLINE}
          />
        </mesh>
        {/* Grid of lush leafy planter pockets */}
        {Array.from({ length: 18 }).map((_, i) => {
          const col = i % 6;
          const row = Math.floor(i / 6);
          const px = -1.75 + col * 0.7;
          const py = -0.72 + row * 0.72;
          return (
            <group key={i} position={[px, py, -0.1]}>
              <mesh castShadow>
                <dodecahedronGeometry args={[0.28 + (i % 3) * 0.04, 0]} />
                <meshToonMaterial
                  color={i % 3 === 0 ? '#5ea045' : i % 3 === 1 ? '#7cb852' : '#4a853a'}
                  gradientMap={grad}
                />
              </mesh>
              {i % 4 === 0 && (
                <mesh position={[0.08, 0.06, -0.18]}>
                  <sphereGeometry args={[0.075, 8, 8]} />
                  <meshToonMaterial color={i % 8 === 0 ? '#f4c553' : '#e87860'} gradientMap={grad} />
                </mesh>
              )}
            </group>
          );
        })}
      </group>

      {/* 2. Cozy Wooden Dog House behind the house */}
      <group
        position={[2.55, -0.28, -5.2]}
        rotation={[0, Math.PI, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onInspectProp?.('🐶 Woof! You found the secret backyard doghouse!');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredProp('doghouse');
          onHoverChange?.(true, 'Inspect Backyard Doghouse');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredProp(null);
          onHoverChange?.(false);
        }}
      >
        <HoverGlow active={hoveredProp === 'doghouse'} radius={1.05} y={0.05} lightY={1.1} lightDistance={3.6} />
        {/* Timber walls */}
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.05, 0.9, 1.2]} />
          <meshToonMaterial color="#c4925e" gradientMap={grad} />
          <Outlines
            thickness={hoveredProp === 'doghouse' ? 0.036 : 0.016}
            color={hoveredProp === 'doghouse' ? '#fff0b3' : INK_OUTLINE}
          />
        </mesh>
        {/* Pitched terracotta roof */}
        <mesh position={[0, 1.12, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.98, 0.58, 4]} />
          <meshToonMaterial color="#c96544" gradientMap={grad} />
          <Outlines thickness={0.016} color={INK_OUTLINE} />
        </mesh>
        {/* Cozy dark doorway */}
        <mesh position={[0, 0.34, 0.61]}>
          <boxGeometry args={[0.46, 0.62, 0.04]} />
          <meshToonMaterial color="#2b211b" gradientMap={grad} />
        </mesh>
        {/* Little cream bone nameplate above door */}
        <mesh position={[0, 0.74, 0.62]}>
          <boxGeometry args={[0.36, 0.11, 0.03]} />
          <meshToonMaterial color="#f5ecda" gradientMap={grad} />
        </mesh>
        {/* Dog water bowl outside */}
        <mesh position={[0.68, 0.09, 0.42]} castShadow>
          <cylinderGeometry args={[0.16, 0.2, 0.16, 12]} />
          <meshToonMaterial color="#4e84a8" gradientMap={grad} />
        </mesh>
      </group>

      {/* 3. Hidden Permaculture Garden Gnome + Wooden Compost Bin */}
      <group
        position={[-3.4, -0.28, -5.2]}
        rotation={[0, Math.PI + 0.3, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onInspectProp?.('🧙‍♂️ Easter Egg found! Backyard Permaculture Gnome (+10 Compost Wisdom).');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredProp('gnome');
          onHoverChange?.(true, 'Inspect Secret Garden Gnome');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredProp(null);
          onHoverChange?.(false);
        }}
      >
        <HoverGlow active={hoveredProp === 'gnome'} radius={0.95} y={0.05} lightY={0.95} lightDistance={3.2} offset={[-0.25, 0.1]} />
        {/* Slatted wooden compost bin */}
        <mesh position={[-0.75, 0.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.95, 0.88, 0.9]} />
          <meshToonMaterial color="#9c6e44" gradientMap={grad} />
          <Outlines thickness={0.015} color={INK_OUTLINE} />
        </mesh>
        {/* Cute little garden gnome */}
        <group position={[0.15, 0, 0.18]}>
          {/* Sage tunic body */}
          <mesh position={[0, 0.24, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.19, 0.44, 10]} />
            <meshToonMaterial color="#4f7c52" gradientMap={grad} />
            <Outlines
              thickness={hoveredProp === 'gnome' ? 0.025 : 0.012}
              color={hoveredProp === 'gnome' ? '#ffe29a' : INK_OUTLINE}
            />
          </mesh>
          {/* Face & fluffy white beard */}
          <mesh position={[0, 0.5, 0]}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshToonMaterial color="#f2cca8" gradientMap={grad} />
          </mesh>
          <mesh position={[0, 0.42, 0.08]}>
            <coneGeometry args={[0.1, 0.22, 8]} />
            <meshToonMaterial color="#f7f4ec" gradientMap={grad} />
          </mesh>
          {/* Pointy red gnome hat */}
          <mesh position={[0, 0.72, -0.02]} rotation={[-0.15, 0, 0]} castShadow>
            <coneGeometry args={[0.14, 0.36, 10]} />
            <meshToonMaterial color="#cf483b" gradientMap={grad} />
            <Outlines thickness={0.012} color={INK_OUTLINE} />
          </mesh>
        </group>
      </group>

      {/* === Lake, river and distant hills === */}
      <Landscape evening={evening} />

      {/* === Polytunnel with tomatoes, peppers and lettuce === */}
      <Polytunnel position={[-8.2, -0.28, -8.6]} />

      {/* === Mixed forest around the land + sunflower field === */}
      <Forest evening={evening} />
      <SunflowerField position={[16, -0.28, 3.6]} />

      {/* === Timber cottage (cutaway hides roof + front/right walls when inside) === */}
      <group
        onClick={(e) => {
          if (!isExterior) return;
          e.stopPropagation();
          onEnterHouse();
        }}
        onPointerOver={(e) => {
          if (!isExterior) return;
          e.stopPropagation();
          setHoveredProp('house');
          onHoverChange?.(true, 'Enter Living Room');
        }}
        onPointerOut={(e) => {
          if (!isExterior) return;
          e.stopPropagation();
          setHoveredProp(null);
          onHoverChange?.(false);
        }}
      >
        {/* Timber cottage: vertical board cladding, terracotta tile roof with a deep
            front overhang, and a covered terrace on the left. Wall tops sit at y=4.375. */}
        {(() => {
          const isHouseHovered = isExterior && hoveredProp === 'house';
          const outline = {
            thickness: isHouseHovered ? 0.032 : 0.02,
            color: isHouseHovered ? '#ffe29a' : INK_OUTLINE,
          };
          const glass = evening ? '#ffda88' : '#9ecae0';
          const frame = '#f3ead8';
          const PITCH = Math.atan(0.6); // ~31°
          const RIDGE_Y = 7.15;
          // Window set into a real opening: four frame bars, see-through glass, mullions, sill.
          const Window = ({
            position,
            size,
            rotationY = 0,
            mullions = true,
          }: {
            position: [number, number, number];
            size: [number, number];
            rotationY?: number;
            mullions?: boolean;
          }) => {
            const [w, h] = size;
            const bar = 0.09;
            const inset = 0.004; // bars overlap the opening slightly: no coplanar faces with the wall's hole edges
            return (
              <group position={position} rotation={[0, rotationY, 0]}>
                {[
                  { p: [0, h / 2 + bar / 2 - inset, 0], s: [w + bar * 2, bar, 0.3] },
                  { p: [0, -h / 2 - bar / 2 + inset, 0], s: [w + bar * 2, bar, 0.3] },
                  { p: [-w / 2 - bar / 2 + inset, 0, 0], s: [bar, h, 0.3] },
                  { p: [w / 2 + bar / 2 - inset, 0, 0], s: [bar, h, 0.3] },
                ].map((f, i) => (
                  <mesh key={i} position={f.p as [number, number, number]}>
                    <boxGeometry args={f.s as [number, number, number]} />
                    <meshToonMaterial color={frame} gradientMap={grad} />
                    <Outlines thickness={0.012} color={INK_OUTLINE} />
                  </mesh>
                ))}
                <mesh>
                  <planeGeometry args={[w, h]} />
                  <meshStandardMaterial
                    color={evening ? '#ffd99a' : '#cfe6f2'}
                    transparent
                    opacity={evening ? 0.22 : 0.16}
                    roughness={0.05}
                    metalness={0.1}
                    depthWrite={false}
                    side={THREE.DoubleSide}
                  />
                </mesh>
                {mullions && (
                  <>
                    <mesh position={[0, 0, 0.02]}>
                      <boxGeometry args={[0.05, h, 0.04]} />
                      <meshToonMaterial color={frame} gradientMap={grad} />
                    </mesh>
                    <mesh position={[0, 0, 0.02]}>
                      <boxGeometry args={[w, 0.05, 0.04]} />
                      <meshToonMaterial color={frame} gradientMap={grad} />
                    </mesh>
                  </>
                )}
                <mesh position={[0, -h / 2 - 0.12, 0.16]}>
                  <boxGeometry args={[w + 0.35, 0.07, 0.22]} />
                  <meshToonMaterial color={frame} gradientMap={grad} />
                </mesh>
              </group>
            );
          };

          return (
            <>
              {/* Cutaway shell: front wall, right wall, gables & roof cleanly hide when inside */}
              <group visible={isExterior}>
                {/* Front wall (real openings so you can peek inside) */}
                <group position={[0, 2.15, 4.3]}>
                  <mesh geometry={walls.front} castShadow receiveShadow>
                    <meshToonMaterial map={house.gable} gradientMap={grad} />
                    <Outlines {...outline} />
                  </mesh>
                  <mesh position={[0, -1.95, 0.05]}>
                    <boxGeometry args={[10.66, 0.56, 0.3]} />
                    <meshToonMaterial color="#9f988c" gradientMap={grad} />
                  </mesh>
                  {/* Door with handle */}
                  <mesh position={[-0.6, -0.92, 0.02]} castShadow>
                    <boxGeometry args={[1.32, 2.42, 0.08]} />
                    <meshToonMaterial color="#5e7457" gradientMap={grad} />
                    <Outlines thickness={0.018} color={INK_OUTLINE} />
                  </mesh>
                  <mesh position={[-0.12, -0.95, 0.09]}>
                    <sphereGeometry args={[0.06, 10, 8]} />
                    <meshToonMaterial color="#e6c26a" gradientMap={grad} />
                  </mesh>
                  <Window position={[-3.3, -0.1, 0]} size={[2.0, 1.35]} />
                  <Window position={[2.7, -0.1, 0]} size={[2.2, 1.35]} />
                  <Window position={[4.35, -0.1, 0]} size={[0.7, 1.35]} mullions={false} />
                </group>

                {/* Right wall with a big sliding glass door */}
                <group position={[5.18, 2.15, 0]} rotation={[0, Math.PI / 2, 0]}>
                  <mesh geometry={walls.right} castShadow receiveShadow>
                    <meshToonMaterial map={house.gable} gradientMap={grad} />
                    <Outlines {...outline} />
                  </mesh>
                  <mesh position={[0.225, -1.95, 0.05]}>
                    <boxGeometry args={[8.65, 0.56, 0.3]} />
                    <meshToonMaterial color="#9f988c" gradientMap={grad} />
                  </mesh>
                  {/* Sliding bay door: two glass leaves, one slid half open */}
                  <Window position={[-0.6, -0.55, 0]} size={[3.4, 2.4]} mullions={false} />
                  <mesh position={[-0.6, -0.55, 0.03]}>
                    <boxGeometry args={[0.07, 2.4, 0.05]} />
                    <meshToonMaterial color={frame} gradientMap={grad} />
                  </mesh>
                  <mesh position={[-0.6, -1.86, 0.32]} receiveShadow>
                    <boxGeometry args={[3.8, 0.12, 0.7]} />
                    <meshToonMaterial color="#876342" gradientMap={grad} />
                  </mesh>
                  <Window position={[2.85, -0.1, 0]} size={[1.4, 1.35]} />
                </group>

                {/* Gable ends (timber triangles, ridge along x) */}
                {[-5.42, 5.06].map((x) => (
                  <mesh
                    key={x}
                    geometry={gableGeom}
                    position={[x, 4.375, 0]}
                    rotation={[0, Math.PI / 2, 0]}
                    castShadow
                  >
                    <meshToonMaterial map={house.gable} gradientMap={grad} />
                    <Outlines {...outline} />
                  </mesh>
                ))}

                {/* Front roof slope: ridge (z=0) to a deep front overhang (z≈5.7) */}
                <group position={[0, RIDGE_Y - 2.85 * 0.6, 2.85]} rotation={[PITCH, 0, 0]}>
                  <mesh castShadow receiveShadow>
                    <boxGeometry args={[11.3, 0.2, 6.65]} />
                    <meshToonMaterial map={house.roofFront} gradientMap={grad} />
                    <Outlines {...outline} />
                  </mesh>
                  {/* Fascia board along the eave */}
                  <mesh position={[0, -0.06, 3.33]}>
                    <boxGeometry args={[11.34, 0.26, 0.08]} />
                    <meshToonMaterial color="#5e3b22" gradientMap={grad} />
                  </mesh>
                </group>

                {/* Back roof slope */}
                <group position={[0, RIDGE_Y - 2.45 * 0.6, -2.45]} rotation={[-PITCH, 0, 0]}>
                  <mesh castShadow receiveShadow>
                    <boxGeometry args={[11.3, 0.2, 5.71]} />
                    <meshToonMaterial map={house.roofBack} gradientMap={grad} />
                    <Outlines {...outline} />
                  </mesh>
                </group>

                {/* Ridge cap */}
                <mesh position={[0, RIDGE_Y + 0.1, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                  <cylinderGeometry args={[0.13, 0.13, 11.36, 10]} />
                  <meshToonMaterial color="#b85a32" gradientMap={grad} />
                </mesh>

                {/* Brick chimney */}
                <mesh position={[2.4, 7.2, -1.2]} castShadow>
                  <boxGeometry args={[0.8, 1.9, 0.8]} />
                  <meshToonMaterial color="#a65a43" gradientMap={grad} />
                  <Outlines thickness={0.02} color={INK_OUTLINE} />
                </mesh>
                <mesh position={[2.4, 8.2, -1.2]}>
                  <boxGeometry args={[0.96, 0.14, 0.96]} />
                  <meshToonMaterial color="#7f4434" gradientMap={grad} />
                </mesh>
              </group>

              {/* Permanent exterior structure: front doorstep, left & back walls, and covered terrace */}
              <mesh position={[-0.6, -0.14, 4.75]} receiveShadow>
                <boxGeometry args={[1.9, 0.28, 0.7]} />
                <meshToonMaterial color="#b8b0a2" gradientMap={grad} />
              </mesh>

              {/* Left wall (behind the terrace) */}
              <group position={[-5.3, 2.15, 0]}>
                <mesh position={[0, 0, -0.12]} castShadow receiveShadow>
                  <boxGeometry args={[0.24, 4.45, 8.6]} />
                  <meshToonMaterial map={house.side} gradientMap={grad} />
                  <Outlines {...outline} />
                </mesh>
                <Window position={[-0.135, -0.1, 0.6]} size={[1.9, 1.35]} rotationY={-Math.PI / 2} />
                {/* Terrace door */}
                <mesh position={[-0.13, -0.92, -2.2]}>
                  <boxGeometry args={[0.06, 2.42, 1.3]} />
                  <meshToonMaterial color={glass} gradientMap={grad} />
                  <Outlines thickness={0.018} color={INK_OUTLINE} />
                </mesh>
              </group>

              {/* Back wall */}
              <mesh position={[-0.01, 2.15, -4.46]} castShadow receiveShadow>
                <boxGeometry args={[10.58, 4.45, 0.24]} />
                <meshToonMaterial map={house.front} gradientMap={grad} />
                <Outlines {...outline} />
              </mesh>

              {/* === Covered terrace on the left === */}
              <group position={[-7.15, 0, 0.7]}>
                {/* Plank deck */}
                <mesh position={[0, -0.16, 0]} receiveShadow castShadow>
                  <boxGeometry args={[3.7, 0.24, 8.0]} />
                  <meshToonMaterial color="#b98a5c" gradientMap={grad} />
                  <Outlines thickness={0.016} color={INK_OUTLINE} />
                </mesh>
                {Array.from({ length: 9 }).map((_, i) => (
                  <mesh key={i} position={[-1.62 + i * 0.405, -0.035, 0]}>
                    <boxGeometry args={[0.025, 0.01, 7.96]} />
                    <meshToonMaterial color="#8b6440" gradientMap={grad} />
                  </mesh>
                ))}
                {/* Posts + beam */}
                {[-3.75, 0, 3.75].map((z) => (
                  <mesh key={z} position={[-1.65, 1.5, z]} castShadow>
                    <boxGeometry args={[0.2, 3.1, 0.2]} />
                    <meshToonMaterial color="#633e24" gradientMap={grad} />
                    <Outlines thickness={0.014} color={INK_OUTLINE} />
                  </mesh>
                ))}
                <mesh position={[-1.65, 3.1, 0]} castShadow>
                  <boxGeometry args={[0.24, 0.24, 8.1]} />
                  <meshToonMaterial color="#633e24" gradientMap={grad} />
                </mesh>
                {/* Lean-to tile roof, sloping down away from the house */}
                <group position={[0.1, 3.62, 0]} rotation={[0, 0, Math.atan(0.24)]}>
                  <mesh castShadow receiveShadow>
                    <boxGeometry args={[4.1, 0.16, 8.4]} />
                    <meshToonMaterial map={house.roofTerrace} gradientMap={grad} />
                    <Outlines {...outline} />
                  </mesh>
                </group>
                {/* Table, two chairs and a planter */}
                <mesh position={[0.1, 0.42, 0.6]} castShadow>
                  <cylinderGeometry args={[0.55, 0.55, 0.07, 16]} />
                  <meshToonMaterial color="#a8744a" gradientMap={grad} />
                </mesh>
                <mesh position={[0.1, 0.18, 0.6]}>
                  <cylinderGeometry args={[0.06, 0.08, 0.46, 8]} />
                  <meshToonMaterial color="#6e4a2e" gradientMap={grad} />
                </mesh>
                {[-0.4, 1.6].map((z) => (
                  <group key={z} position={[0.1, 0, z]}>
                    <mesh position={[0, 0.26, 0]} castShadow>
                      <boxGeometry args={[0.5, 0.06, 0.5]} />
                      <meshToonMaterial color="#c2894f" gradientMap={grad} />
                    </mesh>
                    <mesh position={[0, 0.55, z < 0.6 ? -0.23 : 0.23]}>
                      <boxGeometry args={[0.5, 0.55, 0.05]} />
                      <meshToonMaterial color="#c2894f" gradientMap={grad} />
                    </mesh>
                  </group>
                ))}
                <mesh position={[-1.2, 0.25, -3.1]} castShadow>
                  <cylinderGeometry args={[0.32, 0.26, 0.5, 10]} />
                  <meshToonMaterial color="#c96d49" gradientMap={grad} />
                </mesh>
                <mesh position={[-1.2, 0.72, -3.1]}>
                  <dodecahedronGeometry args={[0.42, 0]} />
                  <meshToonMaterial color="#6f9c4a" gradientMap={grad} />
                </mesh>
              </group>
            </>
          );
        })()}
      </group>
    </group>
  );
}
