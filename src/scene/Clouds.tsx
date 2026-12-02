import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getToonGradient } from './toon';
import { nightFactor, sunElevation, timeState } from './timeOfDay';

const DAY = new THREE.Color('#ffffff');
const DAY_SHADE = new THREE.Color('#dfe7ef');
const GOLD = new THREE.Color('#ffb58a'); // lit from below at sunrise / sunset
const ROSE = new THREE.Color('#e7a0a8');
const NIGHT = new THREE.Color('#3a4559');

interface CloudDef {
  x: number;
  y: number;
  z: number;
  scale: number;
  speed: number;
  puffs: { p: [number, number, number]; r: number }[];
}

function rand(seed: number): number {
  const x = Math.sin(seed * 91.17 + 17.3) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Drifting cumulus clouds that wrap around the sky. Their colour follows the
 * simulated hour: white by day, gold/rose around sunrise and sunset, slate at night.
 */
export function Clouds() {
  const grad = useMemo(() => getToonGradient(), []);
  const groupRef = useRef<THREE.Group>(null);
  const litMat = useMemo(() => new THREE.MeshToonMaterial({ color: '#ffffff', gradientMap: grad }), [grad]);
  const shadeMat = useMemo(() => new THREE.MeshToonMaterial({ color: '#e8eef4', gradientMap: grad }), [grad]);
  const puffGeo = useMemo(() => new THREE.IcosahedronGeometry(1, 2), []);

  const clouds = useMemo<CloudDef[]>(
    () =>
      Array.from({ length: 16 }).map((_, i) => {
        const count = 4 + Math.floor(rand(i + 3) * 4);
        return {
          x: -70 + rand(i) * 140,
          y: 15 + rand(i + 20) * 9,
          z: -55 + rand(i + 40) * 70,
          scale: 1.4 + rand(i + 60) * 1.8,
          speed: 0.35 + rand(i + 80) * 0.45,
          puffs: Array.from({ length: count }).map((__, j) => ({
            p: [(j - count / 2) * 1.15 + rand(i * 7 + j) * 0.6, rand(i * 11 + j) * 0.7, rand(i * 13 + j) * 1.2 - 0.6],
            r: 0.9 + rand(i * 17 + j) * 0.8,
          })),
        };
      }),
    [],
  );

  const tmp = useMemo(() => new THREE.Color(), []);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const g = groupRef.current;
    if (g) {
      g.children.forEach((child, i) => {
        child.position.x += clouds[i].speed * dt;
        if (child.position.x > 75) child.position.x = -75;
      });
    }

    const h = timeState.hours;
    const t = nightFactor(h);
    // Golden tint peaks right at the horizon crossing; morning leans gold, evening leans rose.
    const golden = Math.max(0, 1 - Math.abs(t - 0.5) * 2.4);
    const evening = h > 12;
    tmp.copy(DAY).lerp(NIGHT, Math.max(0, (t - 0.5) * 2));
    tmp.lerp(evening ? ROSE : GOLD, golden * 0.85);
    litMat.color.copy(tmp);
    shadeMat.color.copy(tmp).lerp(sunElevation(h) > 0 ? DAY_SHADE : NIGHT, 0.35).multiplyScalar(0.9);
  });

  return (
    <group ref={groupRef}>
      {clouds.map((c, i) => (
        <group key={i} position={[c.x, c.y, c.z]} scale={c.scale}>
          {c.puffs.map((puff, j) => (
            <mesh
              key={j}
              geometry={puffGeo}
              material={j % 3 === 2 ? shadeMat : litMat}
              position={puff.p}
              scale={[puff.r * 1.25, puff.r * 0.85, puff.r]}
            />
          ))}
          {/* Flat underside */}
          <mesh geometry={puffGeo} material={shadeMat} position={[0, -0.35, 0]} scale={[c.puffs.length * 0.75, 0.35, 1.1]} />
        </group>
      ))}
    </group>
  );
}
