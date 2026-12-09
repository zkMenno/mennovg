import { Suspense, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame, type ThreeEvent } from '@react-three/fiber';
import { Html, Outlines } from '@react-three/drei';
import { RobotMower } from './props/RobotMower';
import * as THREE from 'three';
import { GhibliWaterMaterial } from './GhibliWater';
import {
  createOakBeamTexture,
  createStorybookFloraTexture,
} from './textures';
import { duskFade, evEnergyState, timeState } from './timeOfDay';
import { getToonGradient, INK_OUTLINE } from './toon';
import { soundEffects } from './soundEffects';
import { HoverGlow } from './props/HoverGlow';
import { Gnome } from './props/Gnome';
import { StaticInstanced, type StaticInstanceTransform } from './StaticInstanced';
import { EXTERIOR_CAMERA } from '../data/stations';
import {
  createPaperBrickTexture,
  createPaperBroadleafTreeTexture,
  createPaperBushTexture,
  createPaperCladdingTexture,
  createPaperConiferTreeTexture,
  createPaperDoorTexture,
  createPaperFlagstoneTexture,
  createPaperHillBandTexture,
  createPaperHiveTexture,
  createPaperIbcTexture,
  createPaperLilyPadTexture,
  createPaperMeadowTexture,
  createPaperOrchardTreeTexture,
  createPaperReedTexture,
  createPaperRoadTextures,
  createPaperRockTexture,
  createPaperShoreTexture,
  createPaperSolarPanelTexture,
  createPaperSteppingStoneTexture,
  createPaperStoneWallTexture,
  createPaperSunflowerTextures,
  createPaperSoilTexture,
  createPaperTerracottaRoofTexture,
  createPaperVeggieRowTexture,
  createPaperWoodTexture,
  PAPER_PALETTE,
  prefersReducedMotion,
} from './paperCraft';
import type { SceneIconName } from '../components/SceneIcon';
import { nextPropLine } from '../data/propLines';

/**
 * Sleek, sculpted blue fastback EV (replaces the old boxy GLB):
 * raked nose & windshield, gently curved coupe roofline, tapered glasshouse cabin,
 * sculpted wheel arches with silver alloy wheels, LED headlights & full-width taillight bar.
 * Oriented along +Z (nose at +1.78, tail at -1.78) so the charge port at [0.85, 0.62, 1.05]
 * sits flush on the front-right fender.
 */
