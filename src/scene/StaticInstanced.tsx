import { ReactNode, useLayoutEffect, useRef } from 'react';
import * as THREE from 'three';

export interface StaticInstanceTransform {
  position: [number, number, number];
  rotation?: [number, number, number];
  scale?: [number, number, number];
}

const _dummy = new THREE.Object3D();

/**
 * Renders a fixed list of transforms as a single InstancedMesh draw call.
 * Matrices are baked once in useLayoutEffect with zero per-frame overhead.
 */
export function StaticInstanced({
  instances,
  castShadow,
  receiveShadow,
  children,
}: {
  instances: readonly StaticInstanceTransform[];
  castShadow?: boolean;
  receiveShadow?: boolean;
  children: ReactNode;
}) {
  const ref = useRef<THREE.InstancedMesh>(null);

  useLayoutEffect(() => {
    const mesh = ref.current;
    if (!mesh) return;
    for (let i = 0; i < instances.length; i++) {
      const t = instances[i];
      _dummy.position.set(t.position[0], t.position[1], t.position[2]);
      if (t.rotation) _dummy.rotation.set(t.rotation[0], t.rotation[1], t.rotation[2]);
      else _dummy.rotation.set(0, 0, 0);
      if (t.scale) _dummy.scale.set(t.scale[0], t.scale[1], t.scale[2]);
      else _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      mesh.setMatrixAt(i, _dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [instances]);

  return (
    <instancedMesh
      ref={ref}
      args={[undefined, undefined, Math.max(1, instances.length)]}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    >
      {children}
    </instancedMesh>
  );
}
