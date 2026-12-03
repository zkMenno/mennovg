import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html, Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { createFoliageTexture, createSunbeamTexture } from './textures';
import { duskFade, timeState } from './timeOfDay';
import { getToonGradient, INK_OUTLINE } from './toon';

interface AtmosphereProps {
  evening: boolean;
  showInteriorProps: boolean;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string) => void;
}

const VINE_ANCHORS: [number, number, number, number][] = [
  [-3.6, 4.02, -3.88, 1.15],
  [-1.1, 4.02, -3.88, 0.85],
  [1.4, 4.02, -3.88, 1.05],
  [3.8, 4.02, -3.88, 1.25],
  [-4.72, 4.02, -1.6, 0.95],
  [-4.72, 4.02, 2.5, 1.1],
];

/**
 * Dreamy Ghibli + Stray atmosphere + Rural Wind Turbine + Clickable Cat:
 * - Sleek 3-blade wind turbine turning peacefully in the rural background
 * - Feathered golden sunbeam shafts slanting through the left window (fade out at dusk)
 * - Blinking fireflies in the garden (emerge gently after twilight, 1 instanced draw call)
 * - Draped hanging vines across the exposed oak beams (1 instanced draw call)
 * - Warm Edison string lights along the back oak beam (smooth dusk fade-in, 1 instanced draw call)
 * - Interactive sleeping orange cat on the boho pouf (click to pet!)
 */
