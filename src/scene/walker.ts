import * as THREE from 'three';

/**
 * Moves `pos` along `path` (consuming reached waypoints) at `speed` m/s.
 * Returns the heading (radians, 0 = facing +z) while moving, or null when arrived.
 */
export function stepAlongPath(
  pos: THREE.Vector3,
  path: THREE.Vector3[],
  speed: number,
  dt: number,
): number | null {
  while (path.length > 0) {
    const next = path[0];
    const dx = next.x - pos.x;
    const dz = next.z - pos.z;
    const dist = Math.hypot(dx, dz);
    if (dist < 0.04) {
      path.shift();
      continue;
    }
    const step = Math.min(dist, speed * dt);
    pos.x += (dx / dist) * step;
    pos.z += (dz / dist) * step;
    return Math.atan2(dx, dz);
  }
  return null;
}

/** Turn `current` toward `target` by the shortest way, easing at `rate`. */
export function turnToward(current: number, target: number, rate: number): number {
  let d = (target - current) % (Math.PI * 2);
  if (d > Math.PI) d -= Math.PI * 2;
  if (d < -Math.PI) d += Math.PI * 2;
  return current + d * Math.min(1, rate);
}

/** Walking speed in the living room (m/s). */
export const WALK_SPEED = 1.35;
