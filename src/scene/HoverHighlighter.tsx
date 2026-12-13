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

/**
 * Angle-weighted vertex normals on a merged position-only mesh.
 * Three.js's `computeVertexNormals()` weights by triangle area, which collapses corner normals
 * onto the largest face on thin boxes (tabletops, desks, whiteboard) and flat cylinders (stools),
 * leaving thin edges and corners with almost zero outward rim.
 */
function computeAngleWeightedNormals(g: THREE.BufferGeometry): void {
  const pos = g.getAttribute('position');
  const count = pos.count;
  const normals = new Float32Array(count * 3);
  const index = g.index;
  const triCount = (index ? index.count : count) / 3;

  const a = new THREE.Vector3();
  const b = new THREE.Vector3();
  const c = new THREE.Vector3();
  const ab = new THREE.Vector3();
  const ac = new THREE.Vector3();
  const bc = new THREE.Vector3();
  const fn = new THREE.Vector3();

  for (let t = 0; t < triCount; t++) {
    const i0 = index ? index.getX(t * 3) : t * 3;
    const i1 = index ? index.getX(t * 3 + 1) : t * 3 + 1;
    const i2 = index ? index.getX(t * 3 + 2) : t * 3 + 2;

    a.fromBufferAttribute(pos, i0);
    b.fromBufferAttribute(pos, i1);
    c.fromBufferAttribute(pos, i2);

    ab.subVectors(b, a);
    ac.subVectors(c, a);
    bc.subVectors(c, b);

    fn.crossVectors(ab, ac);
    if (fn.lengthSq() < 1e-12) continue;
    fn.normalize();

    const lenAB = ab.length();
    const lenAC = ac.length();
    const lenBC = bc.length();
    if (lenAB < 1e-6 || lenAC < 1e-6 || lenBC < 1e-6) continue;

    const w0 = Math.acos(THREE.MathUtils.clamp(ab.dot(ac) / (lenAB * lenAC), -1, 1));
    const w1 = Math.acos(THREE.MathUtils.clamp(-ab.dot(bc) / (lenAB * lenBC), -1, 1));
    const w2 = Math.PI - w0 - w1;

    normals[i0 * 3] += fn.x * w0;
    normals[i0 * 3 + 1] += fn.y * w0;
    normals[i0 * 3 + 2] += fn.z * w0;

    normals[i1 * 3] += fn.x * w1;
    normals[i1 * 3 + 1] += fn.y * w1;
    normals[i1 * 3 + 2] += fn.z * w1;

    normals[i2 * 3] += fn.x * w2;
    normals[i2 * 3 + 1] += fn.y * w2;
    normals[i2 * 3 + 2] += fn.z * w2;
  }

  for (let i = 0; i < count; i++) {
    const o = i * 3;
    const len = Math.hypot(normals[o], normals[o + 1], normals[o + 2]);
    if (len > 1e-6) {
      normals[o] /= len;
      normals[o + 1] /= len;
      normals[o + 2] /= len;
    }
  }

  g.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
}

/** Position-only clone with merged vertices and angle-weighted smooth normals, so edges and corners stay continuous. */
function hullGeometry(src: THREE.BufferGeometry): THREE.BufferGeometry {
  let g = hullGeoms.get(src);
  if (g) return g;
  const pos = new THREE.BufferGeometry();
  pos.setAttribute('position', src.getAttribute('position'));
  if (src.index) pos.setIndex(src.index);
  g = mergeVertices(pos, 1e-3);
  pos.dispose();
  computeAngleWeightedNormals(g);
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
