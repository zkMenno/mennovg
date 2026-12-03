import * as THREE from 'three';
import type { Intersection, RootState } from '@react-three/fiber';
import { sceneBus } from './sceneBus';

/**
 * Central line-of-sight rule for every hover/click target in the diorama.
 *
 * R3F only raycasts objects that have pointer handlers, so walls, roofs and other
 * plain meshes never blocked a hover: the gnome and doghouse lit up straight
 * through the Studio. This module raycasts the *visible, opaque* scene as well and
 * only lets a target win if nothing opaque sits in front of it. It also keeps just
 * the single nearest target, so two hover labels can never be active at once.
 *
 * Opt a mesh (or a whole group) out of occluding with `userData.noOcclude = true`.
 */

/** A target may sit this far behind the nearest opaque surface (its own skin, outlines). */
const OCCLUSION_EPS = 0.06;

const scratch: THREE.Intersection[] = [];

function firstMaterial(mesh: THREE.Mesh): THREE.Material | null {
  const m = mesh.material;
  return (Array.isArray(m) ? m[0] : m) ?? null;
}

/** Opaque, depth-writing surfaces block sight; glass, cut-outs, glows and outline shells do not. */
function isOccluder(obj: THREE.Object3D): obj is THREE.Mesh {
  const mesh = obj as THREE.Mesh;
  if (!mesh.isMesh) return false;
  if (mesh.userData.noOcclude) return false;
  // Fat lines (drei <Line>) are thin strokes, not walls; their raycast also needs a camera.
  if ((mesh as unknown as { isLineSegments2?: boolean }).isLineSegments2) return false;
  const mat = firstMaterial(mesh);
  if (!mat || !mat.visible || !mat.colorWrite || !mat.depthWrite) return false;
  if (mat.transparent && mat.opacity < 0.6) return false;
  // Alpha-tested paper cut-outs (bushes, trees, standees): the empty part of the card would block.
  if (mat.alphaTest > 0) return false;
  // drei <Outlines> shells and the sky dome render back faces only.
  if (mat.side === THREE.BackSide) return false;
  return true;
}

function collect(obj: THREE.Object3D, raycaster: THREE.Raycaster, best: { d: number; obj: THREE.Object3D | null }) {
  if (!obj.visible || obj.userData.noOcclude) return;
  if (isOccluder(obj)) {
    scratch.length = 0;
    obj.raycast(raycaster, scratch);
    for (const h of scratch) {
      if (h.distance < best.d) {
        best.d = h.distance;
        best.obj = h.object;
      }
    }
  }
  const children = obj.children;
  for (let i = 0; i < children.length; i++) collect(children[i], raycaster, best);
}

/** Distance (and object) of the nearest opaque surface along the raycaster's ray. */
export function nearestOpaque(raycaster: THREE.Raycaster, root: THREE.Object3D) {
  const best = { d: Infinity, obj: null as THREE.Object3D | null };
  collect(root, raycaster, best);
  return best;
}

function isEffectivelyVisible(obj: THREE.Object3D | null): boolean {
  let o: THREE.Object3D | null = obj;
  while (o) {
    if (!o.visible) return false;
    o = o.parent;
  }
  return true;
}

/** True if `obj` is `ancestor` or sits somewhere inside it. */
export function isInside(obj: THREE.Object3D | null, ancestor: THREE.Object3D): boolean {
  let o: THREE.Object3D | null = obj;
  while (o) {
    if (o === ancestor) return true;
    o = o.parent;
  }
  return false;
}

interface R3fInstance {
  __r3f?: { handlers?: Record<string, unknown> };
}

/** Nearest ancestor (or self) that carries pointer handlers: the object R3F will hover/click. */
export function interactableRoot(obj: THREE.Object3D | null): THREE.Object3D | null {
  let o: THREE.Object3D | null = obj;
  while (o) {
    const h = (o as unknown as R3fInstance).__r3f?.handlers;
    if (h && (h.onPointerOver || h.onClick)) return o;
    o = o.parent;
  }
  return null;
}

/**
 * R3F `events.filter`: keep only the nearest *visible* target, and only if no opaque
 * mesh is in front of it. Pointer over an HTML overlay (scene pins, badges) hits nothing
 * in 3D, so a prop behind a pin can't light up at the same time as the pin.
 */
export function lineOfSightFilter(hits: THREE.Intersection[], state: RootState): THREE.Intersection[] {
  const ev = state.internal.lastEvent.current as Event | null | undefined;
  const target = ev?.target;
  if (target && typeof HTMLCanvasElement !== 'undefined' && !(target instanceof HTMLCanvasElement)) {
    sceneBus.pointerOnTarget = false;
    sceneBus.hoverTarget = null;
    return [];
  }

  let nearest: THREE.Intersection | null = null;
  for (const h of hits) {
    // Hidden helpers (inactive hover rings, parked FX) are not targets.
    if (isEffectivelyVisible(h.object)) {
      nearest = h;
      break;
    }
  }
  if (!nearest) {
    sceneBus.pointerOnTarget = false;
    sceneBus.hoverTarget = null;
    return [];
  }

  const occ = nearestOpaque(state.raycaster, state.scene);
  const visible = nearest.distance <= occ.d + OCCLUSION_EPS;
  sceneBus.pointerOnTarget = visible;
  sceneBus.hoverTarget = visible ? interactableRoot(nearest.object) : null;
  return visible ? [nearest as Intersection] : [];
}

const tmpRay = new THREE.Raycaster();
const tmpDir = new THREE.Vector3();
const tmpOrigin = new THREE.Vector3();

/**
 * Can the camera see `worldPos`? Used for HTML pins, which live outside R3F's raycast.
 * Geometry inside `owner` (the pin's own prop) never counts as blocking.
 */
export function canSeePoint(
  camera: THREE.Camera,
  scene: THREE.Object3D,
  worldPos: THREE.Vector3,
  owner: THREE.Object3D | null,
  slack = 0.3,
): boolean {
  camera.getWorldPosition(tmpOrigin);
  tmpDir.subVectors(worldPos, tmpOrigin);
  const dist = tmpDir.length();
  if (dist < 1e-3) return true;
  tmpDir.divideScalar(dist);
  tmpRay.set(tmpOrigin, tmpDir);
  tmpRay.camera = camera;
  tmpRay.near = 0;
  tmpRay.far = Math.max(0, dist - slack);
  const occ = nearestOpaque(tmpRay, scene);
  if (!occ.obj) return true;
  if (owner && isInside(occ.obj, owner)) return true;
  return false;
}
