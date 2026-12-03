import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { nightFactor, timeState } from './timeOfDay';

const VERT = /* glsl */ `
  varying vec3 vWorldPos;
  void main() {
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FRAG = /* glsl */ `
  uniform vec3 uTopColor;
  uniform vec3 uMidColor;
  uniform vec3 uHorizonColor;
  uniform float uStarAmount;
  uniform float uTime;
  varying vec3 vWorldPos;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  void main() {
    vec3 dir = normalize(vWorldPos);
    float h = clamp(dir.y * 1.15, 0.0, 1.0);

    // Smooth 3-stop painterly sky gradient
    vec3 col = mix(uHorizonColor, uMidColor, smoothstep(0.0, 0.26, h));
    col = mix(col, uTopColor, smoothstep(0.20, 0.80, h));

    // Soft painterly horizon mist band for Miyazaki aerial perspective
    float mist = exp(-abs(dir.y) * 9.0);
    col = mix(col, uHorizonColor * 1.04, mist * 0.35 * (1.0 - uStarAmount * 0.65));

    // Warm sunlit halo & soft sun disc on the sunlit window side during day/dusk
    vec3 sunDir = normalize(vec3(-0.62, 0.42, 0.52));
    float cosTheta = max(dot(dir, sunDir), 0.0);
    float sunHalo = pow(cosTheta, 5.0);
    float sunCore = smoothstep(0.985, 0.996, cosTheta);
    float dayVis = 1.0 - uStarAmount * 0.9;
    col += uHorizonColor * sunHalo * 0.22 * dayVis;
    col += vec3(1.0, 0.96, 0.84) * sunCore * 0.55 * dayVis;

    // Gentle twinkling stars at night
    if (uStarAmount > 0.01 && dir.y > 0.08) {
      vec2 starUv = floor(dir.xz / (dir.y + 0.35) * 42.0);
      float rnd = hash(starUv);
      if (rnd > 0.986) {
        float twinkle = 0.55 + 0.45 * sin(uTime * (1.5 + fract(rnd * 17.0) * 2.5) + rnd * 60.0);
        float horizonFade = smoothstep(0.08, 0.32, dir.y);
        col += vec3(0.95, 0.96, 1.0) * twinkle * uStarAmount * horizonFade * 0.85;
      }
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

const DAY_TOP = new THREE.Color('#3a8ad6');
const DAY_MID = new THREE.Color('#8fcdee');
const DAY_HORIZON = new THREE.Color('#fde2b0');

const DUSK_TOP = new THREE.Color('#3f4578');
const DUSK_MID = new THREE.Color('#d27d6b');
const DUSK_HORIZON = new THREE.Color('#fbc486');

const NIGHT_TOP = new THREE.Color('#0c1324');
const NIGHT_MID = new THREE.Color('#18243b');
const NIGHT_HORIZON = new THREE.Color('#283652');

/**
 * Studio Ghibli-inspired painterly sky gradient dome with sunset glow & twinkling night stars.
 * Syncs smoothly to `timeState.hours` with zero React re-renders.
 */
export function SkyDome() {
  const smoothNight = useRef(nightFactor(timeState.hours));
  const uniforms = useMemo(
    () => ({
      uTopColor: { value: DAY_TOP.clone() },
      uMidColor: { value: DAY_MID.clone() },
      uHorizonColor: { value: DAY_HORIZON.clone() },
      uStarAmount: { value: 0 },
      uTime: { value: 0 },
    }),
    [],
  );

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    const rawT = nightFactor(timeState.hours);
    smoothNight.current = THREE.MathUtils.lerp(
      smoothNight.current,
      rawT,
      1 - Math.exp(-dt * 4.0),
    );
    const t = smoothNight.current;

    if (t < 0.5) {
      const k = t * 2;
      uniforms.uTopColor.value.copy(DAY_TOP).lerp(DUSK_TOP, k);
      uniforms.uMidColor.value.copy(DAY_MID).lerp(DUSK_MID, k);
      uniforms.uHorizonColor.value.copy(DAY_HORIZON).lerp(DUSK_HORIZON, k);
    } else {
      const k = (t - 0.5) * 2;
      uniforms.uTopColor.value.copy(DUSK_TOP).lerp(NIGHT_TOP, k);
      uniforms.uMidColor.value.copy(DUSK_MID).lerp(NIGHT_MID, k);
      uniforms.uHorizonColor.value.copy(DUSK_HORIZON).lerp(NIGHT_HORIZON, k);
    }
    uniforms.uStarAmount.value = THREE.MathUtils.smoothstep(t, 0.45, 0.92);
    uniforms.uTime.value = clock.getElapsedTime();
  });

  return (
    <mesh scale={[130, 130, 130]} frustumCulled={false}>
      <sphereGeometry args={[1, 32, 20]} />
      <shaderMaterial
        vertexShader={VERT}
        fragmentShader={FRAG}
        uniforms={uniforms}
        side={THREE.BackSide}
        depthWrite={false}
        fog={false}
      />
    </mesh>
  );
}
