import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { createSunbeamTexture } from './textures';
import { createPaperVineTexture, prefersReducedMotion } from './paperCraft';
import { duskFade, timeState } from './timeOfDay';
import { getToonGradient, INK_OUTLINE } from './toon';
import type { SceneIconName } from '../components/SceneIcon';
import { nextPropLine } from '../data/propLines';

interface AtmosphereProps {
  evening: boolean;
  showInteriorProps: boolean;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string, icon?: SceneIconName) => void;
}

const VINE_ANCHORS: [number, number, number, number][] = [
  [-4.45, 4.02, -4.28, 0.92],
  [-5.32, 4.02, -1.35, 0.85],
  [-5.32, 4.02, 2.55, 0.95],
];

const TRACK_SPOT_X = [-4.0, -2.0, 0.0, 2.0, 4.0];

/**
 * Dreamy Ghibli + Solarpunk studio atmosphere + Rural Wind Turbines + Clickable Studio Cat:
 * - Three 3-blade wind turbines turning slowly on the far horizon hills
 * - Feathered golden sunbeam shafts slanting through the left window (fade out at dusk)
 * - Blinking fireflies in the garden (emerge gently after twilight, 1 instanced draw call)
 * - Trimmed Solarpunk trailing vines along the timber corner beams
 * - Warm studio track spotlight lenses along the back ceiling rail (smooth dusk fade-in, 1 instanced draw call)
 * - Interactive sleeping orange cat on the studio cabinet felt pad (click to pet!)
 */
