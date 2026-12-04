import { useEffect } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * `?perf-probe` (T-011): read-only hook for headless profiling. Exposes `window.__mennovgPerf`
 * with per-frame renderer.info totals (summed over every render pass in a frame, so bloom and
 * shadow passes count) and a scene census. Inert without the query flag.
 */
export const PERF_PROBE =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('perf-probe');

interface FrameInfo {
  calls: number;
  triangles: number;
}

export function PerfProbe() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);

  useEffect(() => {
    if (!PERF_PROBE) return;
    gl.info.autoReset = false;
    gl.info.reset();
    const frames: FrameInfo[] = [];
    let raf = 0;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      const r = gl.info.render;
      if (r.calls > 0) {
        frames.push({ calls: r.calls, triangles: r.triangles });
        if (frames.length > 240) frames.shift();
      }
      gl.info.reset();
    };
    raf = requestAnimationFrame(tick);

    const census = () => {
      let meshes = 0;
      let visibleMeshes = 0;
      let instanced = 0;
      let outlineShells = 0;
      let visibleOutlineShells = 0;
      let shadowCasters = 0;
      const lights: string[] = [];
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        let vis = true;
        for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) vis = false;
        if ((o as THREE.Light).isLight) {
          const l = o as THREE.DirectionalLight;
          if (vis) lights.push(`${l.type}${l.castShadow ? ` shadow ${l.shadow.mapSize.x}` : ''}`);
        }
        if (!m.isMesh) return;
        meshes += 1;
        if (vis) visibleMeshes += 1;
        if ((m as unknown as THREE.InstancedMesh).isInstancedMesh) instanced += 1;
        if (m.castShadow && vis) shadowCasters += 1;
        const mat = Array.isArray(m.material) ? m.material[0] : m.material;
        // drei <Outlines> is a BackSide ShaderMaterial shell parented to its mesh.
        if (mat && mat.side === THREE.BackSide && (mat as THREE.ShaderMaterial).isShaderMaterial && !m.userData.isHoverHull) {
          outlineShells += 1;
          if (vis) visibleOutlineShells += 1;
        }
      });
      // Shader state per material: none yet (compiles on the frame it first shows) or built for a
      // different output target than the majority (recompiles on the frame it is next drawn).
      const byCs = new Map<string, number>();
      const progs: { cs?: string }[] = [];
      let noProgram = 0;
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        const mat = Array.isArray(m.material) ? m.material[0] : m.material;
        if (!mat) return;
        const p = gl.properties.get(mat) as { currentProgram?: unknown; outputColorSpace?: string };
        if (!p.currentProgram) noProgram += 1;
        else {
          progs.push({ cs: p.outputColorSpace });
          byCs.set(String(p.outputColorSpace), (byCs.get(String(p.outputColorSpace)) ?? 0) + 1);
        }
      });
      const majority = [...byCs.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
      const staleVariant = progs.filter((p) => String(p.cs) !== majority).length;
      return { meshes, visibleMeshes, instanced, outlineShells, visibleOutlineShells, shadowCasters, lights, materialsWithoutShader: noProgram, materialsStaleShader: staleVariant };
    };

    (window as unknown as { __mennovgPerf: unknown }).__mennovgPerf = {
      scene,
      gl,
      /** Visible meshes sharing one geometry + material (instancing candidates), largest first. */
      dupes: (min = 4, byGeo = false) => {
        const groups = new Map<string, { n: number; geo: string; tris: number; outlined: number }>();
        scene.traverse((o) => {
          const m = o as THREE.Mesh;
          if (!m.isMesh || (m as unknown as THREE.InstancedMesh).isInstancedMesh) return;
          for (let p: THREE.Object3D | null = o; p; p = p.parent) if (!p.visible) return;
          const mat = Array.isArray(m.material) ? m.material[0] : m.material;
          // R3F JSX gives every <mesh> its own geometry, so group by shape parameters, not uuid.
          const shape = `${m.geometry.type}${JSON.stringify((m.geometry as THREE.BoxGeometry).parameters ?? m.geometry.uuid)}`;
          const key = byGeo ? shape : `${shape}|${mat?.uuid}`;
          const g = groups.get(key) ?? {
            n: 0,
            geo: `${shape}${(mat as THREE.ShaderMaterial)?.isShaderMaterial ? ' (shader)' : ''} ${mat?.type}`,
            tris: (m.geometry.index ? m.geometry.index.count : m.geometry.getAttribute('position')?.count ?? 0) / 3,
            outlined: 0,
          };
          g.n += 1;
          if (m.children.some((c) => (c as THREE.Mesh).isMesh && ((c as THREE.Mesh).material as THREE.Material)?.side === THREE.BackSide)) g.outlined += 1;
          groups.set(key, g);
        });
        return [...groups.values()].filter((g) => g.n >= min).sort((a, b) => b.n - a.n);
      },
      clear: () => {
        frames.length = 0;
      },
      report: () => {
        const calls = frames.map((f) => f.calls);
        const tris = frames.map((f) => f.triangles);
        const avg = (a: number[]) => (a.length ? Math.round(a.reduce((s, v) => s + v, 0) / a.length) : 0);
        return {
          frames: frames.length,
          callsMin: Math.min(...calls),
          callsMax: Math.max(...calls),
          callsAvg: avg(calls),
          trianglesMin: Math.min(...tris),
          trianglesMax: Math.max(...tris),
          trianglesAvg: avg(tris),
          textures: gl.info.memory.textures,
          geometries: gl.info.memory.geometries,
          programs: gl.info.programs?.length ?? 0,
          dpr: gl.getPixelRatio(),
          drawingBuffer: [gl.domElement.width, gl.domElement.height],
          ...census(),
        };
      },
    };
    return () => {
      cancelAnimationFrame(raf);
      gl.info.autoReset = true;
    };
  }, [gl, scene]);

  return null;
}
