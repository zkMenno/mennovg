import type * as THREE from 'three';

/**
 * Like WebGLRenderer.compileAsync, but survives a WebGL context loss. three's own version polls
 * `currentProgram.isReady()` in a setTimeout loop; after a context loss the renderer drops its
 * program records and that poll throws an uncaught TypeError ("reading 'isReady'"). This one
 * compiles synchronously, then polls with guards and resolves when the context is gone.
 */
export function safeCompileAsync(gl: THREE.WebGLRenderer, scene: THREE.Object3D, camera: THREE.Camera): Promise<void> {
  let materials: Set<THREE.Material>;
  try {
    materials = gl.compile(scene, camera) as Set<THREE.Material>;
  } catch {
    return Promise.resolve();
  }
  const ctx = gl.getContext();
  const parallel = gl.extensions.get('KHR_parallel_shader_compile') !== null;
  return new Promise((resolve) => {
    const poll = () => {
      try {
        if (ctx.isContextLost()) return resolve();
        for (const m of materials) {
          const program = (gl.properties.get(m) as { currentProgram?: { isReady(): boolean } }).currentProgram;
          if (!program || program.isReady()) materials.delete(m);
        }
      } catch {
        return resolve();
      }
      if (materials.size === 0) return resolve();
      setTimeout(poll, 10);
    };
    // Without the extension isReady() blocks until linking is done, so one deferred pass is enough.
    if (parallel) poll();
    else setTimeout(poll, 10);
  });
}
