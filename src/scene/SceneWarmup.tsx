import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';
import {
  createPaperBroadleafTreeTexture,
  createPaperConiferTreeTexture,
  createPaperHillBandTexture,
  createPaperRoadTextures,
  createPaperShoreTexture,
} from './paperCraft';
import { highlightableMeshes, hoverHullMaterial, prewarmHulls } from './HoverHighlighter';
import { sceneBus } from './sceneBus';
import { PERF_PROBE } from './PerfProbe';
import { safeCompileAsync } from './safeCompile';

/**
 * T-011: moves one-off GPU work out of interaction frames and into idle time, so pan, zoom,
 * hover, roof-lift and dusk have no first-time hitch. Nothing visible changes:
 *
 * 1. Compiles the shaders of everything that is currently hidden (the exterior roof/wall shell
 *    while inside, night-only props by day). FirstFrameGate's compileAsync only sees visible
 *    objects, so these used to compile on the frame they first appeared (the roof-lift glide).
 * 2. Builds the opposite day/evening variants of the cached paper textures, so the dusk switch
 *    does not draw canvases on the main thread.
 * 3. Uploads every texture in the scene (hidden ones included) with initTexture.
 * 4. Builds the hover-rim hull geometry for the station props and compiles the rim shader, which
 *    used to happen on the first hover of each station.
 *
 * Runs once, in requestIdleCallback slices, after the outdoor grounds have mounted.
 */

type Idle = { timeRemaining: () => number };
const ric: (cb: (d: Idle) => void) => number =
  typeof window !== 'undefined' && window.requestIdleCallback
    ? (cb) => window.requestIdleCallback(cb, { timeout: 600 })
    : (cb) => window.setTimeout(() => cb({ timeRemaining: () => 8 }), 50);
const cic = (id: number) =>
  typeof window !== 'undefined' && window.cancelIdleCallback ? window.cancelIdleCallback(id) : window.clearTimeout(id);

function effectivelyVisible(o: THREE.Object3D): boolean {
  for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return false;
  return true;
}

/**
 * Program variants depend on where the scene is drawn: with the bloom composer it renders into an
 * offscreen target (no tone mapping, linear output), straight to the canvas otherwise. Read that off
 * a material that has already been drawn and compile against the same kind of target, or the
 * warm-up would build variants nothing uses.
 */
function withSceneTarget<T>(gl: THREE.WebGLRenderer, scene: THREE.Scene, fn: () => T): T {
  // Count drawn materials by the output colour space their program was built for. (The bloom
  // composer also zeroes gl.toneMapping, so that cannot tell the two cases apart.) Materials that
  // were only compiled for the first frame and culled since still carry the canvas variant, so
  // go by the majority.
  let linear = 0;
  let canvas = 0;
  scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const mat = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
    if (!mat) return;
    const props = gl.properties.get(mat) as { currentProgram?: unknown; outputColorSpace?: string };
    if (!props.currentProgram) return;
    if (props.outputColorSpace === THREE.LinearSRGBColorSpace && gl.outputColorSpace !== THREE.LinearSRGBColorSpace) linear += 1;
    else canvas += 1;
  });
  const offscreen = linear > canvas;
  if (!offscreen) return fn();
  const prev = gl.getRenderTarget();
  const target = new THREE.WebGLRenderTarget(1, 1);
  gl.setRenderTarget(target);
  try {
    return fn();
  } finally {
    gl.setRenderTarget(prev);
    target.dispose();
  }
}

/** compileAsync with every hidden subtree shown for the duration of its synchronous traversal. */
function compileHidden(
  gl: THREE.WebGLRenderer,
  scene: THREE.Scene,
  camera: THREE.Camera,
  extra: THREE.Object3D[] = [],
): Promise<unknown> {
  const hiddenLights: THREE.Object3D[] = [];
  const hidden: THREE.Object3D[] = [];
  scene.traverse((o) => {
    // Lights keep their real state: compiling with an extra light would build the wrong variants.
    if ((o as THREE.Light).isLight && !effectivelyVisible(o)) hiddenLights.push(o);
    if (!o.visible && !o.userData.isHoverHull) hidden.push(o);
  });
  const lightsShown = hiddenLights.filter((l) => l.visible);
  for (const o of hidden) o.visible = true;
  for (const l of lightsShown) l.visible = false;
  // Extra objects compile inside the real scene: program keys include its light and fog setup.
  for (const o of extra) scene.add(o);
  try {
    // The traversal and program creation happen synchronously inside this call; only the wait
    // for KHR_parallel_shader_compile is async. No frame renders before the flags are restored.
    return safeCompileAsync(gl, scene, camera);
  } finally {
    for (const o of extra) scene.remove(o);
    for (const l of lightsShown) l.visible = true;
    for (const o of hidden) o.visible = false;
  }
}

