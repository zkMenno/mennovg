import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { getToonGradient } from './toon';
import { nightFactor, sunElevation, timeState } from './timeOfDay';

const DAY = new THREE.Color('#fffef8');
const DAY_SHADE = new THREE.Color('#cfdcf0'); // soft Ghibli periwinkle cloud shadow
const GOLD = new THREE.Color('#ffba7d'); // lit from below at sunrise / sunset
const ROSE = new THREE.Color('#ee9ea6');
const NIGHT = new THREE.Color('#344057');

interface PuffInstance {
  cloudIdx: number;
  localPos: [number, number, number];
  scale: [number, number, number];
}

interface CloudState {
  x: number;
  y: number;
  z: number;
  scale: number;
  speed: number;
}

function rand(seed: number): number {
  const x = Math.sin(seed * 91.17 + 17.3) * 43758.5453;
  return x - Math.floor(x);
}

/**
 * Drifting Studio Ghibli cumulus clouds rendered as 2 InstancedMeshes (lit + shaded)
 * instead of 100+ separate meshes. Colour follows the simulated hour: creamy white
 * with periwinkle undersides by day, gold/rose at sunrise & sunset, slate at night.
 */
export function Clouds() {
  const grad = useMemo(() => getToonGradient(), []);
  const litRef = useRef<THREE.InstancedMesh>(null);
  const shadeRef = useRef<THREE.InstancedMesh>(null);

  const litMat = useMemo(() => new THREE.MeshToonMaterial({ color: '#fffef8', gradientMap: grad }), [grad]);
  const shadeMat = useMemo(() => new THREE.MeshToonMaterial({ color: '#dce6f5', gradientMap: grad }), [grad]);
  const puffGeo = useMemo(() => new THREE.IcosahedronGeometry(1, 2), []);

  const { clouds, litPuffs, shadePuffs } = useMemo(() => {
    const clouds: CloudState[] = [];
    const litPuffs: PuffInstance[] = [];
    const shadePuffs: PuffInstance[] = [];

    for (let i = 0; i < 16; i++) {
      const count = 4 + Math.floor(rand(i + 3) * 4);
      const c: CloudState = {
        x: -70 + rand(i) * 140,
        y: 15 + rand(i + 20) * 9,
        z: -55 + rand(i + 40) * 70,
        scale: 1.4 + rand(i + 60) * 1.8,
        speed: 0.35 + rand(i + 80) * 0.45,
      };
      clouds.push(c);

      for (let j = 0; j < count; j++) {
        const r = 0.9 + rand(i * 17 + j) * 0.8;
        const puff: PuffInstance = {
          cloudIdx: i,
          localPos: [
            (j - count / 2) * 1.15 + rand(i * 7 + j) * 0.6,
            rand(i * 11 + j) * 0.7,
            rand(i * 13 + j) * 1.2 - 0.6,
          ],
          scale: [r * 1.25 * c.scale, r * 0.85 * c.scale, r * c.scale],
        };
        if (j % 3 === 2) shadePuffs.push(puff);
        else litPuffs.push(puff);
      }

      // Flat shaded underside for each cumulus cloud
      shadePuffs.push({
        cloudIdx: i,
        localPos: [0, -0.35, 0],
        scale: [count * 0.75 * c.scale, 0.35 * c.scale, 1.1 * c.scale],
      });
    }

    return { clouds, litPuffs, shadePuffs };
  }, []);

  const tmpColor = useMemo(() => new THREE.Color(), []);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const lastHourRef = useRef(Number.NaN);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    for (let i = 0; i < clouds.length; i++) {
      clouds[i].x += clouds[i].speed * dt;
      if (clouds[i].x > 75) clouds[i].x = -75;
    }

    if (litRef.current) {
      for (let i = 0; i < litPuffs.length; i++) {
        const p = litPuffs[i];
        const c = clouds[p.cloudIdx];
        dummy.position.set(
          c.x + p.localPos[0] * c.scale,
          c.y + p.localPos[1] * c.scale,
          c.z + p.localPos[2] * c.scale,
        );
        dummy.scale.set(p.scale[0], p.scale[1], p.scale[2]);
        dummy.updateMatrix();
        litRef.current.setMatrixAt(i, dummy.matrix);
      }
      litRef.current.instanceMatrix.needsUpdate = true;
    }

    if (shadeRef.current) {
      for (let i = 0; i < shadePuffs.length; i++) {
        const p = shadePuffs[i];
        const c = clouds[p.cloudIdx];
        dummy.position.set(
          c.x + p.localPos[0] * c.scale,
          c.y + p.localPos[1] * c.scale,
          c.z + p.localPos[2] * c.scale,
        );
        dummy.scale.set(p.scale[0], p.scale[1], p.scale[2]);
        dummy.updateMatrix();
        shadeRef.current.setMatrixAt(i, dummy.matrix);
      }
      shadeRef.current.instanceMatrix.needsUpdate = true;
    }

    const h = timeState.hours;
    if (Math.abs(h - lastHourRef.current) > 1e-4) {
      lastHourRef.current = h;
      const t = nightFactor(h);
      const golden = Math.max(0, 1 - Math.abs(t - 0.5) * 2.4);
      const isPm = h > 12;
      tmpColor.copy(DAY).lerp(NIGHT, Math.max(0, (t - 0.5) * 2));
      tmpColor.lerp(isPm ? ROSE : GOLD, golden * 0.88);
      litMat.color.copy(tmpColor);
      shadeMat.color
        .copy(tmpColor)
        .lerp(sunElevation(h) > 0 ? DAY_SHADE : NIGHT, 0.42)
        .multiplyScalar(0.92);
    }
  });

  return (
    <group>
      <instancedMesh ref={litRef} args={[puffGeo, litMat, litPuffs.length]} frustumCulled={false} />
      <instancedMesh ref={shadeRef} args={[puffGeo, shadeMat, shadePuffs.length]} frustumCulled={false} />
    </group>
  );
}