function SculptedEvMesh() {
  const { bodyGeom, cabinGeom, sillGeom } = useMemo(() => {
    // 1. Lower sculpted body side silhouette (X in shape -> +Z nose, Y -> height)
    const body = new THREE.Shape();
    body.moveTo(-1.68, 0.24);
    body.quadraticCurveTo(-1.76, 0.42, -1.72, 0.68); // rear bumper & hatch lower
    body.quadraticCurveTo(-1.58, 0.82, -1.25, 0.84); // rear haunch
    body.lineTo(0.86, 0.80); // sleek beltline
    body.quadraticCurveTo(1.38, 0.77, 1.66, 0.60); // gently sloped aerodynamic hood
    body.quadraticCurveTo(1.78, 0.48, 1.74, 0.28); // raked EV nose
    body.quadraticCurveTo(1.66, 0.22, 1.48, 0.22); // front chin
    body.lineTo(-1.52, 0.22);
    body.closePath();

    const bodyGeo = new THREE.ExtrudeGeometry(body, {
      depth: 1.50,
      bevelEnabled: true,
      bevelThickness: 0.09,
      bevelSize: 0.065,
      bevelSegments: 4,
      curveSegments: 16,
    });
    bodyGeo.translate(0, 0, -0.75);
    bodyGeo.rotateY(-Math.PI / 2);

    // 2. Tapered fastback glasshouse cabin (raked windshield + coupe arc + hatchback slope)
    const cabin = new THREE.Shape();
    cabin.moveTo(-1.32, 0.78);
    cabin.quadraticCurveTo(-0.88, 1.24, -0.26, 1.29); // fastback rear glass to roof peak
    cabin.quadraticCurveTo(0.18, 1.30, 0.48, 1.18); // smooth coupe roof arc
    cabin.quadraticCurveTo(0.82, 1.00, 1.02, 0.76); // raked windshield down to cowl
    cabin.closePath();

    const cabinGeo = new THREE.ExtrudeGeometry(cabin, {
      depth: 1.16,
      bevelEnabled: true,
      bevelThickness: 0.08,
      bevelSize: 0.055,
      bevelSegments: 4,
      curveSegments: 16,
    });
    cabinGeo.translate(0, 0, -0.58);
    cabinGeo.rotateY(-Math.PI / 2);

    // 3. Dark lower rocker sill / aerodynamic underbody skirt
    const sillGeo = new THREE.BoxGeometry(1.58, 0.10, 3.26);

    return { bodyGeom: bodyGeo, cabinGeom: cabinGeo, sillGeom: sillGeo };
  }, []);

  useEffect(() => {
    return () => {
      bodyGeom.dispose();
      cabinGeom.dispose();
      sillGeom.dispose();
    };
  }, [bodyGeom, cabinGeom, sillGeom]);

  const wheelPositions: [number, number, number][] = [
    [-0.78, 0.30, 1.06],
    [0.78, 0.30, 1.06],
    [-0.78, 0.30, -1.06],
    [0.78, 0.30, -1.06],
  ];

  return (
    <group position={[0, 0.04, 0]}>
      {/* Dark aerodynamic lower skirt */}
      <mesh geometry={sillGeom} position={[0, 0.21, 0]} castShadow receiveShadow>
        <meshStandardMaterial color="#1f2730" roughness={0.82} metalness={0.12} />
      </mesh>

      {/* Main sculpted blue EV body */}
      <mesh geometry={bodyGeom} castShadow receiveShadow>
        <meshStandardMaterial color="#2f6ea8" roughness={0.34} metalness={0.22} />
        <Outlines thickness={0.012} color={INK_OUTLINE} />
      </mesh>

      {/* Tapered fastback dark panoramic glasshouse */}
      <mesh geometry={cabinGeom} castShadow receiveShadow>
        <meshStandardMaterial color="#263849" roughness={0.18} metalness={0.35} />
        <Outlines thickness={0.01} color={INK_OUTLINE} />
      </mesh>

      {/* Sculpted blue side mirrors */}
      {([-0.82, 0.82] as const).map((x) => (
        <mesh key={x} position={[x, 0.87, 0.62]} castShadow>
          <boxGeometry args={[0.14, 0.08, 0.16]} />
          <meshStandardMaterial color="#275e91" roughness={0.36} metalness={0.2} />
        </mesh>
      ))}

      {/* Slim modern LED headlights (+Z front) */}
      {([-0.50, 0.50] as const).map((x) => (
        <mesh key={`hl-${x}`} position={[x, 0.55, 1.77]} rotation={[0.18, 0, 0]}>
          <boxGeometry args={[0.38, 0.075, 0.04]} />
          <meshStandardMaterial color="#f2f9ff" emissive="#d8f0ff" emissiveIntensity={1.3} roughness={0.2} />
        </mesh>
      ))}
      {/* Subtle front lower intake grille */}
      <mesh position={[0, 0.34, 1.77]}>
        <boxGeometry args={[0.96, 0.12, 0.03]} />
        <meshStandardMaterial color="#1c242d" roughness={0.85} />
      </mesh>

      {/* Full-width red LED taillight bar (-Z rear) */}
      <mesh position={[0, 0.64, -1.77]}>
        <boxGeometry args={[1.28, 0.07, 0.04]} />
        <meshStandardMaterial color="#e04b3e" emissive="#d93b2e" emissiveIntensity={1.1} roughness={0.25} />
      </mesh>

      {/* 4 sculpted wheels with dark tires & bright silver alloy rims */}
      {wheelPositions.map(([wx, wy, wz], idx) => (
        <group key={idx} position={[wx, wy, wz]} rotation={[0, 0, Math.PI / 2]}>
          {/* Tire */}
          <mesh castShadow receiveShadow>
            <cylinderGeometry args={[0.30, 0.30, 0.22, 20]} />
            <meshStandardMaterial color="#1f2328" roughness={0.88} />
          </mesh>
          {/* Outer silver alloy rim */}
          <mesh position={[0, wx > 0 ? -0.105 : 0.105, 0]}>
            <cylinderGeometry args={[0.20, 0.20, 0.03, 16]} />
            <meshStandardMaterial color="#d2dbe2" roughness={0.32} metalness={0.55} />
          </mesh>
          {/* Center hubcap */}
          <mesh position={[0, wx > 0 ? -0.12 : 0.12, 0]}>
            <cylinderGeometry args={[0.07, 0.07, 0.02, 12]} />
            <meshStandardMaterial color="#2f6ea8" roughness={0.35} metalness={0.3} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

interface SolarpunkPropertyProps {
  isExterior: boolean;
  /** Mount the outdoor grounds that are heavy or out of the load view (carport, dome, pond, forest,
   * lake...). False only before the first Studio frame (T-036: inside first). */
  showGrounds?: boolean;
  evening: boolean;
  duskActive: boolean;
  onEnterHouse: () => void;
  onExitHouse: () => void;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string, icon?: SceneIconName) => void;
}

/** Clone a shared tiling texture with its own repeat (one clone per surface size). */
function tiled(base: THREE.Texture, rx: number, ry: number): THREE.Texture {
  const t = base.clone();
  t.repeat.set(rx, ry);
  t.needsUpdate = true;
  return t;
}

const ALL_FRUIT_TREES: { p: [number, number, number]; s: number; variant: 0 | 1 | 2 }[] = [
  // Framing the cottage & homestead (brand fruit accents: 0 = terracotta apple, 1 = sun pear, 2 = warm apricot)
  { p: [-11.2, -0.28, 4.6], s: 1.15, variant: 0 },
  { p: [-11.6, -0.28, -1.8], s: 1.3, variant: 1 },
  { p: [-3.2, -0.28, -7.8], s: 1.45, variant: 0 },
  { p: [3.8, -0.28, -8.2], s: 1.35, variant: 1 },
  { p: [8.6, -0.28, -4.8], s: 1.2, variant: 0 },
  { p: [-14.2, -0.28, -6.4], s: 1.25, variant: 0 },
  // Orchard rows spreading across the open land
  { p: [-15.6, -0.28, 3.4], s: 1.2, variant: 1 },
  { p: [-16.4, -0.28, -4.6], s: 1.35, variant: 0 },
  { p: [-15.2, -0.28, 9.4], s: 1.1, variant: 2 },
  { p: [-20.2, -0.28, 0.6], s: 1.25, variant: 0 },
  { p: [-19.6, -0.28, -9.8], s: 1.3, variant: 1 },
  { p: [-9.6, -0.28, -13.6], s: 1.2, variant: 0 },
  { p: [-0.4, -0.28, -12.6], s: 1.3, variant: 1 },
  { p: [7.4, -0.28, -12.2], s: 1.15, variant: 0 },
  { p: [16.2, -0.28, -11.2], s: 1.3, variant: 2 },
  { p: [14.2, -0.28, -2.4], s: 1.2, variant: 0 },
  { p: [23.6, -0.28, 2.2], s: 1.25, variant: 1 },
  { p: [19.4, -0.28, -6.8], s: 1.35, variant: 0 },
  { p: [9.6, -0.28, 10.6], s: 1.05, variant: 0 },
  { p: [-11.6, -0.28, 10.2], s: 1.1, variant: 1 },
];

/**
 * All 20 orchard fruit trees as single-layer illustrated cut-paper standees
 * (3 instanced draw calls total, varied natural angles from the camera, no overlapping trees).
 */
function InstancedOrchard({ evening }: { evening: boolean }) {
  const textures = useMemo(
    () => [
      createPaperOrchardTreeTexture(PAPER_PALETTE.terracotta, 11),
      createPaperOrchardTreeTexture(PAPER_PALETTE.sunLight, 23),
      createPaperOrchardTreeTexture('#D98245', 37),
    ],
    [],
  );

  const refs = [
    useRef<THREE.InstancedMesh>(null),
    useRef<THREE.InstancedMesh>(null),
    useRef<THREE.InstancedMesh>(null),
  ] as const;

  const variantBuckets = useMemo(() => {
    const b: [typeof ALL_FRUIT_TREES, typeof ALL_FRUIT_TREES, typeof ALL_FRUIT_TREES] = [[], [], []];
    ALL_FRUIT_TREES.forEach((t) => b[t.variant].push(t));
    return b;
  }, []);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    const baseYaw = Math.PI * 0.25; // faces default front-right isometric camera

    variantBuckets.forEach((bucket, vIdx) => {
      const mesh = refs[vIdx].current;
      if (!mesh) return;
      bucket.forEach((t, bi) => {
        const origIdx = ALL_FRUIT_TREES.indexOf(t);
        const [x, y, z] = t.p;
        const s = t.s;
        // Varied natural angle from the camera (±36° around camera-facing yaw)
        const yaw = baseYaw + (rand(origIdx + 5) - 0.5) * 1.25;
        const w = 2.85 * s;
        const h = w * (512 / 384); // exact 384x512 sprite aspect
        dummy.position.set(x, y + h * 0.47, z);
        dummy.rotation.set(0, yaw, 0);
        dummy.scale.set(w, h, 1);
        dummy.updateMatrix();
        mesh.setMatrixAt(bi, dummy.matrix);
      });
      mesh.instanceMatrix.needsUpdate = true;
      mesh.computeBoundingSphere();
    });
  }, [variantBuckets]);

  const tint = evening ? '#7e909e' : '#ffffff';

  return (
    <group>
      {refs.map((ref, vIdx) => (
        <instancedMesh
          key={vIdx}
          ref={ref}
          args={[undefined, undefined, Math.max(1, variantBuckets[vIdx].length)]}
          castShadow
          receiveShadow
        >
          <planeGeometry args={[1, 1]} />
          <meshStandardMaterial
            map={textures[vIdx]}
            color={tint}
            alphaTest={0.45}
            roughness={0.9}
            side={THREE.DoubleSide}
          />
        </instancedMesh>
      ))}
    </group>
  );
}

/**
 * Paper Mario × Studio Ghibli illustrated botanical cutout standees (ferns, poppies,
 * chamomile & grass blades with crisp cream cardstock borders) scattered around the
 * cottage, pond, walkway, and orchard (1 instanced draw call total!).
 */
function MeadowGrassTufts({ evening }: { evening: boolean }) {
  const floraTex = useMemo(() => createStorybookFloraTexture(), []);
  const floraRef = useRef<THREE.InstancedMesh>(null);
  const reducedMotion = useMemo(() => prefersReducedMotion(), []);

  const tufts = useMemo(() => {
    const out: { x: number; z: number; s: number; rot: number }[] = [];
    for (let i = 0; i < 220 && out.length < 130; i++) {
      const angle = rand(i + 801) * Math.PI * 2;
      const radius = 5.6 + rand(i + 901) * 16.5;
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      // Keep clear of house interior, terrace, road, walkway, pond, and carport
      if (x > -9.9 && x < 6.3 && z > -5.3 && z < 5.2) continue;
      if (Math.abs(x + 0.6) < 1.3 && z > 4.2 && z < 13.5) continue;
      if (Math.abs(z - roadZ(x)) < 2.6) continue;
      if (Math.hypot(x - POND_POS[0], z - POND_POS[1]) < 2.6) continue;
      if (Math.hypot(x - DOME_POS[0], z - DOME_POS[1]) < 2.8) continue;
      if (Math.hypot(x - SAUNA_POS[0], z - SAUNA_POS[1]) < 2.2) continue;
      if (x > IBC_ROW[0][0] - 1.0 && x < IBC_ROW[IBC_ROW.length - 1][0] + 1.0 && Math.abs(z - IBC_ROW[0][1]) < 1.0) continue;
      if (Math.hypot(x - DOGHOUSE_POS[0], z - DOGHOUSE_POS[1]) < 1.3) continue;
      if (
        x > CARPORT_POS[0] - 2.3 &&
        x < CARPORT_POS[0] + 2.6 &&
        z > CARPORT_POS[1] - 2.8 &&
        z < CARPORT_POS[1] + 2.8
      ) {
        continue;
      }
      out.push({
        x,
        z,
        s: 0.65 + rand(i + 1101) * 0.55,
        // Face generally toward the front-right isometric camera with natural organic variation
        rot: 0.55 + (rand(i + 1201) - 0.5) * 1.1,
      });
    }
    return out;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  useLayoutEffect(() => {
    const mesh = floraRef.current;
    if (!mesh) return;
    tufts.forEach((t, i) => {
      const h = 0.72 * t.s;
      dummy.position.set(t.x, -0.29 + h * 0.48, t.z);
      dummy.rotation.set(0, t.rot, 0);
      dummy.scale.set(h, h, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [tufts, dummy]);

  const groupRef = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (reducedMotion || !groupRef.current) return;
    groupRef.current.rotation.z = Math.sin(clock.getElapsedTime() * 1.4) * 0.004;
  });

  return (
    <group ref={groupRef}>
      <instancedMesh ref={floraRef} args={[undefined, undefined, tufts.length]}>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial
          map={floraTex}
          color={evening ? '#8ba098' : '#ffffff'}
          alphaTest={0.45}
          roughness={0.9}
          side={THREE.DoubleSide}
        />
      </instancedMesh>
    </group>
  );
}

/** Gentle S-curve across the front of the plot (x → z). */
/** Front yard, right of the entrance as seen from the road; the pond (POND_POS) sits behind it to the right. */
/** Garden pond, kept well clear of the house corner (5.6, 4.7). */
const POND_POS: [number, number] = [8.6, 7.4];
const DOME_POS: [number, number] = [4.4, 10.4];
/** Barrel sauna on the right-hand side of the studio (brought closer, still clear of eaves, bench & IBC tank). */
const SAUNA_POS: [number, number] = [8.7, -0.5];
/** Solar EV carport directly in front of the covered terrace, aligned straight with the road. */
const CARPORT_POS: [number, number] = [-8.15, 7.85];
/** Three 1 m3 rainwater IBC totes in a row along the back Studio wall (where the doghouse used to be). */
const IBC_ROW: [number, number][] = [
  [1.45, -5.42],
  [2.6, -5.42],
  [3.75, -5.42],
];
/** Doghouse on the right-hand side of the Studio, under the eave. */
const DOGHOUSE_POS: [number, number] = [6.95, -2.45];
/**
 * Yaw that turns the doorway (local +z) toward the default exterior camera (EXTERIOR_CAMERA, the
 * F / front-door view) so you look straight into the opening (T-034 #75). Footprint and position unchanged.
 */
const DOGHOUSE_YAW = Math.atan2(EXTERIOR_CAMERA.position[0] - DOGHOUSE_POS[0], EXTERIOR_CAMERA.position[2] - DOGHOUSE_POS[1]);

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
  const uvs: number[] = [];
  const indices: number[] = [];
  const pts = xs.map((x) => new THREE.Vector2(x, roadZ(x)));
  pts.forEach((pt, i) => {
    const t = i / (pts.length - 1);
    const prev = pts[Math.max(0, i - 1)];
    const next = pts[Math.min(pts.length - 1, i + 1)];
    const dir = new THREE.Vector2().subVectors(next, prev).normalize();
    const n = new THREE.Vector2(-dir.y, dir.x);
    const c = pt.clone().addScaledVector(n, offset);
    positions.push(c.x + n.x * (width / 2), y, c.y + n.y * (width / 2));
    positions.push(c.x - n.x * (width / 2), y, c.y - n.y * (width / 2));
    uvs.push(0, t, 1, t);
    if (i < pts.length - 1 && (!dash || Math.floor(i / 2) % 2 === 0)) {
      const a = i * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

function CountryRoad({ evening }: { evening: boolean }) {
  const roadTex = useMemo(() => createPaperRoadTextures(evening), [evening]);
  const geoms = useMemo(
    () => ({
      verge: ribbonGeometry(4.1, 0, -0.284),
      asphalt: ribbonGeometry(3.2, 0, -0.276),
      edgeL: ribbonGeometry(0.08, 1.38, -0.268),
      edgeR: ribbonGeometry(0.08, -1.38, -0.268),
      centre: ribbonGeometry(0.1, 0, -0.268, true),
    }),
    [],
  );
  const paint = evening ? '#C6C0B4' : PAPER_PALETTE.linen;
  return (
    <group>
      <mesh geometry={geoms.verge} receiveShadow>
        <meshStandardMaterial map={roadTex.verge} roughness={0.96} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={geoms.asphalt} receiveShadow>
        <meshStandardMaterial
          map={roadTex.asphalt}
          roughness={0.94}
          side={THREE.DoubleSide}
          polygonOffset
          polygonOffsetFactor={-1}
          polygonOffsetUnits={-1}
        />
      </mesh>
      <mesh geometry={geoms.edgeL}>
        <meshBasicMaterial color={paint} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      <mesh geometry={geoms.edgeR}>
        <meshBasicMaterial color={paint} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      <mesh geometry={geoms.centre}>
        <meshBasicMaterial color={evening ? '#B89B54' : PAPER_PALETTE.sunLight} side={THREE.DoubleSide} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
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
 * Ring of mixed single-layer cut-paper conifers and broadleaf trees around the land.
 * Each tree is 1 crisp illustrated plane (2 draw calls total), angled naturally relative to
 * the camera, with strict minimum-distance spacing so zero trees ever overlap.
 * Kept strictly within radius <= 52m so zero trees ever clip the receding paper hill bands (r >= 58m).
 */
function Forest({ evening }: { evening: boolean }) {
  const coniferTex = useMemo(() => createPaperConiferTreeTexture(evening), [evening]);
  const broadleafTex = useMemo(() => createPaperBroadleafTreeTexture(evening), [evening]);

  const { conifers, broadleaf } = useMemo(() => {
    const conifers: { x: number; z: number; s: number; sy: number; yaw: number }[] = [];
    const broadleaf: { x: number; z: number; s: number; sy: number; yaw: number }[] = [];
    // Seed occupied footprints with all 20 orchard trees so no forest tree overlaps an orchard tree
    const placed: { x: number; z: number; r: number }[] = ALL_FRUIT_TREES.map((t) => ({
      x: t.p[0],
      z: t.p[2],
      r: 1.75 * t.s,
    }));

    const baseYaw = Math.PI * 0.25;
    for (let i = 0; i < 210; i++) {
      const angle = rand(i) * Math.PI * 2;
      const radius = 25 + rand(i + 500) * 27; // 25..52m, cleanly inside the r=58m hill band
      const x = Math.cos(angle) * radius;
      const z = Math.sin(angle) * radius;
      if (Math.abs(z - roadZ(x)) < 4.5) continue;
      if (inLake(x, z, 3.6) || nearRiver(x, z, 3.8)) continue;

      const isConifer = rand(i + 1234) < 0.55;
      const s = 0.88 + rand(i + 900) * 0.72;
      const sy = s * (0.92 + rand(i + 33) * 0.32);
      const r = (isConifer ? 1.85 : 2.05) * s;

      // Enforce zero overlap with every previously placed tree
      let overlaps = false;
      for (let j = 0; j < placed.length; j++) {
        const o = placed[j];
        const minDist = r + o.r;
        const dx = x - o.x;
        const dz = z - o.z;
        if (dx * dx + dz * dz < minDist * minDist) {
          overlaps = true;
          break;
        }
      }
      if (overlaps) continue;

      placed.push({ x, z, r });
      // Varied natural angles relative to the camera (±40°)
      const yaw = baseYaw + (rand(i + 70) - 0.5) * 1.4;
      (isConifer ? conifers : broadleaf).push({ x, z, s, sy, yaw });
    }
    return { conifers, broadleaf };
  }, []);

  return (
    <group>
      <InstancedPaperLayer trees={conifers} texture={coniferTex} w={3.4} h={5.1} />
      <InstancedPaperLayer trees={broadleaf} texture={broadleafTex} w={3.7} h={4.93} />
    </group>
  );
}

/** One instanced single-layer cut-paper tree standee mesh (1 draw call per tree type). */
function InstancedPaperLayer({
  trees,
  texture,
  w,
  h,
}: {
  trees: { x: number; z: number; s: number; sy: number; yaw: number }[];
  texture: THREE.CanvasTexture;
  w: number;
  h: number;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);
  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    trees.forEach((t, i) => {
      const tw = w * t.s;
      const th = h * t.sy;
      dummy.position.set(t.x, -0.28 + th * 0.47, t.z);
      dummy.rotation.set(0, t.yaw, 0);
      dummy.scale.set(tw, th, 1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [trees, w, h]);

  return (
    <instancedMesh ref={ref} args={[undefined, undefined, Math.max(1, trees.length)]}>
      <planeGeometry args={[1, 1]} />
      <meshStandardMaterial map={texture} alphaTest={0.45} roughness={0.94} side={THREE.DoubleSide} />
    </instancedMesh>
  );
}

const _sfDummy = new THREE.Object3D();

/** Rows of cut-paper sunflowers that smoothly turn around Y to face the camera as you orbit (2 instanced draw calls). */
function SunflowerField({ position, evening }: { position: [number, number, number]; evening: boolean }) {
  const grad = useMemo(() => getToonGradient(), []);
  const sfTex = useMemo(() => createPaperSunflowerTextures(), []);
  const soilTex = useMemo(() => createPaperSoilTexture(), []);
  const backRef = useRef<THREE.InstancedMesh>(null);
  const frontRef = useRef<THREE.InstancedMesh>(null);
  const lastCamYaw = useRef(Number.NaN);

  const plants = useMemo(() => {
    const out: { x: number; z: number; h: number; jitter: number }[] = [];
    let i = 0;
    for (let row = 0; row < 9; row++) {
      for (let col = 0; col < 12; col++) {
        i++;
        const x = (row - 4) * 0.95 + (rand(i) - 0.5) * 0.25;
        const z = (col - 5.5) * 0.85 + (rand(i + 50) - 0.5) * 0.25;
        const h = 0.85 + rand(i + 99) * 0.35;
        const jitter = (rand(i + 7) - 0.5) * 0.24;
        out.push({ x, z, h, jitter });
      }
    }
    return out;
  }, []);

  const updateInstances = (camYaw: number) => {
    const back = backRef.current;
    const front = frontRef.current;
    if (!back || !front) return;
    for (let i = 0; i < plants.length; i++) {
      const p = plants[i];
      const yaw = camYaw + p.jitter;
      const sinY = Math.sin(yaw);
      const cosY = Math.cos(yaw);
      const ph = 2.05 * p.h;
      const pw = 1.32 * p.h;

      _sfDummy.position.set(p.x, ph * 0.48, p.z);
      _sfDummy.rotation.set(0, yaw, 0);
      _sfDummy.scale.set(pw, ph, 1);
      _sfDummy.updateMatrix();
      back.setMatrixAt(i, _sfDummy.matrix);

      _sfDummy.position.set(p.x + sinY * 0.08 * p.h, ph * 0.48, p.z + cosY * 0.08 * p.h);
      _sfDummy.rotation.set(0, yaw, 0);
      _sfDummy.scale.set(pw, ph, 1);
      _sfDummy.updateMatrix();
      front.setMatrixAt(i, _sfDummy.matrix);
    }
    back.instanceMatrix.needsUpdate = true;
    front.instanceMatrix.needsUpdate = true;
  };

  useLayoutEffect(() => {
    updateInstances(Math.PI * 0.25);
    backRef.current?.computeBoundingSphere();
    frontRef.current?.computeBoundingSphere();
    lastCamYaw.current = Number.NaN;
  }, [plants]);

  useFrame(({ camera }) => {
    const camYaw = Math.atan2(camera.position.x - position[0], camera.position.z - position[2]);
    if (!Number.isNaN(lastCamYaw.current) && Math.abs(camYaw - lastCamYaw.current) < 0.004) return;
    lastCamYaw.current = camYaw;
    updateInstances(camYaw);
  });

  const tint = evening ? '#8496a4' : '#ffffff';

  return (
    <group position={position}>
      <mesh position={[0, 0.02, 0]} receiveShadow>
        <boxGeometry args={[9.6, 0.06, 10.8]} />
        <meshToonMaterial map={soilTex} color={evening ? '#8a7f74' : '#ffffff'} gradientMap={grad} />
      </mesh>
      <instancedMesh ref={backRef} args={[undefined, undefined, plants.length]} receiveShadow>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial map={sfTex.back} color={tint} alphaTest={0.45} roughness={0.92} side={THREE.DoubleSide} />
      </instancedMesh>
      <instancedMesh ref={frontRef} args={[undefined, undefined, plants.length]} receiveShadow>
        <planeGeometry args={[1, 1]} />
        <meshStandardMaterial map={sfTex.front} color={tint} alphaTest={0.45} roughness={0.9} side={THREE.DoubleSide} />
      </instancedMesh>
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

/** Flat ribbon along a list of points with UVs for the painterly water shader. */
function pathRibbon(points: THREE.Vector3[], width: (t: number) => number, y: number): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  points.forEach((pt, i) => {
    const t = i / (points.length - 1);
    const prev = points[Math.max(0, i - 1)];
    const next = points[Math.min(points.length - 1, i + 1)];
    const dir = new THREE.Vector3().subVectors(next, prev).setY(0).normalize();
    const n = new THREE.Vector3(-dir.z, 0, dir.x);
    const w = width(t) / 2;
    positions.push(pt.x + n.x * w, y, pt.z + n.z * w, pt.x - n.x * w, y, pt.z - n.z * w);
    uvs.push(0, t * 8, 1, t * 8);
    if (i < points.length - 1) {
      const a = i * 2;
      indices.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  g.setIndex(indices);
  g.computeVertexNormals();
  return g;
}

const PAPER_HILL_BANDS: { idx: 0 | 1 | 2 | 3; radius: number; height: number; thetaStart: number; thetaLen: number }[] = [
  { idx: 0, radius: 54, height: 8.8, thetaStart: Math.PI * 0.7, thetaLen: Math.PI * 1.18 },
  { idx: 1, radius: 64, height: 12.2, thetaStart: Math.PI * 0.62, thetaLen: Math.PI * 1.3 },
  { idx: 2, radius: 76, height: 16.5, thetaStart: Math.PI * 0.56, thetaLen: Math.PI * 1.42 },
  { idx: 3, radius: 90, height: 21.5, thetaStart: Math.PI * 0.5, thetaLen: Math.PI * 1.54 },
];

/** Lake, river (with Studio Ghibli painterly water shader) and 4 receding cut-paper hill bands. */
function Landscape({ evening }: { evening: boolean }) {
  const oakTex = useMemo(() => createOakBeamTexture(), []);
  const shoreTex = useMemo(() => createPaperShoreTexture(evening), [evening]);
  const river = useMemo(() => pathRibbon(RIVER_SAMPLES, (t) => 1.6 + t * 2.2, -0.272), []);
  const riverBank = useMemo(() => pathRibbon(RIVER_SAMPLES, (t) => 2.8 + t * 2.6, -0.276), []);

  const bandTextures = useMemo(
    () => PAPER_HILL_BANDS.map((b) => createPaperHillBandTexture(b.idx, evening)),
    [evening],
  );

  return (
    <group>
      {/* Lake with layered cream paper edge, sandy craft-paper shore & brand lake water */}
      <mesh position={[LAKE.x, -0.282, LAKE.z]} rotation={[-Math.PI / 2, 0, 0]} scale={[LAKE.rx + 1.65, LAKE.rz + 1.65, 1]}>
        <circleGeometry args={[1, 44]} />
        <meshStandardMaterial color={evening ? '#626D76' : PAPER_PALETTE.linen} roughness={0.96} />
      </mesh>
      <mesh position={[LAKE.x, -0.278, LAKE.z]} rotation={[-Math.PI / 2, 0, 0]} scale={[LAKE.rx + 1.35, LAKE.rz + 1.35, 1]}>
        <circleGeometry args={[1, 44]} />
        <meshStandardMaterial map={shoreTex} roughness={0.95} />
      </mesh>
      <mesh position={[LAKE.x, -0.27, LAKE.z]} rotation={[-Math.PI / 2, 0, 0]} scale={[LAKE.rx, LAKE.rz, 1]}>
        <circleGeometry args={[1, 44]} />
        <GhibliWaterMaterial circular />
      </mesh>
      {/* Walnut craft-paper jetty */}
      <mesh position={[LAKE.x + 3, -0.12, LAKE.z + LAKE.rz - 0.6]} castShadow>
        <boxGeometry args={[1.1, 0.1, 3.2]} />
        <meshStandardMaterial map={oakTex} color={PAPER_PALETTE.walnut} roughness={0.9} />
        <Outlines thickness={0.015} color={INK_OUTLINE} />
      </mesh>
      {/* River */}
      <mesh geometry={riverBank}>
        <meshStandardMaterial map={shoreTex} roughness={0.95} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={river}>
        <GhibliWaterMaterial circular={false} />
      </mesh>
      {/* 4 receding torn-edge cut-paper hill bands (strictly beyond r=52m forest: zero tree clipping) */}
      {PAPER_HILL_BANDS.map((band, i) => (
        <mesh key={band.idx} position={[0, -0.35 + band.height * 0.5, 0]}>
          <cylinderGeometry
            args={[band.radius, band.radius, band.height, 44, 1, true, band.thetaStart, band.thetaLen]}
          />
          <meshStandardMaterial
            map={bandTextures[i]}
            alphaTest={0.42}
            roughness={0.96}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
    </group>
  );
}

/** Tracing-paper polytunnel with instanced hoops and layered cut-paper tomato & greens rows. */
function Polytunnel({ position, evening }: { position: [number, number, number]; evening: boolean }) {
  const tomatoRowTex = useMemo(() => createPaperVeggieRowTexture('tomatoes'), []);
  const greensRowTex = useMemo(() => createPaperVeggieRowTexture('greens'), []);
  const woodTex = useMemo(() => createPaperWoodTexture('walnut'), []);
  const length = 6.4;
  const radius = 1.75;

  const hoopsRef = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const dummy = new THREE.Object3D();
    if (hoopsRef.current) {
      for (let i = 0; i < 6; i++) {
        dummy.position.set(-length / 2 + (i * length) / 5, 0, 0);
        dummy.rotation.set(0, Math.PI / 2, 0);
        dummy.scale.setScalar(1);
        dummy.updateMatrix();
        hoopsRef.current.setMatrixAt(i, dummy.matrix);
      }
      hoopsRef.current.instanceMatrix.needsUpdate = true;
    }
  }, [length]);

  const cropTint = evening ? '#8496A4' : '#ffffff';

  return (
    <group position={position}>
      {/* Translucent tracing-paper / vellum cover */}
      <mesh position={[0, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[radius, radius, length, 22, 1, true, 0, Math.PI]} />
        <meshStandardMaterial
          color={PAPER_PALETTE.linenBright}
          transparent
          opacity={0.34}
          roughness={0.72}
          side={THREE.DoubleSide}
          depthWrite={false}
        />
      </mesh>
      <instancedMesh ref={hoopsRef} args={[undefined, undefined, 6]}>
        <torusGeometry args={[radius, 0.032, 6, 20, Math.PI]} />
        <meshStandardMaterial color={PAPER_PALETTE.linen} roughness={0.9} />
      </instancedMesh>
      {[-0.7, 0.7].map((z) => (
        <mesh key={z} position={[0, 0.1, z]} receiveShadow>
          <boxGeometry args={[length - 0.4, 0.2, 0.8]} />
          <meshStandardMaterial map={woodTex} color="#8a6345" roughness={0.92} />
        </mesh>
      ))}
      {/* Layered cut-paper tomato vines along the back bed */}
      {[-1.8, 0, 1.8].map((x, i) => (
        <mesh key={`tom-${i}`} position={[x, 0.76, -0.7]} castShadow>
          <planeGeometry args={[1.95, 1.25]} />
          <meshStandardMaterial
            map={tomatoRowTex}
            color={cropTint}
            alphaTest={0.45}
            roughness={0.92}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
      {/* Layered cut-paper lettuce & greens strips along the front bed */}
      {[-1.8, 0, 1.8].map((x, i) => (
        <mesh key={`grn-${i}`} position={[x, 0.56, 0.7]} castShadow>
          <planeGeometry args={[1.9, 0.88]} />
          <meshStandardMaterial
            map={greensRowTex}
            color={cropTint}
            alphaTest={0.45}
            roughness={0.92}
            side={THREE.DoubleSide}
          />
        </mesh>
      ))}
      <mesh position={[length / 2, 0.9, 0]}>
        <boxGeometry args={[0.06, 1.8, 0.9]} />
        <meshStandardMaterial map={woodTex} roughness={0.9} transparent opacity={0.92} />
        <Outlines thickness={0.014} color={INK_OUTLINE} />
      </mesh>
    </group>
  );
}

function RaisedBed({
  position,
  rotation = [0, 0, 0],
  size = [2.6, 0.42, 1.65],
  evening = false,
  crop = 'greens',
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  size?: [number, number, number];
  evening?: boolean;
  crop?: 'greens' | 'tomatoes' | 'herbs';
}) {
  const woodTex = useMemo(() => createPaperWoodTexture('walnut'), []);
  const backRowTex = useMemo(() => createPaperVeggieRowTexture(crop), [crop]);
  const frontRowTex = useMemo(
    () => createPaperVeggieRowTexture(crop === 'greens' ? 'herbs' : 'greens'),
    [crop],
  );
  const tint = evening ? '#8496A4' : '#ffffff';

  return (
    <group position={position} rotation={rotation}>
      {/* Cream linen cut-paper ground mat under the timber bed */}
      <mesh position={[0, 0.008, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[size[0] + 0.16, size[2] + 0.16]} />
        <meshStandardMaterial color={evening ? '#626D76' : PAPER_PALETTE.linen} roughness={0.96} />
      </mesh>
      <mesh position={[0, size[1] / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshStandardMaterial map={woodTex} color="#c49464" roughness={0.9} />
        <Outlines thickness={0.016} color={INK_OUTLINE} />
      </mesh>
      <mesh position={[0, size[1] - 0.02, 0]} receiveShadow>
        <boxGeometry args={[size[0] - 0.18, 0.08, size[2] - 0.18]} />
        <meshStandardMaterial color={PAPER_PALETTE.walnutDeep} roughness={0.96} />
      </mesh>
      {/* 3 offset parallel cut-paper vegetable rows casting shadows onto each other */}
      <mesh position={[0, size[1] + 0.34, -size[2] * 0.24]} castShadow receiveShadow>
        <planeGeometry args={[size[0] - 0.24, 0.92]} />
        <meshStandardMaterial map={backRowTex} color={tint} alphaTest={0.45} roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.04, size[1] + 0.3, 0.02]} rotation={[0, 0.06, 0]} castShadow receiveShadow>
        <planeGeometry args={[size[0] - 0.3, 0.86]} />
        <meshStandardMaterial map={frontRowTex} color={tint} alphaTest={0.45} roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[-0.04, size[1] + 0.26, size[2] * 0.26]} rotation={[0, -0.05, 0]} castShadow receiveShadow>
        <planeGeometry args={[size[0] - 0.34, 0.78]} />
        <meshStandardMaterial map={backRowTex} color={tint} alphaTest={0.45} roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}

/**
 * Paper-craft barrel sauna: a horizontal cedar barrel on two cradles, steel hoops, a door with a
 * small window on the end that faces the garden (window glows warm in the evening) and a stovepipe.
 * Stands straight on the grass: no ground pad (a pad near grass height z-fights with the meadow).
 * Axis runs front-to-back (local z), door end at +z. Stacked layers keep ≥ 4 mm apart.
 */
function BarrelSauna({ wood, trim, evening }: { wood: THREE.Texture; trim: THREE.Texture; evening: boolean }) {
  const R = 0.95;
  const L = 2.5;
  const cy = R + 0.18;
  return (
    <group>
      {/* Cradles */}
      {[-L * 0.32, L * 0.32].map((z) => (
        <mesh key={z} position={[0, 0.2, z]} castShadow receiveShadow>
          <boxGeometry args={[R * 1.7, 0.36, 0.22]} />
          <meshStandardMaterial map={trim} roughness={0.92} />
          <Outlines thickness={0.012} color={INK_OUTLINE} />
        </mesh>
      ))}
      {/* Barrel body */}
      <mesh position={[0, cy, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[R, R, L, 18, 1, true]} />
        <meshStandardMaterial map={wood} roughness={0.9} side={THREE.DoubleSide} />
        <Outlines thickness={0.016} color={INK_OUTLINE} />
      </mesh>
      {/* Steel hoops */}
      {[-L * 0.38, L * 0.38].map((z) => (
        <mesh key={`hoop-${z}`} position={[0, cy, z]}>
          <torusGeometry args={[R + 0.012, 0.03, 6, 24]} />
          <meshStandardMaterial color={PAPER_PALETTE.ink} roughness={0.6} metalness={0.2} />
        </mesh>
      ))}
      {/* End walls (recessed slightly into the barrel) */}
      {[-1, 1].map((side) => (
        <mesh key={`end-${side}`} position={[0, cy, side * (L / 2 - 0.06)]} rotation={[0, side > 0 ? 0 : Math.PI, 0]} receiveShadow>
          <circleGeometry args={[R - 0.01, 18]} />
          <meshStandardMaterial map={trim} roughness={0.92} />
        </mesh>
      ))}
      {/* Door with a small glass window on the garden end */}
      <mesh position={[0, cy - 0.12, L / 2 - 0.05]} castShadow>
        <boxGeometry args={[0.62, 1.2, 0.04]} />
        <meshStandardMaterial map={wood} roughness={0.9} />
        <Outlines thickness={0.012} color={INK_OUTLINE} />
      </mesh>
      <mesh position={[0, cy + 0.18, L / 2 - 0.025]}>
        <planeGeometry args={[0.34, 0.3]} />
        <meshStandardMaterial
          color={evening ? '#ffc56e' : PAPER_PALETTE.lakeLight}
          emissive={evening ? '#ff9e45' : '#000000'}
          emissiveIntensity={evening ? 1.4 : 0}
          roughness={0.4}
        />
      </mesh>
      <mesh position={[0.22, cy - 0.2, L / 2 - 0.02]}>
        <boxGeometry args={[0.05, 0.16, 0.03]} />
        <meshStandardMaterial color={PAPER_PALETTE.ink} />
      </mesh>
      {/* Stovepipe at the back */}
      <mesh position={[0.32, cy + R + 0.3, -L * 0.3]} castShadow>
        <cylinderGeometry args={[0.08, 0.08, 0.75, 10]} />
        <meshStandardMaterial color={PAPER_PALETTE.ink} roughness={0.55} metalness={0.3} />
        <Outlines thickness={0.01} color={INK_OUTLINE} />
      </mesh>
      <mesh position={[0.32, cy + R + 0.7, -L * 0.3]}>
        <coneGeometry args={[0.15, 0.12, 10]} />
        <meshStandardMaterial color={PAPER_PALETTE.ink} roughness={0.55} />
      </mesh>
      {/* Little step */}
      <mesh position={[0, 0.12, L / 2 + 0.28]} castShadow receiveShadow>
        <boxGeometry args={[0.7, 0.2, 0.36]} />
        <meshStandardMaterial map={trim} roughness={0.92} />
        <Outlines thickness={0.01} color={INK_OUTLINE} />
      </mesh>
    </group>
  );
}

/**
 * Paper-craft 1 m3 square IBC rainwater tote: wooden pallet base, translucent cream HDPE cube tank
 * with rainwater level, galvanized steel grid cage, top screw cap, and bottom butterfly tap valve.
 * All stacked and parallel layers keep >= 4 mm separation to prevent z-fighting.
 */
const IBC_SKID_INSTANCES: StaticInstanceTransform[] = [-0.44, 0, 0.44].map((x) => ({
  position: [x, 0.05, 0],
}));

const IBC_CAGE_INSTANCES: StaticInstanceTransform[] = [
  ...(
    [
      [-0.495, -0.495],
      [0.495, -0.495],
      [-0.495, 0.495],
      [0.495, 0.495],
      [0, -0.495],
      [0, 0.495],
      [-0.495, 0],
      [0.495, 0],
    ] as const
  ).map(([x, z]) => ({
    position: [x, 0.626, z] as [number, number, number],
    scale: [0.024, 0.96, 0.024] as [number, number, number],
  })),
  ...[0.22, 0.626, 1.03].flatMap((ry) => [
    ...([-0.495, 0.495] as const).map((z) => ({
      position: [0, ry, z] as [number, number, number],
      scale: [0.966, 0.02, 0.02] as [number, number, number],
    })),
    ...([-0.495, 0.495] as const).map((x) => ({
      position: [x, ry, 0] as [number, number, number],
      scale: [0.02, 0.02, 0.966] as [number, number, number],
    })),
  ]),
];

function IbcWaterTank({
  ibcTex,
  wood,
  trim,
  evening,
}: {
  ibcTex: THREE.Texture;
  wood: THREE.Texture;
  trim: THREE.Texture;
  evening: boolean;
}) {
  const cageColor = evening ? '#6E7780' : '#9CA4AA';

  return (
    <group>
      {/* Wooden pallet base: 3 instanced skids + top deck (4 mm vertical clearance) */}
      <StaticInstanced instances={IBC_SKID_INSTANCES} castShadow receiveShadow>
        <boxGeometry args={[0.12, 0.1, 1.04]} />
        <meshStandardMaterial map={trim} roughness={0.92} />
      </StaticInstanced>
      <mesh position={[0, 0.122, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.04, 0.036, 1.04]} />
        <meshStandardMaterial map={wood} roughness={0.9} />
        <Outlines thickness={0.012} color={INK_OUTLINE} />
      </mesh>

      {/* Translucent cream/white 1 m3 HDPE cube tank (6 mm above pallet deck) */}
      <mesh position={[0, 0.626, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.94, 0.96, 0.94]} />
        <meshStandardMaterial
          map={ibcTex}
          color={evening ? '#B4C4CC' : '#ffffff'}
          roughness={0.52}
          metalness={0.02}
        />
        <Outlines thickness={0.014} color={INK_OUTLINE} />
      </mesh>

      {/* Galvanized steel grid cage (20 bars instanced into 1 draw call) */}
      <StaticInstanced instances={IBC_CAGE_INSTANCES} castShadow>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial color={cageColor} roughness={0.42} metalness={0.55} />
      </StaticInstanced>

      {/* Stamped galvanized ID plate on front (+X) side of cage (5 mm proud of cage) */}
      <mesh position={[0.516, 0.72, 0]} castShadow>
        <boxGeometry args={[0.012, 0.24, 0.34]} />
        <meshStandardMaterial color={evening ? '#9299A0' : '#D6D3CB'} roughness={0.62} metalness={0.3} />
        <Outlines thickness={0.008} color={INK_OUTLINE} />
      </mesh>

      {/* Top screw fill cap (4 mm above tank top) */}
      <mesh position={[0, 1.14, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.13, 0.06, 12]} />
        <meshStandardMaterial color={PAPER_PALETTE.terracotta} roughness={0.82} />
        <Outlines thickness={0.012} color={INK_OUTLINE} />
      </mesh>

      {/* Bottom tap / butterfly valve on front (+X) face */}
      <mesh position={[0.535, 0.24, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
        <cylinderGeometry args={[0.042, 0.042, 0.12, 10]} />
        <meshStandardMaterial color={PAPER_PALETTE.ink} roughness={0.6} />
      </mesh>
      <mesh position={[0.59, 0.205, 0]} castShadow>
        <cylinderGeometry args={[0.028, 0.024, 0.075, 8]} />
        <meshStandardMaterial color={PAPER_PALETTE.ink} roughness={0.6} />
      </mesh>
      <mesh position={[0.54, 0.305, 0]} castShadow>
        <boxGeometry args={[0.03, 0.025, 0.14]} />
        <meshStandardMaterial color={PAPER_PALETTE.terracotta} roughness={0.75} />
        <Outlines thickness={0.008} color={INK_OUTLINE} />
      </mesh>
    </group>
  );
}

const EV_SOLAR_COL = new THREE.Color('#57c995');
const EV_V2H_COL = new THREE.Color('#f5ad42');

/**
 * Floating live mini dashboard above the carport, opened by clicking the charger or the carport.
 * Day: panels feed the car (smart charging on, V2H standby). Night: the car powers the Studio (V2H active).
 * Closes with its X or Esc, like the prop toasts (T-031 #54).
 */
function EvChargeBadge({ onClose }: { onClose: () => void }) {
  const [energy, setEnergy] = useState(() => evEnergyState(timeState.hours));

  useEffect(() => {
    const id = window.setInterval(() => {
      setEnergy(evEnergyState(timeState.hours));
    }, 350);
    return () => window.clearInterval(id);
  }, []);

  const isSolar = energy.mode === 'solar';
  const solarKw = isSolar ? energy.kw : 0;
  const rows: [string, string][] = [
    ['☀️ Solar', `${solarKw.toFixed(1)} kW`],
    ['🔋 Battery', `${energy.socPct}%`],
    ['🧠 Smart charging', 'on'],
    ['🏠 V2H', isSolar ? 'standby' : `active, ${Math.abs(energy.kw).toFixed(1)} kW to Studio`],
  ];

  return (
    <Html position={[0.2, 3.05, 0.2]} center zIndexRange={[15, 0]}>
      <div
        className={`ev-badge ${isSolar ? 'ev-badge--solar' : 'ev-badge--v2h'}`}
        role="group"
        aria-label="Carport energy dashboard"
      >
        <div className="ev-badge__row">
          <span className="ev-badge__battery" aria-hidden="true">
            <span className="ev-badge__fill" style={{ width: `${energy.socPct}%` }} />
          </span>
          <span className="ev-badge__pct">{energy.socPct}%</span>
          <span className="ev-badge__kw">{isSolar ? `+${energy.kw.toFixed(1)} kW` : `-${Math.abs(energy.kw).toFixed(1)} kW`}</span>
          <button type="button" className="ev-badge__close" aria-label="Close dashboard" onClick={onClose}>
            <svg viewBox="0 0 16 16" width="11" height="11" aria-hidden="true" focusable="false">
              <path d="M3.5 3.5l9 9M12.5 3.5l-9 9" stroke="currentColor" strokeWidth="2.1" strokeLinecap="round" fill="none" />
            </svg>
          </button>
        </div>
        {rows.map(([label, value]) => (
          <div key={label} className="ev-badge__flow" style={{ display: 'flex', gap: 10, justifyContent: 'space-between' }}>
            <span>{label}</span>
            <strong>{value}</strong>
          </div>
        ))}
        <EvDayChart hours={timeState.hours} />
      </div>
    </Html>
  );
}

/** 24 h energy profile, sampled every 30 min (static: the curve itself never changes). */
const EV_DAY_SAMPLES = Array.from({ length: 48 }, (_, i) => evEnergyState(i / 2));

/**
 * Compact 24 h chart inside the carport dashboard: solar charging bars above the axis (green),
 * V2H draw to the Studio below it (amber), the battery curve on top and a "now" marker.
 */
function EvDayChart({ hours }: { hours: number }) {
  const W = 196;
  const H = 58;
  const mid = 34; // zero line: more room for solar above than V2H below
  const kwScale = 26 / 7.4;
  const barW = W / EV_DAY_SAMPLES.length;
  const socY = (pct: number) => 4 + (1 - (pct - 50) / 50) * (H - 10);
  const socPath = EV_DAY_SAMPLES.map(
    (s, i) => `${i === 0 ? 'M' : 'L'}${(i * barW + barW / 2).toFixed(1)},${socY(s.socPct).toFixed(1)}`,
  ).join(' ');
  const nowX = ((((hours % 24) + 24) % 24) / 24) * W;

  return (
    <figure className="ev-chart" aria-label="Solar charging and Studio battery over 24 hours">
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} aria-hidden="true">
        {EV_DAY_SAMPLES.map((s, i) => {
          const h = Math.max(1, Math.abs(s.kw) * kwScale);
          const solar = s.mode === 'solar';
          return (
            <rect
              key={i}
              x={i * barW + 0.6}
              y={solar ? mid - h : mid}
              width={barW - 1.2}
              height={h}
              rx={1}
              className={solar ? 'ev-chart__bar--solar' : 'ev-chart__bar--v2h'}
            />
          );
        })}
        <line x1={0} x2={W} y1={mid} y2={mid} className="ev-chart__axis" />
        <path d={socPath} className="ev-chart__soc" />
        <line x1={nowX} x2={nowX} y1={1} y2={H - 1} className="ev-chart__now" />
        <circle cx={nowX} cy={1.5} r={2.4} className="ev-chart__now-dot" />
      </svg>
      <figcaption className="ev-chart__legend">
        <span>00</span>
        <span>☀️ solar</span>
        <span>🔋 battery</span>
        <span>🏠 V2H</span>
        <span>24</span>
      </figcaption>
    </figure>
  );
}

const STEPPING_STONE_INSTANCES: StaticInstanceTransform[] = [
  [1.1, -0.266, 5.4],
  [2.4, -0.266, 5.2],
  [4.1, -0.266, 5.0],
  [5.4, -0.266, 4.7],
].map(([x, y, z], i) => ({
  position: [x, y, z],
  rotation: [-Math.PI / 2, 0, i * 0.65],
}));

const BOLLARD_COORDS: [number, number, number][] = [
  [-1.85, -0.28, 5.8],
  [0.65, -0.28, 6.2],
  [-1.85, -0.28, 9.4],
  [0.65, -0.28, 9.6],
  [3.3, -0.28, 5.6],
  [6.1, -0.28, 3.6],
];
const BOLLARD_POST_INSTANCES: StaticInstanceTransform[] = BOLLARD_COORDS.map(([x, y, z]) => ({
  position: [x, y + 0.24, z],
}));
const BOLLARD_CAP_INSTANCES: StaticInstanceTransform[] = BOLLARD_COORDS.map(([x, y, z]) => ({
  position: [x, y + 0.61, z],
}));

const POND_ROCK_ANGLES = [0, 0.72, 1.42, 2.15, 2.92, 3.78, 4.58, 5.42];
function buildPondRockInstances(variant: 0 | 1): StaticInstanceTransform[] {
  const out: StaticInstanceTransform[] = [];
  POND_ROCK_ANGLES.forEach((a, i) => {
    if (i % 2 !== variant) return;
    const rx = Math.cos(a) * 2.12;
    const rz = Math.sin(a) * 2.12;
    const s = 0.76 + (i % 3) * 0.14;
    const ry = 0.78 + ((i % 3) - 1) * 0.25;
    const cy = Math.cos(ry);
    const sy = Math.sin(ry);
    // Back layer (local [0, 0, -0.05])
    out.push({
      position: [rx + sy * -0.05, 0.24 * s, rz + cy * -0.05],
      rotation: [0, ry, 0],
      scale: [0.92 * s, 0.68 * s, 1],
    });
    // Front layer (local [0.04, -0.03, 0.06], rotY +0.24)
    out.push({
      position: [rx + cy * 0.04 + sy * 0.06, 0.24 * s - 0.03, rz - sy * 0.04 + cy * 0.06],
      rotation: [0, ry + 0.24, 0],
      scale: [0.72 * s, 0.54 * s, 1],
    });
  });
  return out;
}
const POND_ROCK_0_INSTANCES = buildPondRockInstances(0);
const POND_ROCK_1_INSTANCES = buildPondRockInstances(1);

const POND_REED_INSTANCES: StaticInstanceTransform[] = [
  [-1.55, 0.52, -1.45, 0.65],
  [1.62, 0.56, -1.32, 0.95],
  [-1.85, 0.48, 0.95, 0.55],
].map(([x, y, z, rot]) => ({
  position: [x, y, z],
  rotation: [0, rot, 0],
}));

const ROOF_PV_RAIL_INSTANCES: StaticInstanceTransform[] = [-1.95, -0.85].flatMap((rz) =>
  [-0.32, 0.32].map((dz) => ({
    position: [0, 0.13, rz + dz] as [number, number, number],
  })),
);
const ROOF_PV_PANEL_INSTANCES: StaticInstanceTransform[] = [-1.95, -0.85].flatMap((rz) =>
  [-3.56, -1.78, 0, 1.78, 3.56].map((px) => ({
    position: [px, 0.185, rz] as [number, number, number],
  })),
);

const TERRACE_SEAM_INSTANCES: StaticInstanceTransform[] = Array.from({ length: 9 }, (_, i) => ({
  position: [-1.62 + i * 0.405, -0.035, 0],
}));

/**
 * Rural Solarpunk grounds surrounding Menno's studio.
 * Features clickable greenhouse, EV charger (Solar / V2H cycle), beehive, raised beds, instanced orchard & painterly meadow.
 */
export function SolarpunkProperty({
  isExterior,
  showGrounds = true,
  evening,
  duskActive,
  onEnterHouse,
  onExitHouse,
  onHoverChange,
  onInspectProp,
}: SolarpunkPropertyProps) {
  const grad = useMemo(() => getToonGradient(), []);
  const flagstoneTex = useMemo(() => createPaperFlagstoneTexture(), []);
  const steppingStoneTex = useMemo(() => createPaperSteppingStoneTexture(), []);
  const pondShoreTex = useMemo(() => createPaperShoreTexture(evening), [evening]);
  const rockTex = useMemo(() => [createPaperRockTexture(0), createPaperRockTexture(1)], []);
  const reedTex = useMemo(() => createPaperReedTexture(), []);
  const lilyTex = useMemo(
    () => ({ blossom: createPaperLilyPadTexture(true), plain: createPaperLilyPadTexture(false) }),
    [],
  );
  const brickTex = useMemo(() => createPaperBrickTexture(), []);
  const doorTex = useMemo(() => createPaperDoorTexture(), []);
  const paperWoodWalnut = useMemo(() => createPaperWoodTexture('walnut'), []);
  const paperWoodHoney = useMemo(() => createPaperWoodTexture('honey'), []);
  const paperStoneTex = useMemo(() => createPaperStoneWallTexture(), []);
  const paperSolarTex = useMemo(() => createPaperSolarPanelTexture(), []);
  const paperHiveTex = useMemo(() => createPaperHiveTexture(), []);
  const paperIbcTex = useMemo(() => createPaperIbcTexture(), []);
  const paperTomatoTex = useMemo(() => createPaperVeggieRowTexture('tomatoes'), []);
  const bushTex = useMemo(
    () => ({
      lavender: createPaperBushTexture('lavender'),
      marigold: createPaperBushTexture('marigold'),
      sage: createPaperBushTexture('sage'),
    }),
    [],
  );
  const house = useMemo(() => {
    const clad = createPaperCladdingTexture();
    const tile = createPaperTerracottaRoofTexture();
    return {
      front: tiled(clad, 11.8, 1),
      side: tiled(clad, 9.7, 1),
      gable: tiled(clad, 1, 1),
      roofFront: tiled(tile, 12.5 / 2.2, 7.12 / 2.2),
      roofBack: tiled(tile, 12.5 / 2.2, 6.18 / 2.2),
      roofTerrace: tiled(tile, 9.2 / 2.2, 4.1 / 2.2),
    };
  }, []);
  const evCableGeom = useMemo(
    () =>
      new THREE.TubeGeometry(
        new THREE.CatmullRomCurve3([
          new THREE.Vector3(1.39, 0.92, 1.62),
          new THREE.Vector3(1.3, 0.32, 1.5),
          new THREE.Vector3(1.06, 0.24, 1.26),
          new THREE.Vector3(0.88, 0.62, 1.05),
        ]),
        20,
        0.022,
        7,
        false,
      ),
    [],
  );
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
      front: wallWithHoles(11.8, 4.45, [
        [-0.6, -0.92, 1.32, 2.42],
        [-3.5, -0.1, 2.0, 1.35],
        [2.9, -0.1, 2.2, 1.35],
        [4.75, -0.1, 0.7, 1.35],
      ]),
      right: wallWithHoles(9.64, 4.45, [
        [-0.6, -0.55, 3.4, 2.4],
        [3.05, -0.1, 1.4, 1.35],
      ], 0.24),
    };
  }, []);
  const gableGeom = useMemo(() => {
    // Triangle in the (z, y) plane: eaves at ±4.82, ridge 2.89 above the wall top (pitch = atan(0.6)).
    const shape = new THREE.Shape();
    shape.moveTo(-4.82, 0);
    shape.lineTo(4.82, 0);
    shape.lineTo(0, 2.89);
    shape.closePath();
    return new THREE.ExtrudeGeometry(shape, { depth: 0.24, bevelEnabled: false });
  }, []);
  const meadowTex = useMemo(() => createPaperMeadowTexture(), []);

  const gardenLight1Ref = useRef<THREE.PointLight>(null);
  const gardenLight2Ref = useRef<THREE.PointLight>(null);
  const greenhouseLightRef = useRef<THREE.PointLight>(null);
  const bollardMatsRef = useRef<(THREE.MeshStandardMaterial | null)[]>([]);
  const evPortLedRef = useRef<THREE.MeshStandardMaterial>(null);
  const evWallboxLedRef = useRef<THREE.MeshStandardMaterial>(null);
  const shellRef = useRef<THREE.Group>(null);
  const shellLift = useRef(isExterior ? 0 : 1);

  const [hoveredProp, setHoveredProp] = useState<
    'house' | 'door' | 'greenhouse' | 'ev' | 'car' | 'hive' | 'doghouse' | 'gnome' | 'sauna' | null
  >(null);

  // Carport dashboard: like a prop toast it stays up until its X or Esc closes it, and only one
  // popup is ever open, so opening it closes the toast and a new toast closes it (T-031 #54).
  const [evDashOpen, setEvDashOpen] = useState(false);
  const closeEvDash = useCallback(() => setEvDashOpen(false), []);
  const openEvDash = useCallback(() => {
    // The toast lives in App.tsx (off limits here): press its own X so it plays its exit animation.
    document
      .querySelector<HTMLButtonElement>('.action-toast:not(.action-toast--closing) .action-toast__close')
      ?.click();
    setEvDashOpen(true);
  }, []);
  useEffect(() => {
    if (!evDashOpen) return;
    // Esc closes the dashboard first. Capture phase + stopImmediatePropagation so App's Esc
    // (close toast / leave the view) does not also fire for the same key press.
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      e.stopImmediatePropagation();
      setEvDashOpen(false);
    };
    // Any prop toast that appears while the dashboard is up (click, keyboard E) replaces it.
    const observer = new MutationObserver((records) => {
      for (const r of records) {
        for (const n of r.addedNodes) {
          if (n instanceof HTMLElement && n.classList.contains('action-toast')) {
            setEvDashOpen(false);
            return;
          }
        }
      }
    });
    let downPos: { x: number; y: number } | null = null;
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target;
      if (target instanceof Element && target.closest('.ev-badge')) {
        downPos = null;
        return;
      }
      downPos = { x: e.clientX, y: e.clientY };
    };
    const onPointerUp = (e: PointerEvent) => {
      if (!downPos) return;
      const dx = e.clientX - downPos.x;
      const dy = e.clientY - downPos.y;
      downPos = null;
      if (Math.hypot(dx, dy) > 8) return;
      const target = e.target;
      if (target instanceof Element && target.closest('.ev-badge')) return;
      setEvDashOpen(false);
    };
    window.addEventListener('keydown', onKey, true);
    window.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('pointerup', onPointerUp, true);
    observer.observe(document.body, { childList: true, subtree: true });
    return () => {
      window.removeEventListener('keydown', onKey, true);
      window.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('pointerup', onPointerUp, true);
      observer.disconnect();
    };
  }, [evDashOpen]);

  /** Charger, carport roof, solar panels and posts all share one hover + click (T-031 #56). */
  const evDashHandlers = {
    onClick: (e: ThreeEvent<MouseEvent>) => {
      e.stopPropagation();
      if (!isExterior) onExitHouse?.();
      openEvDash();
    },
    onPointerOver: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      setHoveredProp('ev');
      // Empty verb: pointer cursor + hover glow, but no floating verb pill (Menno, 3 Dec 2026).
      onHoverChange?.(true, '');
    },
    onPointerOut: (e: ThreeEvent<PointerEvent>) => {
      e.stopPropagation();
      setHoveredProp(null);
      onHoverChange?.(false);
    },
  };

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const targetLift = isExterior ? 0 : 1;
    shellLift.current = THREE.MathUtils.lerp(shellLift.current, targetLift, 1 - Math.exp(-dt * 9));
    if (shellRef.current) {
      const k = shellLift.current;
      shellRef.current.visible = k < 0.96;
      shellRef.current.position.y = k * k * 4.2;
      const s = 1 - k * 0.04;
      shellRef.current.scale.set(s, s, s);
    }

    const h = timeState.hours;
    const t = clock.getElapsedTime();
    // Staggered solar garden sensors: path lights come on first, then pond, then greenhouse
    const fPath = duskFade(h, 0.52, 0.82);
    const fPond = duskFade(h, 0.64, 0.9);
    const fGreenhouse = duskFade(h, 0.74, 0.96);

    if (gardenLight1Ref.current) gardenLight1Ref.current.intensity = fPath * 3.8;
    if (gardenLight2Ref.current) gardenLight2Ref.current.intensity = fPond * 3.4;
    if (greenhouseLightRef.current) greenhouseLightRef.current.intensity = fGreenhouse * 3.2;

    // Slight per-bollard stagger so path lanterns wake up organically one by one
    for (let i = 0; i < bollardMatsRef.current.length; i++) {
      const mat = bollardMatsRef.current[i];
      if (!mat) continue;
      const offset = (i % 6) * 0.035;
      const f = duskFade(h, 0.48 + offset, 0.78 + offset);
      mat.emissiveIntensity = 0.2 + f * 2.4;
    }

    // EV wallbox & charge-port LED: emerald green (Solar -> EV) by day, warm amber (V2H -> Studio) at night
    const ev = evEnergyState(h);
    const targetCol = ev.mode === 'solar' ? EV_SOLAR_COL : EV_V2H_COL;
    const pulse = 1.15 + Math.sin(t * (ev.mode === 'solar' ? 3.2 : 1.8)) * 0.35;
    if (evPortLedRef.current) {
      evPortLedRef.current.color.copy(targetCol);
      evPortLedRef.current.emissive.copy(targetCol);
      evPortLedRef.current.emissiveIntensity = pulse;
    }
    if (evWallboxLedRef.current) {
      evWallboxLedRef.current.color.copy(targetCol);
      evWallboxLedRef.current.emissive.copy(targetCol);
      evWallboxLedRef.current.emissiveIntensity = pulse * 1.25;
    }
  });

  return (
    <group>
      {/* === Surrounding Layered Cut-Paper Meadow Collage === */}
      <mesh position={[0, -0.3, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[130, 56]} />
        <meshStandardMaterial map={meadowTex} color={evening ? '#4E6056' : '#ffffff'} roughness={0.96} />
      </mesh>
      <MeadowGrassTufts evening={evening} />

      {/* Curvy country lane with edge lines and a dashed centre line */}
      {showGrounds && (
        <>
        <CountryRoad evening={evening} />
        </>
      )}

      {/* Layered cut-paper flagstone garden walkway with cream deckled border mat */}
      {/* Starts cleanly in front of the doorstep (z = 5.54) and ends at the road verge (z ≈ 12.97). */}
      <mesh position={[-0.6, -0.276, 9.255]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.24, 7.43]} />
        <meshStandardMaterial color={evening ? '#626C73' : PAPER_PALETTE.linen} roughness={0.96} />
      </mesh>
      <mesh position={[-0.6, -0.27, 9.25]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.1, 7.3]} />
        <meshStandardMaterial map={flagstoneTex} color={evening ? '#7D8A92' : '#ffffff'} roughness={0.94} />
      </mesh>
      {/* Cut-paper stepping stones branching to the pond */}
      <StaticInstanced instances={STEPPING_STONE_INSTANCES} receiveShadow>
        <planeGeometry args={[0.88, 0.88]} />
        <meshStandardMaterial
          map={steppingStoneTex}
          color={evening ? '#849098' : '#ffffff'}
          alphaTest={0.45}
          roughness={0.94}
        />
      </StaticInstanced>

      {/* === Warm Solar Garden Path Bollards (fade on organically one by one at dusk) === */}
      <StaticInstanced instances={BOLLARD_POST_INSTANCES} castShadow>
        <cylinderGeometry args={[0.055, 0.065, 0.48, 8]} />
        <meshToonMaterial color="#3b332d" gradientMap={grad} />
      </StaticInstanced>
      <StaticInstanced instances={BOLLARD_CAP_INSTANCES}>
        <cylinderGeometry args={[0.095, 0.095, 0.035, 10]} />
        <meshToonMaterial color="#2f2a27" gradientMap={grad} />
      </StaticInstanced>
      {BOLLARD_COORDS.map(([x, y, z], i) => (
        <mesh key={i} position={[x, y + 0.52, z]}>
          <cylinderGeometry args={[0.075, 0.065, 0.14, 10]} />
          <meshStandardMaterial
            ref={(el) => {
              bollardMatsRef.current[i] = el;
            }}
            color="#fff1c4"
            emissive="#ffbc59"
            emissiveIntensity={0.2}
          />
        </mesh>
      ))}

      {/* Warm evening garden & greenhouse pools of light (mounted at dusk at intensity 0, then staggered fade-in) */}
      {duskActive && (
        <>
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
            position={[POND_POS[0] - 1.6, 1.1, POND_POS[1] - 1.4]}
            color="#ffcb78"
            intensity={0}
            distance={9}
            decay={2}
          />
          <pointLight
            ref={greenhouseLightRef}
            position={[DOME_POS[0], 1.35, DOME_POS[1]]}
            color="#ffd285"
            intensity={0}
            distance={8}
            decay={2}
          />
        </>
      )}

      {/* Cozy craft-paper wooden garden bench outside the right wall */}
      <group position={[6.7, -0.28, 1.3]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.45, 0.1, 0.48]} />
          <meshStandardMaterial map={paperWoodHoney} roughness={0.9} />
          <Outlines thickness={0.014} color={INK_OUTLINE} />
        </mesh>
        {[-0.55, 0.55].map((x, i) => (
          <mesh key={i} position={[x, 0.22, 0]} castShadow>
            <boxGeometry args={[0.12, 0.44, 0.42]} />
            <meshStandardMaterial map={paperWoodWalnut} roughness={0.92} />
            <Outlines thickness={0.012} color={INK_OUTLINE} />
          </mesh>
        ))}
      </group>

      {showGrounds && (
        <>
        {/* === Clickable Geodesic Tracing-Paper Greenhouse Dome (front yard, right of the entrance, pond behind) === */}
        <group
          position={[DOME_POS[0], -0.28, DOME_POS[1]]}
          onClick={(e) => {
            e.stopPropagation();
            onInspectProp?.('Geodesic greenhouse. Heirloom tomatoes, figs and spring seedlings at a steady 24°C.', 'greenhouse');
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredProp('greenhouse');
            onHoverChange?.(true, 'Inspect the greenhouse');
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHoveredProp(null);
            onHoverChange?.(false);
          }}
        >
          <HoverGlow active={hoveredProp === 'greenhouse'} radius={2.6} y={0.05} lightY={1.6} lightDistance={6} />
          {/* Cream linen paper ground mat */}
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[2.38, 24]} />
            <meshStandardMaterial color={evening ? '#626D76' : PAPER_PALETTE.linen} roughness={0.96} />
          </mesh>
          {/* Stacked paper-stone plinth */}
          <mesh position={[0, 0.16, 0]} receiveShadow>
            <cylinderGeometry args={[2.15, 2.25, 0.32, 12]} />
            <meshStandardMaterial map={paperStoneTex} roughness={0.94} />
            <Outlines
              thickness={hoveredProp === 'greenhouse' ? 0.036 : 0.018}
              color={hoveredProp === 'greenhouse' ? '#fff0b3' : INK_OUTLINE}
            />
          </mesh>
          {/* Translucent vellum / tracing-paper geodesic dome */}
          <mesh position={[0, 0.28, 0]} castShadow>
            <icosahedronGeometry args={[2.05, 1]} />
            <meshStandardMaterial
              color="#EDF5F6"
              transparent
              opacity={0.42}
              roughness={0.62}
              metalness={0.02}
            />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <icosahedronGeometry args={[2.07, 1]} />
            <meshBasicMaterial color={hoveredProp === 'greenhouse' ? '#F0C869' : PAPER_PALETTE.linenBright} wireframe />
          </mesh>
          {/* Layered cut-paper heirloom tomato & fig plants thriving inside */}
          <mesh position={[-0.35, 0.92, -0.35]} rotation={[0, 0.72, 0]}>
            <planeGeometry args={[1.85, 1.35]} />
            <meshStandardMaterial
              map={paperTomatoTex}
              color={evening ? '#8FA0A8' : '#ffffff'}
              alphaTest={0.45}
              roughness={0.92}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0.42, 0.82, 0.35]} rotation={[0, 0.85, 0]}>
            <planeGeometry args={[1.55, 1.15]} />
            <meshStandardMaterial
              map={bushTex.sage}
              color={evening ? '#8FA0A8' : '#ffffff'}
              alphaTest={0.45}
              roughness={0.92}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
        </>
      )}

      {showGrounds && (
        <>
        {/* === Solar Carport: clickable EV + clickable charger with its live mini dashboard === */}
        <group position={[CARPORT_POS[0], -0.28, CARPORT_POS[1]]} rotation={[0, 0, 0]}>
          {evDashOpen && <EvChargeBadge onClose={closeEvDash} />}

          {/* The car itself */}
          <group
            onClick={(e) => {
              e.stopPropagation();
              if (!isExterior) {
                onExitHouse?.();
                openEvDash();
                return;
              }
              // The car talks; the dashboard belongs to the charger and carport (one popup at a time).
              closeEvDash();
              onInspectProp?.(nextPropLine('car'), 'car');
            }}
            onPointerOver={(e) => {
              e.stopPropagation();
              setHoveredProp('car');
              onHoverChange?.(true, 'Check the car');
            }}
            onPointerOut={(e) => {
              e.stopPropagation();
              setHoveredProp(null);
              onHoverChange?.(false, 'Check the car');
            }}
          >
            <HoverGlow active={hoveredProp === 'car'} radius={2.0} y={0.07} />
            <Suspense fallback={null}>
              <SculptedEvMesh />
            </Suspense>
            {/* Charge-port LED on the front-right fender */}
            <mesh position={[0.85, 0.62, 1.05]}>
              <boxGeometry args={[0.04, 0.09, 0.12]} />
              <meshStandardMaterial ref={evPortLedRef} color="#57c995" emissive="#57c995" emissiveIntensity={1.2} />
            </mesh>
          </group>

          {/* Carport: cream-bordered gravel craft-paper pad, walnut timber posts & solar panel roof */}
          <mesh position={[0.2, 0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[3.92, 4.92]} />
            <meshStandardMaterial color={evening ? '#626D76' : PAPER_PALETTE.linen} roughness={0.96} />
          </mesh>
          <mesh position={[0.2, 0.03, 0]} receiveShadow>
            <boxGeometry args={[3.7, 0.05, 4.7]} />
            <meshStandardMaterial map={pondShoreTex} roughness={0.95} />
          </mesh>
          <group {...evDashHandlers}>
          {[
            [-1.55, -2.1],
            [1.95, -2.1],
            [-1.55, 2.1],
            [1.95, 2.1],
          ].map(([x, z], i) => (
            <mesh key={i} position={[x, 1.2, z]} castShadow>
              <boxGeometry args={[0.16, 2.4, 0.16]} />
              <meshStandardMaterial map={paperWoodWalnut} roughness={0.92} />
              <Outlines thickness={0.012} color={INK_OUTLINE} />
            </mesh>
          ))}
          <group position={[0.2, 2.45, 0]} rotation={[0, 0, 0.06]}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[4.0, 0.12, 4.9]} />
              <meshStandardMaterial map={paperWoodWalnut} roughness={0.9} />
              <Outlines thickness={0.014} color={INK_OUTLINE} />
            </mesh>
            {/* Solar array on the carport roof (all the panels live here, none on the car) */}
            <mesh position={[0, 0.08, 0]}>
              <boxGeometry args={[3.7, 0.05, 4.55]} />
              <meshStandardMaterial map={paperSolarTex} roughness={0.55} metalness={0.12} />
            </mesh>
          </group>
          </group>

          {/* Charger post beside the car's front fender + cable to the charge port */}
          <group {...evDashHandlers}>
            <mesh geometry={evCableGeom}>
              <meshStandardMaterial color={PAPER_PALETTE.ink} roughness={0.85} />
            </mesh>
            <group position={[1.5, 0, 1.62]}>
              <HoverGlow active={hoveredProp === 'ev'} radius={0.5} y={0.07} />
              <mesh position={[0, 0.65, 0]} castShadow>
                <boxGeometry args={[0.22, 1.3, 0.22]} />
                <meshStandardMaterial color={PAPER_PALETTE.linen} roughness={0.92} />
                <Outlines
                  thickness={hoveredProp === 'ev' ? 0.03 : 0.014}
                  color={hoveredProp === 'ev' ? '#fff0b3' : INK_OUTLINE}
                />
              </mesh>
              {/* Wallbox LED faces the car (-x) */}
              <mesh position={[-0.12, 0.95, 0]}>
                <boxGeometry args={[0.02, 0.16, 0.12]} />
                <meshStandardMaterial ref={evWallboxLedRef} color="#57c995" emissive="#57c995" emissiveIntensity={1.6} />
              </mesh>
            </group>
          </group>
        </group>
        </>
      )}

      {/* === Permaculture Cut-Paper Raised Beds === */}
      {showGrounds && (
        <>
        <RaisedBed position={[-4.2, -0.28, 6.9]} size={[3.1, 0.44, 1.9]} evening={evening} crop="greens" />
        </>
      )}
      {showGrounds && (
        <>
        <RaisedBed position={[-4.2, -0.28, 9.6]} size={[3.1, 0.44, 1.8]} evening={evening} crop="tomatoes" />
        </>
      )}

      {/* Layered cut-paper lavender & marigold border tufts along walkway */}
      {(
        [
          [-1.95, -0.28, 5.2, 'lavender'],
          [-2.05, -0.28, 6.1, 'lavender'],
          [0.7, -0.28, 9.2, 'marigold'],
          [0.9, -0.28, 8.4, 'lavender'],
        ] as const
      ).map(([x, y, z, kind], i) => (
        <group key={i} position={[x, y + 0.34, z]} rotation={[0, 0.72 + (i % 2) * 0.2, 0]}>
          <mesh position={[0, 0, -0.06]} castShadow receiveShadow>
            <planeGeometry args={[0.74, 0.74]} />
            <meshStandardMaterial
              map={bushTex[kind]}
              color={evening ? '#8496a4' : '#ffffff'}
              alphaTest={0.45}
              roughness={0.92}
              side={THREE.DoubleSide}
            />
          </mesh>
          <mesh position={[0.04, 0.02, 0.08]} rotation={[0, 0.35, 0]} castShadow receiveShadow>
            <planeGeometry args={[0.64, 0.64]} />
            <meshStandardMaterial
              map={bushTex[kind]}
              color={evening ? '#8496a4' : '#ffffff'}
              alphaTest={0.45}
              roughness={0.92}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      ))}

      {showGrounds && (
        <>
        {/* === Sparkling Cut-Paper Garden Pond (shore rim, paper rocks, cattails & lily pads) === */}
        <group position={[POND_POS[0], -0.26, POND_POS[1]]}>
          {/* Outer cream linen paper rim + sandy craft-paper bank */}
          <mesh position={[0, -0.012, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[2.38, 32]} />
            <meshStandardMaterial color={evening ? '#626D76' : PAPER_PALETTE.linen} roughness={0.96} />
          </mesh>
          <mesh position={[0, -0.006, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <circleGeometry args={[2.24, 32]} />
            <meshStandardMaterial map={pondShoreTex} roughness={0.95} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0.2]}>
            <circleGeometry args={[2.06, 32]} />
            <GhibliWaterMaterial circular />
          </mesh>
          {/* 8 layered cut-paper river rocks around the bank (instanced per texture variant) */}
          <StaticInstanced instances={POND_ROCK_0_INSTANCES} castShadow receiveShadow>
            <planeGeometry args={[1, 1]} />
            <meshStandardMaterial
              map={rockTex[0]}
              color={evening ? '#82909A' : '#ffffff'}
              alphaTest={0.45}
              roughness={0.92}
              side={THREE.DoubleSide}
            />
          </StaticInstanced>
          <StaticInstanced instances={POND_ROCK_1_INSTANCES} castShadow receiveShadow>
            <planeGeometry args={[1, 1]} />
            <meshStandardMaterial
              map={rockTex[1]}
              color={evening ? '#82909A' : '#ffffff'}
              alphaTest={0.45}
              roughness={0.92}
              side={THREE.DoubleSide}
            />
          </StaticInstanced>
          {/* 3 upright cut-paper cattail & reed tufts along the back/side edges */}
          <StaticInstanced instances={POND_REED_INSTANCES} castShadow>
            <planeGeometry args={[0.92, 1.15]} />
            <meshStandardMaterial
              map={reedTex}
              color={evening ? '#7D8E98' : '#ffffff'}
              alphaTest={0.45}
              roughness={0.92}
              side={THREE.DoubleSide}
            />
          </StaticInstanced>
          {/* Cut-paper floating lily pads (one with cream/sun water-lily blossom) */}
          <mesh position={[-0.42, 0.025, 0.35]} rotation={[-Math.PI / 2, 0, 0.4]}>
            <planeGeometry args={[0.78, 0.78]} />
            <meshStandardMaterial
              map={lilyTex.blossom}
              color={evening ? '#8496A0' : '#ffffff'}
              alphaTest={0.45}
              roughness={0.92}
            />
          </mesh>
          <mesh position={[0.58, 0.025, -0.42]} rotation={[-Math.PI / 2, 0, 2.1]}>
            <planeGeometry args={[0.62, 0.62]} />
            <meshStandardMaterial
              map={lilyTex.plain}
              color={evening ? '#8496A0' : '#ffffff'}
              alphaTest={0.45}
              roughness={0.92}
            />
          </mesh>
        </group>
        </>
      )}

      {showGrounds && (
        <>
        {/* === Clickable Paper-Craft Barrel Sauna (right side of the studio) === */}
        <group
          position={[SAUNA_POS[0], -0.28, SAUNA_POS[1]]}
          rotation={[0, -0.35, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onInspectProp?.('Wood-fired cedar sauna, then a cold plunge. Essential after a day of building and QA.', 'sauna');
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredProp('sauna');
            onHoverChange?.(true, 'Inspect the sauna');
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHoveredProp(null);
            onHoverChange?.(false);
          }}
        >
          <HoverGlow active={hoveredProp === 'sauna'} radius={2.0} y={0.05} lightY={1.4} lightDistance={5} />
          <BarrelSauna wood={paperWoodHoney} trim={paperWoodWalnut} evening={evening} />
        </group>
        </>
      )}

      {/* Robot mower working the back lawn toward the lake */}
      {showGrounds && (
        <>
        <RobotMower onHoverChange={onHoverChange} onInspectProp={onInspectProp} />
        </>
      )}

      {/* === Three Paper-Craft 1 m3 Square IBC Rainwater Tanks along the back wall (taps face out) === */}
      {showGrounds && (
        <>
        {IBC_ROW.map(([x, z]) => (
          <group key={`ibc-${x}`} position={[x, -0.28, z]} rotation={[0, Math.PI / 2, 0]}>
            <IbcWaterTank
              ibcTex={paperIbcTex}
              wood={paperWoodHoney}
              trim={paperWoodWalnut}
              evening={evening}
            />
          </group>
        ))}
        </>
      )}

      {showGrounds && (
        <>
        {/* === Clickable Paper-Craft Wooden Beehive === */}
        <group
          position={[12.6, -0.28, -6.6]}
          onClick={(e) => {
            e.stopPropagation();
            soundEffects.play('beehive');
            onInspectProp?.('Backyard beehive. Pollinates the apple and pear guilds all summer.', 'beehive');
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredProp('hive');
            onHoverChange?.(true, 'Inspect the beehive');
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHoveredProp(null);
            onHoverChange?.(false);
          }}
        >
          <HoverGlow active={hoveredProp === 'hive'} radius={0.85} y={0.05} lightY={1.0} lightDistance={3.2} />
          <mesh position={[0, 0.01, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
            <planeGeometry args={[1.05, 1.0]} />
            <meshStandardMaterial color={evening ? '#626D76' : PAPER_PALETTE.linen} roughness={0.96} />
          </mesh>
          <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
            <boxGeometry args={[0.78, 0.85, 0.72]} />
            <meshStandardMaterial map={paperHiveTex} roughness={0.9} />
            <Outlines
              thickness={hoveredProp === 'hive' ? 0.036 : 0.016}
              color={hoveredProp === 'hive' ? '#fff0b3' : INK_OUTLINE}
            />
          </mesh>
          <mesh position={[0, 1.0, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[0.68, 0.34, 4]} />
            <meshStandardMaterial color={PAPER_PALETTE.lake} roughness={0.9} />
            <Outlines thickness={0.014} color={INK_OUTLINE} />
          </mesh>
        </group>
        </>
      )}

      {/* === Instanced Cut-Paper Orchard (all 20 fruit trees in 6 draw calls) === */}
      <InstancedOrchard evening={evening} />

      {/* === BACKYARD EASTER EGGS (orbit behind the house to discover!) === */}

      {showGrounds && (
        <>
        {/* 1. Cozy Wooden Dog House on the right side of the Studio (door faces the exterior camera) */}
        <group
          position={[DOGHOUSE_POS[0], -0.28, DOGHOUSE_POS[1]]}
          rotation={[0, DOGHOUSE_YAW, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onInspectProp?.('Over-engineered cedar doghouse. Still loses to the studio floor.', 'doghouse');
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredProp('doghouse');
            onHoverChange?.(true, 'Check the doghouse');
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
        </>
      )}

      {showGrounds && (
        <>
        {/* 3. Hidden Garden Gnome building a birdhouse */}
        <group
          position={[-3.4, -0.28, -5.6]}
          rotation={[0, Math.PI + 0.3, 0]}
          onClick={(e) => {
            e.stopPropagation();
            onInspectProp?.('The garden gnome is building something. Nobody knows what, and nobody dares to ask.', 'gnome');
          }}
          onPointerOver={(e) => {
            e.stopPropagation();
            setHoveredProp('gnome');
            onHoverChange?.(true, 'Check on the gnome');
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setHoveredProp(null);
            onHoverChange?.(false);
          }}
        >
          <HoverGlow active={hoveredProp === 'gnome'} radius={0.85} y={0.05} lightY={0.95} lightDistance={3.2} offset={[0.15, 0.2]} />
          {/* Gnome building himself a birdhouse; waves when you point at him */}
          <Gnome hovered={hoveredProp === 'gnome'} />
        </group>
        </>
      )}

      {/* === Lake, river and distant hills === */}
      {showGrounds && (
        <>
        <Landscape evening={evening} />
        </>
      )}

      {/* === Tracing-paper polytunnel with cut-paper tomatoes and greens === */}
      {showGrounds && (
        <>
        <Polytunnel position={[-8.2, -0.28, -8.6]} evening={evening} />
        </>
      )}

      {/* === Mixed cut-paper forest around the land + sunflower field === */}
      {showGrounds && (
        <>
        <Forest evening={evening} />
        </>
      )}
      {showGrounds && (
        <>
        <SunflowerField position={[16, -0.28, 3.6]} evening={evening} />
        </>
      )}

      {/* === Timber studio (cutaway hides roof + front/right walls when inside) === */}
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
          onHoverChange?.(true, 'Enter the Studio');
        }}
        onPointerOut={(e) => {
          if (!isExterior) return;
          e.stopPropagation();
          setHoveredProp(null);
          onHoverChange?.(false);
        }}
      >
        {/* Timber studio: vertical board cladding, terracotta tile roof with a deep
            front overhang, and a covered terrace on the left. Wall tops sit at y=4.375. */}
        {(() => {
          const isHouseHovered = isExterior && hoveredProp === 'house';
          const outline = {
            thickness: isHouseHovered ? 0.032 : 0.02,
            color: isHouseHovered ? '#F0C869' : INK_OUTLINE,
          };
          const glass = evening ? '#F0C869' : PAPER_PALETTE.lakeLight;
          const frame = PAPER_PALETTE.linen;
          const PITCH = Math.atan(0.6); // ~31°
          const RIDGE_Y = 7.36;
          // Window set into a real opening: four linen cardstock frame bars, see-through glass, mullions, sill.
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
                    <meshStandardMaterial color={frame} roughness={0.92} />
                  </mesh>
                ))}
                <mesh>
                  <planeGeometry args={[w, h]} />
                  <meshStandardMaterial
                    color={evening ? '#F0C869' : PAPER_PALETTE.lakeLight}
                    transparent
                    opacity={evening ? 0.22 : 0.16}
                    roughness={0.12}
                    metalness={0.05}
                    depthWrite={false}
                    side={THREE.DoubleSide}
                  />
                </mesh>
                {mullions && (
                  <>
                    <mesh position={[0, 0, 0.02]}>
                      <boxGeometry args={[0.05, h, 0.04]} />
                      <meshStandardMaterial color={frame} roughness={0.92} />
                    </mesh>
                    <mesh position={[0, 0, 0.02]}>
                      <boxGeometry args={[w, 0.05, 0.04]} />
                      <meshStandardMaterial color={frame} roughness={0.92} />
                    </mesh>
                  </>
                )}
                <mesh position={[0, -h / 2 - 0.12, 0.16]}>
                  <boxGeometry args={[w + 0.35, 0.07, 0.22]} />
                  <meshStandardMaterial color={frame} roughness={0.92} />
                </mesh>
              </group>
            );
          };

          return (
            <>
              {/* Cutaway shell: front wall, right wall, gables & roof lift smoothly away when inside */}
              <group ref={shellRef}>
                {/* Front wall (real openings so you can peek inside) */}
                <group position={[0, 2.15, 4.7]}>
                  <mesh geometry={walls.front} castShadow receiveShadow>
                    <meshStandardMaterial map={house.gable} roughness={0.92} />
                    <Outlines {...outline} />
                  </mesh>
                  {/* Stacked paper-stone foundation plinth + cream linen trim band */}
                  <mesh position={[0, -1.95, 0.05]} receiveShadow>
                    <boxGeometry args={[11.86, 0.56, 0.3]} />
                    <meshStandardMaterial map={paperStoneTex} roughness={0.95} />
                    <Outlines thickness={0.012} color={INK_OUTLINE} />
                  </mesh>
                  <mesh position={[0, -1.65, 0.06]}>
                    <boxGeometry args={[11.92, 0.06, 0.33]} />
                    <meshStandardMaterial color={frame} roughness={0.94} />
                  </mesh>
                  {/* Vertical linen folded-paper corner trim boards */}
                  {[-5.86, 5.86].map((cx) => (
                    <mesh key={cx} position={[cx, 0.28, 0.08]}>
                      <boxGeometry args={[0.14, 3.88, 0.28]} />
                      <meshStandardMaterial color={frame} roughness={0.92} />
                    </mesh>
                  ))}
                  {/* Brand sage paneled paper-craft front door with sun-gold handle */}
                  <mesh position={[-0.6, -0.92, 0.02]} castShadow>
                    <boxGeometry args={[1.32, 2.42, 0.08]} />
                    <meshStandardMaterial map={doorTex} roughness={0.9} />
                    <Outlines thickness={0.018} color={INK_OUTLINE} />
                  </mesh>
                  <mesh position={[-0.12, -0.95, 0.09]}>
                    <sphereGeometry args={[0.06, 10, 8]} />
                    <meshStandardMaterial color={PAPER_PALETTE.sunLight} roughness={0.45} metalness={0.2} />
                  </mesh>
                  <Window position={[-3.5, -0.1, 0]} size={[2.0, 1.35]} />
                  <Window position={[2.9, -0.1, 0]} size={[2.2, 1.35]} />
                  <Window position={[4.75, -0.1, 0]} size={[0.7, 1.35]} mullions={false} />
                </group>

                {/* Right wall with a big sliding glass door */}
                <group position={[5.78, 2.15, 0]} rotation={[0, Math.PI / 2, 0]}>
                  <mesh geometry={walls.right} castShadow receiveShadow>
                    <meshStandardMaterial map={house.gable} roughness={0.92} />
                    <Outlines {...outline} />
                  </mesh>
                  <mesh position={[0.225, -1.95, 0.05]} receiveShadow>
                    <boxGeometry args={[9.45, 0.56, 0.3]} />
                    <meshStandardMaterial map={paperStoneTex} roughness={0.95} />
                    <Outlines thickness={0.012} color={INK_OUTLINE} />
                  </mesh>
                  <mesh position={[0.225, -1.65, 0.06]}>
                    <boxGeometry args={[9.5, 0.06, 0.33]} />
                    <meshStandardMaterial color={frame} roughness={0.94} />
                  </mesh>
                  {/* Sliding bay door: two glass leaves, one slid half open */}
                  <Window position={[-0.6, -0.55, 0]} size={[3.4, 2.4]} mullions={false} />
                  <mesh position={[-0.6, -0.55, 0.03]}>
                    <boxGeometry args={[0.07, 2.4, 0.05]} />
                    <meshStandardMaterial color={frame} roughness={0.92} />
                  </mesh>
                  <mesh position={[-0.6, -1.86, 0.32]} receiveShadow>
                    <boxGeometry args={[3.8, 0.12, 0.7]} />
                    <meshStandardMaterial map={paperWoodWalnut} roughness={0.92} />
                    <Outlines thickness={0.012} color={INK_OUTLINE} />
                  </mesh>
                  <Window position={[3.05, -0.1, 0]} size={[1.4, 1.35]} />
                </group>

                {/* Gable ends (craft-paper timber triangles, ridge along x) */}
                {[-6.02, 5.66].map((x) => (
                  <mesh
                    key={x}
                    geometry={gableGeom}
                    position={[x, 4.375, 0]}
                    rotation={[0, Math.PI / 2, 0]}
                    castShadow
                  >
                    <meshStandardMaterial map={house.gable} roughness={0.92} />
                    <Outlines {...outline} />
                  </mesh>
                ))}

                {/* Front roof slope: scalloped cut-paper terracotta shingles + cream eave trim */}
                <group position={[0, RIDGE_Y - 3.05 * 0.6, 3.05]} rotation={[PITCH, 0, 0]}>
                  <mesh castShadow receiveShadow>
                    <boxGeometry args={[12.5, 0.2, 7.12]} />
                    <meshStandardMaterial map={house.roofFront} roughness={0.92} />
                    <Outlines {...outline} />
                  </mesh>
                  {/* Rooftop solar array (2 x 5 panels) on aluminium rails, upper part of the slope.
                      Rails sit 4 mm+ above the tiles and panels above the rails: no coplanar faces. */}
                  <StaticInstanced instances={ROOF_PV_RAIL_INSTANCES}>
                    <boxGeometry args={[8.95, 0.05, 0.06]} />
                    <meshStandardMaterial color="#b9bec4" roughness={0.5} metalness={0.4} />
                  </StaticInstanced>
                  <StaticInstanced instances={ROOF_PV_PANEL_INSTANCES} castShadow receiveShadow>
                    <boxGeometry args={[1.7, 0.05, 1.02]} />
                    <meshStandardMaterial map={paperSolarTex} roughness={0.55} metalness={0.12} />
                  </StaticInstanced>
                  {/* Cream linen cut-paper fascia board along the eave */}
                  <mesh position={[0, -0.06, 3.56]}>
                    <boxGeometry args={[12.56, 0.24, 0.08]} />
                    <meshStandardMaterial color={frame} roughness={0.92} />
                    <Outlines thickness={0.012} color={INK_OUTLINE} />
                  </mesh>
                </group>

                {/* Back roof slope */}
                <group position={[0, RIDGE_Y - 2.65 * 0.6, -2.65]} rotation={[-PITCH, 0, 0]}>
                  <mesh castShadow receiveShadow>
                    <boxGeometry args={[12.5, 0.2, 6.18]} />
                    <meshStandardMaterial map={house.roofBack} roughness={0.92} />
                    <Outlines {...outline} />
                  </mesh>
                </group>

                {/* Brand terracotta ridge cap */}
                <mesh position={[0, RIDGE_Y + 0.1, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
                  <cylinderGeometry args={[0.13, 0.13, 12.56, 10]} />
                  <meshStandardMaterial color={PAPER_PALETTE.terracottaDeep} roughness={0.9} />
                  <Outlines thickness={0.014} color={INK_OUTLINE} />
                </mesh>

                {/* Brand terracotta & linen craft-paper brick chimney */}
                <mesh position={[2.4, 7.4, -1.2]} castShadow>
                  <boxGeometry args={[0.8, 1.9, 0.8]} />
                  <meshStandardMaterial map={brickTex} roughness={0.92} />
                  <Outlines thickness={0.02} color={INK_OUTLINE} />
                </mesh>
                <mesh position={[2.4, 8.4, -1.2]}>
                  <boxGeometry args={[0.98, 0.14, 0.98]} />
                  <meshStandardMaterial color={frame} roughness={0.92} />
                  <Outlines thickness={0.014} color={INK_OUTLINE} />
                </mesh>
              </group>

              {/* Permanent exterior structure: front doorstep, left & back walls, and covered terrace */}
              {/* Front doorstep: click to switch between exterior and studio.
                  Box spans y = -0.28..-0.10 (6 mm above cream mat, 20 mm below wall plinth)
                  and z = 4.78..5.52 (80 mm clear of Studio floor slab, 20 mm clear of walkway). */}
              <group position={[-0.6, -0.19, 5.15]}>
                <mesh position={[0, -0.096, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                  <planeGeometry args={[2.06, 0.82]} />
                  <meshStandardMaterial color={evening ? '#626D76' : frame} roughness={0.96} />
                </mesh>
                <mesh
                  castShadow
                  receiveShadow
                  onClick={(e) => {
                    e.stopPropagation();
                    if (isExterior) onEnterHouse();
                    else onExitHouse();
                    setHoveredProp(null);
                    onHoverChange?.(false);
                  }}
                  onPointerOver={(e) => {
                    e.stopPropagation();
                    setHoveredProp('door');
                    onHoverChange?.(true, isExterior ? 'Enter the Studio' : 'Step outside');
                  }}
                  onPointerOut={(e) => {
                    e.stopPropagation();
                    setHoveredProp(null);
                    onHoverChange?.(false);
                  }}
                >
                  <boxGeometry args={[1.9, 0.18, 0.74]} />
                  <meshStandardMaterial
                    map={paperStoneTex}
                    color={hoveredProp === 'door' ? '#F8F3EA' : '#EDE4D4'}
                    roughness={0.92}
                  />
                  <Outlines
                    thickness={hoveredProp === 'door' ? 0.032 : 0.014}
                    color={hoveredProp === 'door' ? '#F0C869' : INK_OUTLINE}
                  />
                </mesh>
              </group>

              {/* Left wall (behind the terrace) */}
              <group position={[-5.9, 2.15, 0]}>
                <mesh position={[0, 0, -0.12]} castShadow receiveShadow>
                  <boxGeometry args={[0.24, 4.45, 9.4]} />
                  <meshStandardMaterial map={house.side} roughness={0.92} />
                  <Outlines {...outline} />
                </mesh>
                <Window position={[-0.135, -0.1, 0.6]} size={[1.9, 1.35]} rotationY={-Math.PI / 2} />
                {/* Terrace door */}
                <mesh position={[-0.13, -0.92, -2.2]}>
                  <boxGeometry args={[0.06, 2.42, 1.3]} />
                  <meshStandardMaterial color={glass} roughness={0.35} />
                  <Outlines thickness={0.018} color={INK_OUTLINE} />
                </mesh>
              </group>

              {/* Back wall */}
              <mesh position={[-0.01, 2.15, -4.86]} castShadow receiveShadow>
                <boxGeometry args={[11.78, 4.45, 0.24]} />
                <meshStandardMaterial map={house.front} roughness={0.92} />
                <Outlines {...outline} />
              </mesh>

              {/* === Covered craft-paper terrace on the left === */}
              <group position={[-7.75, 0, 0.7]}>
                {/* Cream linen ground mat under deck */}
                <mesh position={[0, -0.275, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
                  <planeGeometry args={[3.9, 9.0]} />
                  <meshStandardMaterial color={evening ? '#626D76' : frame} roughness={0.96} />
                </mesh>
                {/* Plank deck */}
                <mesh position={[0, -0.16, 0]} receiveShadow castShadow>
                  <boxGeometry args={[3.7, 0.24, 8.8]} />
                  <meshStandardMaterial map={paperWoodHoney} roughness={0.9} />
                  <Outlines thickness={0.016} color={INK_OUTLINE} />
                </mesh>
                <StaticInstanced instances={TERRACE_SEAM_INSTANCES}>
                  <boxGeometry args={[0.025, 0.01, 8.76]} />
                  <meshStandardMaterial color={PAPER_PALETTE.walnutDeep} roughness={0.92} />
                </StaticInstanced>
                {/* Posts + beam */}
                {[-4.15, 0, 4.15].map((z) => (
                  <mesh key={z} position={[-1.65, 1.5, z]} castShadow>
                    <boxGeometry args={[0.2, 3.1, 0.2]} />
                    <meshStandardMaterial map={paperWoodWalnut} roughness={0.92} />
                    <Outlines thickness={0.014} color={INK_OUTLINE} />
                  </mesh>
                ))}
                <mesh position={[-1.65, 3.1, 0]} castShadow>
                  <boxGeometry args={[0.24, 0.24, 8.9]} />
                  <meshStandardMaterial map={paperWoodWalnut} roughness={0.92} />
                  <Outlines thickness={0.012} color={INK_OUTLINE} />
                </mesh>
                {/* Lean-to cut-paper terracotta roof, sloping down away from the house */}
                <group position={[0.1, 3.62, 0]} rotation={[0, 0, Math.atan(0.24)]}>
                  <mesh castShadow receiveShadow>
                    <boxGeometry args={[4.1, 0.16, 9.2]} />
                    <meshStandardMaterial map={house.roofTerrace} roughness={0.92} />
                    <Outlines {...outline} />
                  </mesh>
                </group>
                {/* Table, two chairs and a planter */}
                <mesh position={[0.1, 0.42, 0.6]} castShadow>
                  <cylinderGeometry args={[0.55, 0.55, 0.07, 16]} />
                  <meshStandardMaterial map={paperWoodHoney} roughness={0.9} />
                  <Outlines thickness={0.012} color={INK_OUTLINE} />
                </mesh>
                <mesh position={[0.1, 0.18, 0.6]}>
                  <cylinderGeometry args={[0.06, 0.08, 0.46, 8]} />
                  <meshStandardMaterial color={PAPER_PALETTE.walnutDeep} roughness={0.92} />
                </mesh>
                {[-0.4, 1.6].map((z) => (
                  <group key={z} position={[0.1, 0, z]}>
                    <mesh position={[0, 0.26, 0]} castShadow>
                      <boxGeometry args={[0.5, 0.06, 0.5]} />
                      <meshStandardMaterial map={paperWoodHoney} roughness={0.9} />
                    </mesh>
                    <mesh position={[0, 0.55, z < 0.6 ? -0.23 : 0.23]}>
                      <boxGeometry args={[0.5, 0.55, 0.05]} />
                      <meshStandardMaterial map={paperWoodHoney} roughness={0.9} />
                    </mesh>
                  </group>
                ))}
                <mesh position={[-1.2, 0.25, -3.5]} castShadow>
                  <cylinderGeometry args={[0.32, 0.26, 0.5, 10]} />
                  <meshStandardMaterial color={PAPER_PALETTE.terracotta} roughness={0.9} />
                  <Outlines thickness={0.012} color={INK_OUTLINE} />
                </mesh>
                <group position={[-1.2, 0.78, -3.5]} rotation={[0, 0.75, 0]}>
                  <mesh position={[0, 0, -0.05]} castShadow>
                    <planeGeometry args={[0.88, 0.88]} />
                    <meshStandardMaterial
                      map={bushTex.sage}
                      color={evening ? '#8496a4' : '#ffffff'}
                      alphaTest={0.45}
                      roughness={0.92}
                      side={THREE.DoubleSide}
                    />
                  </mesh>
                  <mesh position={[0.04, 0.04, 0.08]} rotation={[0, 0.4, 0]} castShadow>
                    <planeGeometry args={[0.74, 0.74]} />
                    <meshStandardMaterial
                      map={bushTex.sage}
                      color={evening ? '#8496a4' : '#ffffff'}
                      alphaTest={0.45}
                      roughness={0.92}
                      side={THREE.DoubleSide}
                    />
                  </mesh>
                </group>
              </group>
            </>
          );
        })()}
      </group>
    </group>
  );
}
