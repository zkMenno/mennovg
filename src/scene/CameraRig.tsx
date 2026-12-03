import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { sceneBus } from './sceneBus';
import {
  EXTERIOR_CAMERA,
  OVERVIEW_CAMERA,
  STATIONS,
  ViewMode,
} from '../data/stations';

interface CameraRigProps {
  viewMode: ViewMode;
  resetNonce: number;
  onDragChange?: (dragging: boolean) => void;
}

export function CameraRig({ viewMode, resetNonce, onDragChange }: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  const desiredPos = useRef(new THREE.Vector3(...EXTERIOR_CAMERA.position));
  const desiredTarget = useRef(new THREE.Vector3(...EXTERIOR_CAMERA.target));
  const isAnimating = useRef(false);

  useEffect(() => {
    const preset =
      viewMode === 'exterior'
        ? EXTERIOR_CAMERA
        : viewMode === 'overview'
          ? OVERVIEW_CAMERA
          : STATIONS[viewMode].camera;

    desiredPos.current.set(...preset.position);
    desiredTarget.current.set(...preset.target);
    isAnimating.current = true;
  }, [viewMode, resetNonce]);

  useFrame((_, delta) => {
    // Hold Space: left-drag pans instead of orbiting.
    if (controlsRef.current) {
      const left = sceneBus.panMode ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
      if (controlsRef.current.mouseButtons.LEFT !== left) controlsRef.current.mouseButtons.LEFT = left;
    }
    if (!isAnimating.current || !controlsRef.current) return;

    const speed = viewMode === 'exterior' ? 3.2 : 3.8;
    const alpha = 1 - Math.exp(-delta * speed);
    camera.position.lerp(desiredPos.current, alpha);
    controlsRef.current.target.lerp(desiredTarget.current, alpha);
    controlsRef.current.update();

    if (
      camera.position.distanceTo(desiredPos.current) < 0.04 &&
      controlsRef.current.target.distanceTo(desiredTarget.current) < 0.04
    ) {
      isAnimating.current = false;
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={3.2}
      maxDistance={26}
      minPolarAngle={0.22}
      maxPolarAngle={Math.PI / 2 - 0.12}
      onStart={() => {
        isAnimating.current = false;
        onDragChange?.(true);
      }}
      onEnd={() => {
        onDragChange?.(false);
      }}
    />
  );
}
