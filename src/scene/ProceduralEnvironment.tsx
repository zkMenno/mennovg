import { useEffect, useLayoutEffect, useMemo } from 'react';
import { useThree } from '@react-three/fiber';
import * as THREE from 'three';

/**
 * Procedural IBL bounce light: same result as drei <Environment frames={1}> with three <Lightformer>s
 * (one cube-camera bake of emissive cards into a half-float cube map), without drei's Environment
 * module, which statically pulls in the EXR / RGBE / gain-map loaders (~25 KB gzip) we never use (T-036).
 */
interface Former {
  form: 'ring' | 'rect';
  intensity: number;
  position: [number, number, number];
  rotation?: [number, number, number];
  scale: number | [number, number, number];
  color: string;
}

const FORMERS: Former[] = [
  { form: 'ring', intensity: 1.9, position: [-10, 12, 8], scale: 10, color: '#ffe2b0' },
  { form: 'rect', intensity: 1.15, position: [12, 8, -8], scale: [14, 8, 1], color: '#ffe8c8' },
  { form: 'rect', intensity: 0.65, position: [0, -6, 0], rotation: [-Math.PI / 2, 0, 0], scale: [20, 20, 1], color: '#8fb558' },
];

export function ProceduralEnvironment({ resolution = 128, intensity }: { resolution?: number; intensity: number }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);

  const { target, cubeCamera, virtualScene } = useMemo(() => {
    const target = new THREE.WebGLCubeRenderTarget(resolution);
    target.texture.type = THREE.HalfFloatType;
    const cubeCamera = new THREE.CubeCamera(0.1, 1000, target);
    const virtualScene = new THREE.Scene();
    for (const f of FORMERS) {
      const geometry = f.form === 'ring' ? new THREE.RingGeometry(0.25, 0.5, 64) : new THREE.PlaneGeometry(1, 1);
      const material = new THREE.MeshBasicMaterial({ toneMapped: false, side: THREE.DoubleSide });
      material.color.set(f.color).multiplyScalar(f.intensity);
      const mesh = new THREE.Mesh(geometry, material);
      mesh.position.set(...f.position);
      if (Array.isArray(f.scale)) mesh.scale.set(...f.scale);
      else mesh.scale.setScalar(f.scale);
      // drei Lightformer: aim at the origin unless an explicit rotation is given.
      if (f.rotation) mesh.rotation.set(...f.rotation);
      else mesh.lookAt(0, 0, 0);
      virtualScene.add(mesh);
    }
    return { target, cubeCamera, virtualScene };
  }, [resolution]);

  // Bake once and hand the cube map to the scene.
  useLayoutEffect(() => {
    const autoClear = gl.autoClear;
    gl.autoClear = true;
    cubeCamera.update(gl, virtualScene);
    gl.autoClear = autoClear;
    const prev = scene.environment;
    scene.environment = target.texture;
    return () => {
      scene.environment = prev;
    };
  }, [gl, scene, cubeCamera, virtualScene, target]);

  useLayoutEffect(() => {
    scene.environmentIntensity = intensity;
  }, [scene, intensity]);

  useEffect(
    () => () => {
      target.dispose();
      virtualScene.traverse((o) => {
        if (o instanceof THREE.Mesh) {
          o.geometry.dispose();
          (o.material as THREE.Material).dispose();
        }
      });
    },
    [target, virtualScene],
  );

  return null;
}