export function Atmosphere({
  evening,
  showInteriorProps,
  onHoverChange,
  onInspectProp,
}: AtmosphereProps) {
  const grad = useMemo(() => getToonGradient(), []);
  const vineTex = useMemo(() => createPaperVineTexture(), []);
  const sunbeamTex = useMemo(() => createSunbeamTexture(), []);
  const reducedMotion = useMemo(() => prefersReducedMotion(), []);

  const firefliesRef = useRef<THREE.InstancedMesh>(null);
  const bulbsRef = useRef<THREE.InstancedMesh>(null);
  const bulbsMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const sunbeamMat0 = useRef<THREE.MeshBasicMaterial>(null);
  const sunbeamMat1 = useRef<THREE.MeshBasicMaterial>(null);
  const sunbeamGroupRef = useRef<THREE.Group>(null);
  const catRef = useRef<THREE.Group>(null);

  const [catHovered, setCatHovered] = useState(false);
  const [catPurrUntil, setCatPurrUntil] = useState(0);

  // Fireflies live outdoors, never inside the house or over the terrace.
  const motes = useMemo(() => {
    const out: { x: number; y: number; z: number; speed: number; phase: number; size: number }[] = [];
    for (let i = 0; out.length < 30 && i < 400; i++) {
      const x = ((i * 4.37) % 24) - 12;
      const z = ((i * 3.91) % 22) - 9;
      if (x > -10.0 && x < 6.6 && z > -5.6 && z < 5.6) continue;
      out.push({
        x,
        z,
        y: 0.35 + ((i * 1.13) % 1.9),
        speed: 0.35 + (i % 5) * 0.12,
        phase: i * 1.7,
        size: 0.032 + (i % 3) * 0.012,
      });
    }
    return out;
  }, []);

  const dummy = useMemo(() => new THREE.Object3D(), []);

  // Populate instanced studio track spotlight lenses once (aligned to Room.tsx track cans)
  useLayoutEffect(() => {
    const mesh = bulbsRef.current;
    if (!mesh) return;
    TRACK_SPOT_X.forEach((x, i) => {
      dummy.position.set(x, 3.888, -4.272);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [dummy]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const hours = timeState.hours;


    // Smoothly fade sunbeams out as sunset deepens
    const sunbeamVis = 1 - duskFade(hours, 0.15, 0.5);
    if (sunbeamGroupRef.current) sunbeamGroupRef.current.visible = sunbeamVis > 0.01;
    if (sunbeamMat0.current) sunbeamMat0.current.opacity = 0.42 * sunbeamVis;
    if (sunbeamMat1.current) sunbeamMat1.current.opacity = 0.28 * sunbeamVis;

    // Studio track spotlights warm up gently mid-dusk
    const stringFade = duskFade(hours, 0.45, 0.78);
    if (bulbsMatRef.current) {
      bulbsMatRef.current.emissiveIntensity = 0.35 + stringFade * 2.25;
    }

    // Fireflies emerge gradually after twilight (scale eases from 0)
    const fireflyFade = duskFade(hours, 0.68, 0.95);
    if (firefliesRef.current) {
      firefliesRef.current.visible = fireflyFade > 0.01;
      if (fireflyFade > 0.01) {
        for (let i = 0; i < motes.length; i++) {
          const m = motes[i];
          const pulse = Math.pow(Math.max(0, Math.sin(t * m.speed * 2.2 + m.phase)), 3);
          const s = m.size * (0.18 + pulse * 1.15) * fireflyFade;
          dummy.position.set(
            m.x + Math.cos(t * m.speed * 0.7 + m.phase) * 0.18,
            m.y + Math.sin(t * m.speed + m.phase) * 0.24,
            m.z,
          );
          dummy.rotation.set(0, 0, 0);
          dummy.scale.setScalar(s);
          dummy.updateMatrix();
          firefliesRef.current.setMatrixAt(i, dummy.matrix);
        }
        firefliesRef.current.instanceMatrix.needsUpdate = true;
      }
    }

    if (catRef.current) {
      const purring = Date.now() < catPurrUntil;
      catRef.current.position.y =
        CAT_BASE_Y + (purring ? Math.abs(Math.sin(t * 9)) * 0.055 : Math.sin(t * 1.6) * 0.008);
    }
  });

  const isPurring = Date.now() < catPurrUntil;

  return (
    <group>
      {/* === Three wind turbines dotted along the far horizon, between the first and second paper hill bands === */}
      {TURBINES.map((t) => (
        <WindTurbine key={t.x} {...t} evening={evening} grad={grad} reducedMotion={reducedMotion} />
      ))}

      {/* === Feathered Golden Sunbeam Shafts Slanting Through the Left Window (fade out smoothly at dusk) === */}
      <group ref={sunbeamGroupRef} position={[-2.85, 1.4, 0.6]} rotation={[0, 0, -0.58]}>
        <mesh>
          <planeGeometry args={[2.5, 4.6]} />
          <meshBasicMaterial
            ref={sunbeamMat0}
            map={sunbeamTex}
            color="#fff4cc"
            transparent
            opacity={0.42}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
        <mesh position={[0.18, 0.05, 0.28]} rotation={[0, 0.22, 0]}>
          <planeGeometry args={[1.9, 4.4]} />
          <meshBasicMaterial
            ref={sunbeamMat1}
            map={sunbeamTex}
            color="#ffeeb8"
            transparent
            opacity={0.28}
            depthWrite={false}
            blending={THREE.AdditiveBlending}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* === Evening fireflies (garden only, emerge gently after twilight, 1 draw call) === */}
      <instancedMesh
        ref={firefliesRef}
        args={[undefined, undefined, motes.length]}
        visible={false}
        frustumCulled={false}
      >
        <sphereGeometry args={[1, 6, 6]} />
        <meshBasicMaterial color="#e8fa84" toneMapped={false} />
      </instancedMesh>

      {/* === Trimmed Cut-Paper Trailing Vines on the Timber Corner Beams === */}
      {VINE_ANCHORS.map(([ax, ay, az, len], i) => {
        const onLeftBeam = ax < -4.5;
        return (
          <mesh
            key={i}
            position={[ax, ay - len * 0.45, az]}
            rotation={[0, onLeftBeam ? Math.PI / 2 : 0.12 * (i % 2 ? 1 : -1), 0]}
          >
            <planeGeometry args={[0.48, len]} />
            <meshStandardMaterial
              map={vineTex}
              alphaTest={0.45}
              roughness={0.92}
              side={THREE.DoubleSide}
            />
          </mesh>
        );
      })}

      {/* === Warm Studio Track Spotlight Lenses Along Back Ceiling Rail (1 draw call) === */}
      <instancedMesh ref={bulbsRef} args={[undefined, undefined, TRACK_SPOT_X.length]}>
        <sphereGeometry args={[0.048, 8, 8]} />
        <meshStandardMaterial
          ref={bulbsMatRef}
          color="#fff1c4"
          emissive="#ffbd59"
          emissiveIntensity={0.35}
          toneMapped={!evening}
        />
      </instancedMesh>

      {/* === Interactive sleeping orange cat on a floor cushion under the 3D printer (click to pet!) === */}
      <group
        position={CAT_POS}
        onClick={(e) => {
          if (!showInteriorProps) return;
          e.stopPropagation();
          setCatPurrUntil(Date.now() + 2600);
          onInspectProp?.(nextPropLine('cat'), 'cat');
        }}
        onPointerOver={(e) => {
          if (!showInteriorProps) return;
          e.stopPropagation();
          setCatHovered(true);
          onHoverChange?.(true, 'Pet the cat');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setCatHovered(false);
          onHoverChange?.(false);
        }}
      >
        {/* Round felt cushion, sunk 1 cm into the floor so its base is never coplanar with the floorboards */}
        <mesh position={[0, 0.03, 0]} receiveShadow castShadow>
          <cylinderGeometry args={[0.27, 0.29, 0.08, 20]} />
          <meshToonMaterial color="#8fa37f" gradientMap={grad} />
          <Outlines thickness={0.01} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0, 0.072, 0]}>
          <cylinderGeometry args={[0.21, 0.21, 0.008, 20]} />
          <meshToonMaterial color="#a9b996" gradientMap={grad} />
        </mesh>
        <group ref={catRef} position={[0, CAT_BASE_Y, 0]} rotation={[0, 0.65, 0]}>
          <mesh scale={[1.25, 0.72, 1.0]} castShadow>
            <sphereGeometry args={[0.17, 14, 12]} />
            <meshToonMaterial color="#d97b3b" gradientMap={grad} />
            <Outlines thickness={catHovered ? 0.024 : 0.012} color={catHovered ? '#ffe29a' : INK_OUTLINE} />
          </mesh>
          <mesh position={[0.15, 0.05, 0.07]} castShadow>
            <sphereGeometry args={[0.1, 12, 10]} />
            <meshToonMaterial color="#e08646" gradientMap={grad} />
            <Outlines thickness={catHovered ? 0.02 : 0.01} color={catHovered ? '#ffe29a' : INK_OUTLINE} />
          </mesh>
          <mesh position={[0.17, 0.14, 0.02]} rotation={[0.15, 0, -0.2]}>
            <coneGeometry args={[0.032, 0.075, 4]} />
            <meshToonMaterial color="#d97b3b" gradientMap={grad} />
          </mesh>
          <mesh position={[0.17, 0.14, 0.12]} rotation={[-0.15, 0, -0.2]}>
            <coneGeometry args={[0.032, 0.075, 4]} />
            <meshToonMaterial color="#d97b3b" gradientMap={grad} />
          </mesh>
          <mesh position={[-0.12, 0.01, 0.14]} rotation={[0, 0.5, 0]}>
            <capsuleGeometry args={[0.028, 0.18, 4, 8]} />
            <meshToonMaterial color="#c96b2f" gradientMap={grad} />
          </mesh>
        </group>
        {isPurring && (
          <Html position={[0.42, 0.34, 0.18]} center distanceFactor={9}>
            <div className="prop-bubble">Purr~ ♡</div>
          </Html>
        )}
      </group>
    </group>
  );
}

