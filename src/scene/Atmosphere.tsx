import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { getToonGradient, INK_OUTLINE } from './toon';

interface AtmosphereProps {
  evening: boolean;
}

/**
 * Adds the dreamy Ghibli + Stray atmosphere:
 * - Puffy sunlit cumulus clouds drifting across the sky
 * - Gently floating golden dust motes (day) / fireflies (evening)
 * - Draped hanging vines across the exposed oak beams
 * - Warm Edison string lights along the back oak beam
 * - A little orange cat curled up sleeping on the boho pouf
 */
export function Atmosphere({ evening }: AtmosphereProps) {
  const grad = useMemo(() => getToonGradient(), []);
  const cloudsRef = useRef<THREE.Group>(null);
  const motesRef = useRef<THREE.Group>(null);
  const blimpRef = useRef<THREE.Group>(null);
  const rotorRef = useRef<THREE.Group>(null);

  const motes = useMemo(
    () =>
      Array.from({ length: 24 }).map((_, i) => ({
        x: ((i * 2.37) % 12) - 6,
        y: 0.7 + ((i * 1.13) % 3.4),
        z: ((i * 1.91) % 10) - 5,
        speed: 0.45 + (i % 5) * 0.14,
        phase: i * 1.3,
        size: 0.025 + (i % 3) * 0.012,
      })),
    [],
  );

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (cloudsRef.current) {
      cloudsRef.current.position.x = Math.sin(t * 0.05) * 2.2;
    }
    if (blimpRef.current) {
      blimpRef.current.position.y = 11.2 + Math.sin(t * 0.55) * 0.45;
      blimpRef.current.rotation.z = Math.sin(t * 0.35) * 0.04;
    }
    if (rotorRef.current) {
      rotorRef.current.rotation.z = t * 1.8;
    }
    if (motesRef.current) {
      motesRef.current.children.forEach((child, i) => {
        const m = motes[i];
        child.position.y = m.y + Math.sin(t * m.speed + m.phase) * 0.24;
        child.position.x = m.x + Math.cos(t * m.speed * 0.7 + m.phase) * 0.18;
      });
    }
  });

  return (
    <group>
      {/* === Floating Solarpunk Wind-Turbine Blimp (tethered in distant valley) === */}
      <group ref={blimpRef} position={[12.5, 11.2, -19.5]} rotation={[0, -0.55, 0]}>
        {/* Outer inflatable white shroud ring */}
        <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[1.55, 1.35, 2.3, 14, 1, true]} />
          <meshToonMaterial color={evening ? '#8a94a6' : '#f7f2e4'} gradientMap={grad} side={2} />
          <Outlines thickness={0.02} color={INK_OUTLINE} />
        </mesh>
        {/* Stabilizer fins */}
        {[0, Math.PI / 2, Math.PI, (Math.PI * 3) / 2].map((a, i) => (
          <mesh
            key={i}
            position={[Math.cos(a) * 1.55, Math.sin(a) * 1.55, -0.6]}
            rotation={[0, 0, a]}
          >
            <boxGeometry args={[0.55, 0.12, 0.8]} />
            <meshToonMaterial color={evening ? '#7e8899' : '#efe7d2'} gradientMap={grad} />
          </mesh>
        ))}
        {/* Spinning wind-turbine rotor inside the shroud */}
        <group ref={rotorRef} position={[0, 0, 0.2]}>
          <mesh>
            <sphereGeometry args={[0.2, 8, 8]} />
            <meshToonMaterial color="#c46d4e" gradientMap={grad} />
          </mesh>
          {[0, (Math.PI * 2) / 3, (Math.PI * 4) / 3].map((a, i) => (
            <mesh key={i} rotation={[0, 0, a]}>
              <boxGeometry args={[0.14, 2.3, 0.04]} />
              <meshToonMaterial color="#4a4038" gradientMap={grad} />
            </mesh>
          ))}
        </group>
      </group>

      {/* === Soft Sunbeam Shafts Slanting Through the Left Window (Afternoon) === */}
      {!evening && (
        <group position={[-2.9, 1.35, 0.6]} rotation={[0, 0, -0.58]}>
          <mesh>
            <planeGeometry args={[2.6, 4.4]} />
            <meshBasicMaterial
              color="#fff5cf"
              transparent
              opacity={0.08}
              depthWrite={false}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>
      )}
      {/* === Puffy Ghibli Cumulus Clouds === */}
      <group ref={cloudsRef}>
        {[
          { pos: [-12, 13.5, -24], s: 1.5 },
          { pos: [6, 15, -27], s: 1.85 },
          { pos: [20, 12.5, -20], s: 1.35 },
          { pos: [-22, 12, -12], s: 1.4 },
        ].map((c, idx) => (
          <group key={idx} position={c.pos as [number, number, number]} scale={c.s}>
            <mesh>
              <sphereGeometry args={[1.6, 12, 10]} />
              <meshToonMaterial color={evening ? '#3a465e' : '#ffffff'} gradientMap={grad} />
            </mesh>
            <mesh position={[1.4, -0.35, 0.2]}>
              <sphereGeometry args={[1.15, 10, 10]} />
              <meshToonMaterial color={evening ? '#364158' : '#f7fbff'} gradientMap={grad} />
            </mesh>
            <mesh position={[-1.35, -0.4, -0.1]}>
              <sphereGeometry args={[1.1, 10, 10]} />
              <meshToonMaterial color={evening ? '#364158' : '#f7fbff'} gradientMap={grad} />
            </mesh>
          </group>
        ))}
      </group>

      {/* === Floating Sunlit Motes / Evening Fireflies === */}
      <group ref={motesRef}>
        {motes.map((m, i) => (
          <mesh key={i} position={[m.x, m.y, m.z]}>
            <sphereGeometry args={[m.size, 6, 6]} />
            <meshBasicMaterial
              color={evening ? '#ffe07d' : '#fff7cc'}
              transparent
              opacity={evening ? 0.92 : 0.55}
            />
          </mesh>
        ))}
      </group>

      {/* === Draped Hanging Vines over the Oak Ceiling Beams (Stray inspo) === */}
      {[
        [-3.6, 4.02, -3.88, 1.15],
        [-1.1, 4.02, -3.88, 0.85],
        [1.4, 4.02, -3.88, 1.05],
        [3.8, 4.02, -3.88, 1.25],
        [-4.72, 4.02, -1.6, 0.95],
        [-4.72, 4.02, 2.5, 1.1],
      ].map(([x, y, z, len], idx) => (
        <group key={idx} position={[x, y, z]}>
          {Array.from({ length: 6 }).map((_, j) => {
            const dy = -(j * (len / 6));
            const sway = Math.sin(j * 1.1 + idx) * 0.08;
            return (
              <mesh
                key={j}
                position={[sway, dy, Math.cos(j + idx) * 0.05]}
                rotation={[0.3, j * 0.9, sway * 2]}
                castShadow
              >
                <dodecahedronGeometry args={[0.11 - j * 0.008, 0]} />
                <meshToonMaterial
                  color={j % 2 === 0 ? '#69ab49' : '#8ac457'}
                  gradientMap={grad}
                />
              </mesh>
            );
          })}
        </group>
      ))}

      {/* === Warm Edison String Lights Draped Along Back Oak Beam === */}
      <group position={[0, 3.96, -3.82]}>
        {Array.from({ length: 11 }).map((_, i) => {
          const x = -4.2 + i * 0.84;
          const sag = -Math.sin((i / 10) * Math.PI) * 0.24;
          return (
            <mesh key={i} position={[x, sag, 0]}>
              <sphereGeometry args={[0.042, 8, 8]} />
              <meshStandardMaterial
                color="#fff1c4"
                emissive="#ffbd59"
                emissiveIntensity={evening ? 2.6 : 0.45}
              />
            </mesh>
          );
        })}
      </group>

      {/* === Sleeping Orange Cat curled up on the Boho Pouf (Stray nod!) === */}
      <group position={[-1.85, 0.42, 2.6]} rotation={[0, 0.65, 0]}>
        {/* Curled warm ginger body */}
        <mesh scale={[1.25, 0.72, 1.0]} castShadow>
          <sphereGeometry args={[0.17, 14, 12]} />
          <meshToonMaterial color="#d97b3b" gradientMap={grad} />
          <Outlines thickness={0.012} color={INK_OUTLINE} />
        </mesh>
        {/* Head resting on paws */}
        <mesh position={[0.15, 0.05, 0.07]} castShadow>
          <sphereGeometry args={[0.1, 12, 10]} />
          <meshToonMaterial color="#e08646" gradientMap={grad} />
          <Outlines thickness={0.01} color={INK_OUTLINE} />
        </mesh>
        {/* Pointy cat ears */}
        <mesh position={[0.17, 0.14, 0.02]} rotation={[0.15, 0, -0.2]}>
          <coneGeometry args={[0.032, 0.075, 4]} />
          <meshToonMaterial color="#d97b3b" gradientMap={grad} />
        </mesh>
        <mesh position={[0.17, 0.14, 0.12]} rotation={[-0.15, 0, -0.2]}>
          <coneGeometry args={[0.032, 0.075, 4]} />
          <meshToonMaterial color="#d97b3b" gradientMap={grad} />
        </mesh>
        {/* Curled tail */}
        <mesh position={[-0.12, 0.01, 0.14]} rotation={[0, 0.5, 0]} castShadow>
          <capsuleGeometry args={[0.028, 0.18, 4, 8]} />
          <meshToonMaterial color="#c96b2f" gradientMap={grad} />
        </mesh>
      </group>
    </group>
  );
}
