import { useEffect, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { mergeVertices } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { sceneBus } from './sceneBus';

/**
 * One consistent hover highlight for every clickable thing in the diorama (Menno, 3 Dec 2026):
 * a warm glowing rim around the hovered object itself, not just the cursor label.
 *
 * Works on every quality tier (no post-processing): while a target is hovered, each of its
 * meshes gets a back-face "hull" child pushed out along smoothed normals by a near-constant
 * screen width. Shells are removed again on leave, so idle cost is zero.
 *
 * The target comes from the line-of-sight filter (`sceneBus.hoverTarget`), or from the station
 * group when its HTML pin is hovered. Opt a mesh out with `userData.noHighlight = true`.
 */

const GLOW = new THREE.Color('#ffd25e');

const hullGeoms = new WeakMap<THREE.BufferGeometry, THREE.BufferGeometry>();
const ownedHulls = new Set<THREE.BufferGeometry>();

/** Position-only clone with merged vertices and smooth normals, so box corners don't crack open. */
function hullGeometry(src: THREE.BufferGeometry): THREE.BufferGeometry {
  let g = hullGeoms.get(src);
  if (g) return g;
  const pos = new THREE.BufferGeometry();
  pos.setAttribute('position', src.getAttribute('position'));
  if (src.index) pos.setIndex(src.index);
  g = mergeVertices(pos, 1e-3);
  pos.dispose();
  g.computeVertexNormals();
  hullGeoms.set(src, g);
  ownedHulls.add(g);
  return g;
}

function makeMaterial() {
  return new THREE.ShaderMaterial({
    side: THREE.BackSide,
    transparent: true,
    depthWrite: false,
    uniforms: {
      uColor: { value: GLOW.clone() },
      uOpacity: { value: 0 },
      uWidth: { value: 0.003 },
    },
    vertexShader: /* glsl */ `
      uniform float uWidth;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vec3 n = normalize(normalMatrix * normal);
        // Scale with depth so the rim keeps roughly the same on-screen width at any zoom.
        mv.xyz += n * uWidth * max(1.0, -mv.z);
        gl_Position = projectionMatrix * mv;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform vec3 uColor;
      uniform float uOpacity;
      void main() {
        gl_FragColor = vec4(uColor, uOpacity);
      }
    `,
  });
}

function isHighlightable(obj: THREE.Object3D): obj is THREE.Mesh {
  const mesh = obj as THREE.Mesh;
  if (!mesh.isMesh || (mesh as unknown as THREE.InstancedMesh).isInstancedMesh) return false;
  if (mesh.userData.noHighlight || mesh.userData.isHoverHull) return false;
  const m = Array.isArray(mesh.material) ? mesh.material[0] : mesh.material;
  if (!m || !m.visible) return false;
  // drei <Outlines> shells & glow rings: not the object's own surface.
  if (m.side === THREE.BackSide) return false;
  if (m.transparent && !m.depthWrite) return false;
  // Flat alpha-cut paper cards would get a rectangular halo; leave those to the ground ring.
  if (m.alphaTest > 0) return false;
  const geo = mesh.geometry;
  return !!geo?.getAttribute('position');
}

/**
 * T-011: builds (and caches) the hull geometry of every highlightable mesh under `root` ahead of
 * time, so the first hover of a station does not pay for mergeVertices + normals on that frame.
 * Returns the meshes still to do when the idle deadline runs out (call again with them).
 */
export function prewarmHulls(meshes: THREE.Mesh[], deadline: () => number): THREE.Mesh[] {
  let i = 0;
  do if (i < meshes.length) hullGeometry(meshes[i++].geometry);
  while (i < meshes.length && deadline() > 0);
  return meshes.slice(i);
}

/** Highlightable meshes under `root`, whatever their current visibility. */
export function highlightableMeshes(root: THREE.Object3D): THREE.Mesh[] {
  const out: THREE.Mesh[] = [];
  root.traverse((o) => {
    if (isHighlightable(o)) out.push(o);
  });
  return out;
}

/** The one shared rim material, so the warm-up can compile its shader before the first hover. */
export const hoverHullMaterial = makeMaterial();

function visibleChain(obj: THREE.Object3D): boolean {
  let o: THREE.Object3D | null = obj;
  while (o) {
    if (!o.visible) return false;
    o = o.parent;
  }
  return true;
}

export function HoverHighlighter() {
  const material = hoverHullMaterial;
  const current = useRef<THREE.Object3D | null>(null);
  const hulls = useRef<THREE.Mesh[]>([]);
  const fade = useRef(0);

  const clear = () => {
    for (const h of hulls.current) h.parent?.remove(h);
    hulls.current = [];
    current.current = null;
  };

  // The material is module-level (shared with the warm-up), so unmount only removes shells and disposes hull geometries.
  useEffect(
    () => () => {
      clear();
      for (const g of ownedHulls) g.dispose();
      ownedHulls.clear();
    },
    [],
  );

  useFrame(({ clock }, delta) => {
    const station = sceneBus.hovered ? sceneBus.stationGroups[sceneBus.hovered] ?? null : null;
    const prop = sceneBus.hoverActive ? sceneBus.hoverTarget : null;
    // A station hovered (via its prop or its pin) wins; nested props (lamp, d20) are their own target.
    let target = prop ?? station;
    if (target && !visibleChain(target)) target = null;

    if (target !== current.current) {
      clear();
      if (target) {
        current.current = target;
        fade.current = 0;
        const meshes: THREE.Mesh[] = [];
        target.traverse((o) => {
          if (isHighlightable(o) && visibleChain(o)) meshes.push(o);
        });
        for (const m of meshes) {
          const hull = new THREE.Mesh(hullGeometry(m.geometry), material);
          hull.userData.isHoverHull = true;
          hull.userData.noOcclude = true;
          hull.raycast = () => {};
          hull.castShadow = false;
          hull.receiveShadow = false;
          hull.renderOrder = 2;
          m.add(hull);
          hulls.current.push(hull);
        }
      }
    }

    if (current.current) {
      const dt = Math.min(delta, 0.1);
      fade.current = Math.min(1, fade.current + dt * 9);
      const pulse = 0.78 + Math.sin(clock.getElapsedTime() * 4.2) * 0.1;
      material.uniforms.uOpacity.value = fade.current * pulse;
    }
  });

  return null;
}
