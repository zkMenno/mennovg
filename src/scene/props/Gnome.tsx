import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { getToonGradient, INK_OUTLINE } from '../toon';

const SKIN = '#f2cca8';
const BEARD = '#f7f4ec';
const TUNIC = '#4f7c52';
const HAT = '#cf483b';
const LEATHER = '#5a3b26';
const WOOD = '#b38252';
const WOOD_DARK = '#8a5a36';

/**
 * Backyard garden gnome building himself a birdhouse on a tree stump.
 * Idle: taps a nail into a plank with his hammer. Hovered: stops, faces you and waves.
 */
export function Gnome({ hovered }: { hovered: boolean }) {
  const grad = useMemo(() => getToonGradient(), []);
  const hammerArm = useRef<THREE.Group>(null);
  const waveArm = useRef<THREE.Group>(null);
  const body = useRef<THREE.Group>(null);
  const plank = useRef<THREE.Group>(null);
  const wave = useRef(0); // 0 = working, 1 = waving (smoothed)

  useFrame(({ clock }, delta) => {
    const t = clock.getElapsedTime();
    const k = 1 - Math.exp(-delta * 7);
    wave.current += ((hovered ? 1 : 0) - wave.current) * k;
    const w = wave.current;

    // Hammer: slow lift, quick strike. Rests on the plank while waving.
    const p = (t * 1.35) % 1;
    const lift = p < 0.72 ? Math.sin((p / 0.72) * Math.PI * 0.5) : 1 - (p - 0.72) / 0.28;
    const strike = 1 - w;
    if (hammerArm.current) hammerArm.current.rotation.x = -1.1 - 1.25 * lift * strike;

    // Tiny plank jolt on impact.
    if (plank.current) {
      const hit = p > 0.93 ? (1 - (p - 0.93) / 0.07) * strike : 0;
      plank.current.position.y = 0.215 - hit * 0.012;
    }

    // Wave: left arm swings up and out, waggling.
    if (waveArm.current) {
      waveArm.current.rotation.z = -0.15 - w * (2.45 + Math.sin(t * 10) * 0.3);
      waveArm.current.rotation.x = -0.25 * (1 - w);
    }

    // Straightens up from the work and turns a little towards the visitor.
    if (body.current) {
      body.current.rotation.x = 0.12 * (1 - w);
      body.current.rotation.y = w * -0.45;
      body.current.position.y = Math.abs(Math.sin(t * 2.7)) * 0.01 * (1 - w);
    }
  });

  const outline = {
    thickness: hovered ? 0.025 : 0.012,
    color: hovered ? '#ffe29a' : INK_OUTLINE,
  };
  const toon = (color: string) => <meshToonMaterial color={color} gradientMap={grad} />;

  return (
    <group>
      {/* Boots */}
      {[-0.075, 0.075].map((x) => (
        <mesh key={x} position={[x, 0.045, 0.03]} castShadow>
          <boxGeometry args={[0.1, 0.09, 0.17]} />
          {toon(LEATHER)}
        </mesh>
      ))}

      <group ref={body}>
        {/* Tunic */}
        <mesh position={[0, 0.27, 0]} castShadow>
          <cylinderGeometry args={[0.13, 0.19, 0.38, 12]} />
          {toon(TUNIC)}
          <Outlines {...outline} />
        </mesh>
        {/* Belt + brass buckle */}
        <mesh position={[0, 0.23, 0]}>
          <cylinderGeometry args={[0.172, 0.175, 0.045, 14]} />
          {toon(LEATHER)}
        </mesh>
        <mesh position={[0, 0.23, 0.172]}>
          <boxGeometry args={[0.06, 0.05, 0.015]} />
          {toon('#e0b04a')}
        </mesh>

        {/* Head */}
        <mesh position={[0, 0.54, 0]} castShadow>
          <sphereGeometry args={[0.11, 14, 12]} />
          {toon(SKIN)}
        </mesh>
        {/* Rosy nose */}
        <mesh position={[0, 0.535, 0.108]}>
          <sphereGeometry args={[0.035, 10, 8]} />
          {toon('#e59a80')}
        </mesh>
        {/* Eyes */}
        {[-0.042, 0.042].map((x) => (
          <mesh key={x} position={[x, 0.575, 0.094]}>
            <sphereGeometry args={[0.014, 8, 6]} />
            <meshBasicMaterial color="#2b211b" />
          </mesh>
        ))}
        {/* Moustache + long beard */}
        <mesh position={[0, 0.505, 0.095]} scale={[1.5, 0.6, 0.7]}>
          <sphereGeometry args={[0.05, 10, 8]} />
          {toon(BEARD)}
        </mesh>
        <mesh position={[0, 0.39, 0.085]} rotation={[Math.PI + 0.25, 0, 0]} castShadow>
          <coneGeometry args={[0.105, 0.3, 10]} />
          {toon(BEARD)}
          <Outlines thickness={0.008} color={INK_OUTLINE} />
        </mesh>

        {/* Pointy hat with a floppy tip */}
        <mesh position={[0, 0.79, -0.02]} rotation={[-0.18, 0, 0.06]} castShadow>
          <coneGeometry args={[0.135, 0.42, 12]} />
          {toon(HAT)}
          <Outlines {...outline} />
        </mesh>
        <mesh position={[0, 0.6, 0]}>
          <torusGeometry args={[0.118, 0.022, 6, 16]} />
          {toon('#b23a2f')}
        </mesh>

        {/* Hammer arm (right) */}
        <group ref={hammerArm} position={[0.15, 0.42, 0.04]}>
          <mesh position={[0, -0.12, 0]} castShadow>
            <capsuleGeometry args={[0.035, 0.16, 4, 8]} />
            {toon(TUNIC)}
          </mesh>
          <mesh position={[0, -0.24, 0]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            {toon(SKIN)}
          </mesh>
          {/* Hammer: handle continues the arm, head across it */}
          <mesh position={[0, -0.33, 0]}>
            <cylinderGeometry args={[0.012, 0.014, 0.17, 6]} />
            {toon(WOOD)}
          </mesh>
          <mesh position={[0, -0.415, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <boxGeometry args={[0.04, 0.1, 0.04]} />
            {toon('#6f7378')}
          </mesh>
        </group>

        {/* Waving arm (left) */}
        <group ref={waveArm} position={[-0.15, 0.42, 0.02]}>
          <mesh position={[0, -0.12, 0]} castShadow>
            <capsuleGeometry args={[0.035, 0.16, 4, 8]} />
            {toon(TUNIC)}
          </mesh>
          <mesh position={[0, -0.24, 0]}>
            <sphereGeometry args={[0.042, 8, 8]} />
            {toon(SKIN)}
          </mesh>
        </group>
      </group>

      {/* Work stump with the plank he's nailing */}
      <group position={[0.06, 0, 0.44]}>
        <mesh position={[0, 0.1, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.17, 0.2, 0.2, 12]} />
          {toon(WOOD_DARK)}
          <Outlines thickness={0.01} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0, 0.2015, 0]}>
          <cylinderGeometry args={[0.16, 0.16, 0.005, 12]} />
          {toon('#d9b27c')}
        </mesh>
        <group ref={plank} position={[0, 0.215, 0]} rotation={[0, 0.3, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.28, 0.022, 0.11]} />
            {toon(WOOD)}
          </mesh>
          <mesh position={[0.05, 0.02, 0]}>
            <cylinderGeometry args={[0.006, 0.006, 0.03, 5]} />
            {toon('#8d9196')}
          </mesh>
        </group>
      </group>

      {/* Half-built birdhouse beside him: walls up, one roof panel on, the other leaning */}
      <group position={[0.42, 0, 0.18]} rotation={[0, -0.5, 0]}>
        <mesh position={[0, 0.11, 0]} castShadow>
          <boxGeometry args={[0.18, 0.22, 0.16]} />
          {toon(WOOD)}
          <Outlines thickness={0.008} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0, 0.13, 0.0815]}>
          <circleGeometry args={[0.03, 12]} />
          <meshBasicMaterial color="#2b211b" />
        </mesh>
        <mesh position={[-0.05, 0.26, 0]} rotation={[0, 0, 0.65]} castShadow>
          <boxGeometry args={[0.14, 0.018, 0.2]} />
          {toon(HAT)}
        </mesh>
        <mesh position={[0.17, 0.08, 0.02]} rotation={[0, 0.2, -1.2]} castShadow>
          <boxGeometry args={[0.14, 0.018, 0.2]} />
          {toon(HAT)}
        </mesh>
      </group>
    </group>
  );
}
