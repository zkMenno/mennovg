import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { nightFactor, timeState } from './timeOfDay';

const VERT = /* glsl */ `
  varying vec2 vUv;
  varying vec3 vWorldPos;
  void main() {
    vUv = uv;
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FRAG = /* glsl */ `
  uniform float uTime;
  uniform vec3 uShallow;
  uniform vec3 uDeep;
  uniform vec3 uSparkle;
  uniform vec3 uFoam;
  uniform float uIsCircular;
  uniform float uNight;
  varying vec2 vUv;
  varying vec3 vWorldPos;

  // Lightweight painterly value noise
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }
  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
  }

  void main() {
    // World-space drifting ripple bands (Studio Ghibli stylized water)
    vec2 wp = vWorldPos.xz;
    float w1 = noise(wp * 0.55 + vec2(uTime * 0.22, uTime * 0.14));
    float w2 = noise(wp * 1.15 - vec2(uTime * 0.18, -uTime * 0.25));
    float ripple = w1 * 0.6 + w2 * 0.4;

    // Edge distance for shallow-to-deep color + crisp painterly shore foam
    float edgeDist = 0.0;
    if (uIsCircular > 0.5) {
      edgeDist = length(vUv - 0.5) * 2.0; // 0 at center, 1 at rim
    } else {
      edgeDist = abs(vUv.x - 0.5) * 2.0;
    }

    float depthMix = smoothstep(0.95, 0.28, edgeDist + (ripple - 0.5) * 0.18);
    vec3 col = mix(uShallow, uDeep, depthMix);

    // Subtle sunlit caustic bands
    float caustic = smoothstep(0.62, 0.78, ripple);
    col = mix(col, uSparkle, caustic * (0.22 - uNight * 0.08));

    // Tiny crisp Ghibli sun/moon glints dancing on the surface
    float glint = smoothstep(0.84, 0.94, noise(wp * 2.3 + vec2(uTime * 0.55, -uTime * 0.35)));
    col += uSparkle * glint * (0.55 - uNight * 0.2);

    // Soft animated white/cream foam ring near the shore
    float shoreWave = sin(uTime * 1.6 + wp.x * 0.7 + wp.y * 0.5) * 0.025;
    float foam = smoothstep(0.84 + shoreWave, 0.96, edgeDist);
    col = mix(col, uFoam, foam * (0.62 - uNight * 0.35));

    gl_FragColor = vec4(col, 1.0);
  }
`;

const DAY_SHALLOW = new THREE.Color('#9CC4D0');
const DAY_DEEP = new THREE.Color('#3F6F80');
const DAY_SPARKLE = new THREE.Color('#F0C869');
const DAY_FOAM = new THREE.Color('#F8F3EA');

const DUSK_SHALLOW = new THREE.Color('#C89B8B');
const DUSK_DEEP = new THREE.Color('#3C5468');
const DUSK_SPARKLE = new THREE.Color('#F0C869');
const DUSK_FOAM = new THREE.Color('#F8F3EA');

const NIGHT_SHALLOW = new THREE.Color('#2B4554');
const NIGHT_DEEP = new THREE.Color('#181D26');
const NIGHT_SPARKLE = new THREE.Color('#9CC4D0');
const NIGHT_FOAM = new THREE.Color('#6A808E');

/**
 * Custom painterly water material synced to menno.vg brand lake & linen tones
 * and `timeState.hours` with zero React re-renders.
 */
export function GhibliWaterMaterial({ circular = true }: { circular?: boolean }) {
  const smoothNight = useRef(nightFactor(timeState.hours));
  const reducedMotion = useMemo(
    () =>
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false),
    [],
  );
  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uShallow: { value: DAY_SHALLOW.clone() },
      uDeep: { value: DAY_DEEP.clone() },
      uSparkle: { value: DAY_SPARKLE.clone() },
      uFoam: { value: DAY_FOAM.clone() },
      uIsCircular: { value: circular ? 1.0 : 0.0 },
      uNight: { value: 0 },
    }),
    [circular],
  );

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    if (!reducedMotion) {
      uniforms.uTime.value = clock.getElapsedTime();
    }
    const rawT = nightFactor(timeState.hours);
    smoothNight.current = THREE.MathUtils.lerp(
      smoothNight.current,
      rawT,
      1 - Math.exp(-dt * 4.0),
    );
    const t = smoothNight.current;
    uniforms.uNight.value = t;

    if (t < 0.5) {
      const k = t * 2;
      uniforms.uShallow.value.copy(DAY_SHALLOW).lerp(DUSK_SHALLOW, k);
      uniforms.uDeep.value.copy(DAY_DEEP).lerp(DUSK_DEEP, k);
      uniforms.uSparkle.value.copy(DAY_SPARKLE).lerp(DUSK_SPARKLE, k);
      uniforms.uFoam.value.copy(DAY_FOAM).lerp(DUSK_FOAM, k);
    } else {
      const k = (t - 0.5) * 2;
      uniforms.uShallow.value.copy(DUSK_SHALLOW).lerp(NIGHT_SHALLOW, k);
      uniforms.uDeep.value.copy(DUSK_DEEP).lerp(NIGHT_DEEP, k);
      uniforms.uSparkle.value.copy(DUSK_SPARKLE).lerp(NIGHT_SPARKLE, k);
      uniforms.uFoam.value.copy(DUSK_FOAM).lerp(NIGHT_FOAM, k);
    }
  });

  return (
    <shaderMaterial
      vertexShader={VERT}
      fragmentShader={FRAG}
      uniforms={uniforms}
      side={THREE.DoubleSide}
    />
  );
}