function sceneTextures(scene: THREE.Scene): THREE.Texture[] {
  const set = new Set<THREE.Texture>();
  scene.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.material) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    for (const m of mats) {
      for (const v of Object.values(m)) if ((v as THREE.Texture)?.isTexture) set.add(v as THREE.Texture);
      const uniforms = (m as THREE.ShaderMaterial).uniforms;
      if (uniforms) for (const u of Object.values(uniforms)) if ((u?.value as THREE.Texture)?.isTexture) set.add(u.value);
    }
  });
  return [...set];
}

function eveningVariants(): THREE.Texture[] {
  const out: THREE.Texture[] = [];
  for (const evening of [false, true]) {
    const road = createPaperRoadTextures(evening);
    out.push(road.verge, road.asphalt);
    out.push(createPaperConiferTreeTexture(evening), createPaperBroadleafTreeTexture(evening), createPaperShoreTexture(evening));
    for (const b of [0, 1, 2, 3] as const) out.push(createPaperHillBandTexture(b, evening));
  }
  return out;
}

function uploadable(t: THREE.Texture): boolean {
  if ((t as THREE.CubeTexture).isCubeTexture || (t as unknown as { isRenderTargetTexture?: boolean }).isRenderTargetTexture) return false;
  const img = t.image as HTMLImageElement | undefined;
  if (!img) return false;
  if (typeof HTMLImageElement !== 'undefined' && img instanceof HTMLImageElement && !img.complete) return false;
  return true;
}

export function SceneWarmup({ enabled }: { enabled: boolean }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);

  useEffect(() => {
    if (!enabled) return;
    let cancelled = false;
    let id = 0;
    const steps: ((d: Idle) => boolean)[] = [];
    let textures: THREE.Texture[] | null = null;
    let hulls: THREE.Mesh[] | null = null;

    // 1. Hidden shaders + the rim shader (a tiny mesh that is in the scene for the compile only).
    steps.push(() => {
      withSceneTarget(gl, scene, () => {
        const rim = new THREE.Mesh(new THREE.BoxGeometry(), hoverHullMaterial);
        rim.userData.isHoverHull = true;
        void compileHidden(gl, scene, camera, [rim]).finally(() => rim.geometry.dispose());
      });
      return true;
    });
    // 2. Day + evening paper textures (cached by key, so the live ones are cache hits).
    steps.push(() => {
      eveningVariants();
      return true;
    });
    // 3. Upload every texture, a few per idle slice.
    steps.push((d) => {
      if (!textures) textures = [...new Set([...sceneTextures(scene), ...eveningVariants()])].filter(uploadable);
      if (textures.length === 0) return true;
      do gl.initTexture(textures.pop()!);
      while (textures.length && d.timeRemaining() > 0);
      return textures.length === 0;
    });
    // 4. Hover-rim hulls for the station props.
    steps.push((d) => {
      if (!hulls) hulls = Object.values(sceneBus.stationGroups).flatMap((g) => (g ? highlightableMeshes(g) : []));
      hulls = prewarmHulls(hulls, () => d.timeRemaining());
      return hulls.length === 0;
    });

    const run = (idle: Idle) => {
      if (cancelled) return;
      // A busy main thread only gets the callback through its timeout, with no idle time left:
      // still do a small slice then, so the warm-up always finishes.
      const until = performance.now() + Math.max(idle.timeRemaining(), 6);
      const d: Idle = { timeRemaining: () => until - performance.now() };
      while (steps.length && d.timeRemaining() > 0) {
        if (steps[0](d)) steps.shift();
        else break;
      }
      if (steps.length) id = ric(run);
      else if (PERF_PROBE) document.documentElement.dataset.warmup = String(Math.round(performance.now()));
    };
    // Give the grounds' own first frames a moment before starting.
    const start = window.setTimeout(() => {
      id = ric(run);
    }, 1200);
    return () => {
      cancelled = true;
      window.clearTimeout(start);
      cic(id);
    };
  }, [enabled, gl, scene, camera]);

  return null;
}