export function Atmosphere({
  evening,
  showInteriorProps,
  onHoverChange,
  onInspectProp,
}: AtmosphereProps) {
  const grad = useMemo(() => getToonGradient(), []);
  const foliageTex = useMemo(() => createFoliageTexture(), []);
  const sunbeamTex = useMemo(() => createSunbeamTexture(), []);

  const firefliesRef = useRef<THREE.InstancedMesh>(null);
  const vinesRef = useRef<THREE.InstancedMesh>(null);
  const bulbsRef = useRef<THREE.InstancedMesh>(null);
  const bulbsMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const sunbeamMat0 = useRef<THREE.MeshBasicMaterial>(null);
  const sunbeamMat1 = useRef<THREE.MeshBasicMaterial>(null);
  const sunbeamGroupRef = useRef<THREE.Group>(null);
  const turbineBladesRef = useRef<THREE.Group>(null);
  const catRef = useRef<THREE.Group>(null);

  const [catHovered, setCatHovered] = useState(false);
  const [catPurrUntil, setCatPurrUntil] = useState(0);

  // Fireflies live outdoors, never inside the house or over the terrace.
  const motes = useMemo(() => {
    const out: { x: number; y: number; z: number; speed: number; phase: number; size: number }[] = [];
    for (let i = 0; out.length < 30 && i < 400; i++) {
      const x = ((i * 4.37) % 24) - 12;
      const z = ((i * 3.91) % 22) - 9;
      if (x > -9.4 && x < 6 && z > -5.2 && z < 5.2) continue;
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

  // Populate instanced hanging vines once
  useLayoutEffect(() => {
    const mesh = vinesRef.current;
    if (!mesh) return;
    const cA = new THREE.Color('#66a847');
    const cB = new THREE.Color('#8ac457');
    const cC = new THREE.Color('#4f8c3d');
    let idx = 0;
    VINE_ANCHORS.forEach(([ax, ay, az, len], vIdx) => {
      for (let j = 0; j < 6; j++) {
        const dy = -(j * (len / 6));
        const sway = Math.sin(j * 1.1 + vIdx) * 0.08;
        const s = 0.11 - j * 0.008;
        dummy.position.set(ax + sway, ay + dy, az + Math.cos(j + vIdx) * 0.05);
        dummy.rotation.set(0.3, j * 0.9, sway * 2);
        dummy.scale.setScalar(s);
        dummy.updateMatrix();
        mesh.setMatrixAt(idx, dummy.matrix);
        mesh.setColorAt(idx, j % 3 === 0 ? cA : j % 3 === 1 ? cB : cC);
        idx++;
      }
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [dummy]);

  // Populate instanced Edison bulbs once
  useLayoutEffect(() => {
    const mesh = bulbsRef.current;
    if (!mesh) return;
    for (let i = 0; i < 11; i++) {
      const x = -4.2 + i * 0.84;
      const sag = -Math.sin((i / 10) * Math.PI) * 0.24;
      dummy.position.set(x, 3.96 + sag, -3.82);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [dummy]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    const hours = timeState.hours;

    if (turbineBladesRef.current) {
      turbineBladesRef.current.rotation.z = -t * 0.95;
    }

    // Smoothly fade sunbeams out as sunset deepens
    const sunbeamVis = 1 - duskFade(hours, 0.15, 0.5);
    if (sunbeamGroupRef.current) sunbeamGroupRef.current.visible = sunbeamVis > 0.01;
    if (sunbeamMat0.current) sunbeamMat0.current.opacity = 0.42 * sunbeamVis;
    if (sunbeamMat1.current) sunbeamMat1.current.opacity = 0.28 * sunbeamVis;

    // Edison string lights warm up gently mid-dusk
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
        0.42 + (purring ? Math.abs(Math.sin(t * 9)) * 0.055 : Math.sin(t * 1.6) * 0.008);
    }
  });

  const isPurring = Date.now() < catPurrUntil;

  return (
    <group>
      {/* === Modern 3-Blade Wind Turbine in the Rural Background === */}
      <group position={[15.5, 0.1, -21.5]} rotation={[0, -0.45, 0]}>
        <mesh position={[0, 5.2, 0]}>
          <cylinderGeometry args={[0.16, 0.38, 10.4, 10]} />
          <meshToonMaterial color={evening ? '#8c97a8' : '#f5f4f0'} gradientMap={grad} />
        </mesh>
        <mesh position={[0, 10.45, 0.15]}>
          <boxGeometry args={[0.52, 0.46, 1.15]} />
          <meshToonMaterial color={evening ? '#848fa0' : '#efeee9'} gradientMap={grad} />
        </mesh>
        <group ref={turbineBladesRef} position={[0, 10.45, 0.78]}>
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

      {/* === Draped Hanging Vines over the Oak Ceiling Beams (1 draw call) === */}
      <instancedMesh ref={vinesRef} args={[undefined, undefined, VINE_ANCHORS.length * 6]}>
        <dodecahedronGeometry args={[1, 0]} />
        <meshToonMaterial map={foliageTex} color="#ffffff" gradientMap={grad} />
      </instancedMesh>

      {/* === Warm Edison String Lights Draped Along Back Oak Beam (1 draw call) === */}
      <instancedMesh ref={bulbsRef} args={[undefined, undefined, 11]}>
        <sphereGeometry args={[0.042, 8, 8]} />
        <meshStandardMaterial
          ref={bulbsMatRef}
          color="#fff1c4"
          emissive="#ffbd59"
          emissiveIntensity={0.35}
          toneMapped={!evening}
        />
      </instancedMesh>

      {/* === Interactive Sleeping Orange Cat on the Boho Pouf (click to pet!) === */}
      <group
        ref={catRef}
        position={[-1.85, 0.42, 2.6]}
        rotation={[0, 0.65, 0]}
        onClick={(e) => {
          if (!showInteriorProps) return;
          e.stopPropagation();
          setCatPurrUntil(Date.now() + 2600);
          onInspectProp?.('🐱 Purr~ The cat stretches happily on the woven pouf.');
        }}
        onPointerOver={(e) => {
          if (!showInteriorProps) return;
          e.stopPropagation();
          setCatHovered(true);
          onHoverChange?.(true, 'Pet the Cat');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setCatHovered(false);
          onHoverChange?.(false);
        }}
      >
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
        {isPurring && (
          <Html position={[0.1, 0.35, 0]} center distanceFactor={9}>
            <div className="prop-bubble">Purr~ ♡</div>
          </Html>
        )}
      </group>
    </group>
  );
}