/** Studio cat: on a floor cushion in front of the 3D printer stand (printer at [4.68, -3.72]). */
const CAT_POS: [number, number, number] = [4.82, 0, -2.6];
/** Cat body centre height when resting on the cushion (cushion top 0.07 + body half-height 0.12). */
const CAT_BASE_Y = 0.19;

/** Horizon turbines at r ≈ 60 m (behind the first hill band at 54 m, so their bases sit "on" the hills). */
const TURBINES = [
  { x: 27, z: -54, scale: 1.45, speed: 0.95, phase: 0 },
  { x: -35, z: -49, scale: 1.6, speed: 0.8, phase: 1.3 },
  { x: -57, z: 18, scale: 1.35, speed: 1.05, phase: 2.6 },
];

function WindTurbine({
  x,
  z,
  scale,
  speed,
  phase,
  evening,
  grad,
  reducedMotion,
}: (typeof TURBINES)[number] & { evening: boolean; grad: THREE.Texture; reducedMotion: boolean }) {
  const blades = useRef<THREE.Group>(null);
  useFrame(({ clock }) => {
    if (blades.current && !reducedMotion) blades.current.rotation.z = -(clock.getElapsedTime() * speed + phase);
  });
  // Rotor (local +z) faces back toward the cottage.
  const yaw = Math.atan2(-x, -z);
  return (
    <group position={[x, 0, z]} rotation={[0, yaw, 0]} scale={scale}>
      <mesh position={[0, 5.2, 0]}>
        <cylinderGeometry args={[0.16, 0.38, 10.4, 10]} />
        <meshToonMaterial color={evening ? '#8c97a8' : '#f5f4f0'} gradientMap={grad} />
      </mesh>
      <mesh position={[0, 10.45, 0.15]}>
        <boxGeometry args={[0.52, 0.46, 1.15]} />
        <meshToonMaterial color={evening ? '#848fa0' : '#efeee9'} gradientMap={grad} />
      </mesh>
      <group ref={blades} position={[0, 10.45, 0.78]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.24, 0.5, 8]} />
          <meshToonMaterial color={evening ? '#919cad' : '#ffffff'} gradientMap={grad} />
        </mesh>
        {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((angle, i) => (
          <group key={i} rotation={[0, 0, angle]}>
            <mesh position={[0, 2.25, 0]}>
              <boxGeometry args={[0.24, 4.4, 0.06]} />
              <meshToonMaterial color={evening ? '#95a0b0' : '#fbfaf6'} gradientMap={grad} />
            </mesh>
          </group>
        ))}
      </group>
    </group>
  );
}
