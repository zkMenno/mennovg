import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { sceneBus } from './sceneBus';
import { GLIDE_DURATION } from './cameraTiming';
import {
  EXTERIOR_CAMERA,
  OVERVIEW_CAMERA,
  STATIONS,
  ViewMode,
} from '../data/stations';

interface CameraRigProps {
  viewMode: ViewMode;
  resetNonce: number;
  /** Bumped by the HUD reset button / R key: glide back to the current view's preset. */
  cameraResetNonce?: number;
  onDragChange?: (dragging: boolean) => void;
}

export { GLIDE_DURATION };
/** Reset-camera glide (HUD button / R): ~600 ms, shorter under prefers-reduced-motion. */
const RESET_GLIDE_DURATION = 0.6;
const RESET_GLIDE_DURATION_REDUCED = 0.22;

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
}

function presetFor(viewMode: ViewMode) {
  return viewMode === 'exterior'
    ? EXTERIOR_CAMERA
    : viewMode === 'overview'
      ? OVERVIEW_CAMERA
      : STATIONS[viewMode].camera;
}

export function CameraRig({ viewMode, resetNonce, cameraResetNonce = 0, onDragChange }: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();

  // Start on the preset of the first view (T-036: the site opens inside, on the overview).
  const initialPreset = useRef(presetFor(viewMode)).current;
  const startPos = useRef(new THREE.Vector3(...initialPreset.position));
  const startTarget = useRef(new THREE.Vector3(...initialPreset.target));
  const desiredPos = useRef(new THREE.Vector3(...initialPreset.position));
  const desiredTarget = useRef(new THREE.Vector3(...initialPreset.target));
  const firstRun = useRef(true);

  const isAnimating = useRef(false);
  const animElapsed = useRef(0);
  const animStartedAt = useRef(0);
  const glideDuration = useRef(GLIDE_DURATION);
  const lastCameraReset = useRef(cameraResetNonce);

  useEffect(() => {
    const preset = presetFor(viewMode);
    // First mount: snap to the load view instead of gliding, so the first frame matches the poster.
    if (firstRun.current) {
      firstRun.current = false;
      camera.position.set(...preset.position);
      if (controlsRef.current) {
        controlsRef.current.target.set(...preset.target);
        controlsRef.current.update();
      }
      return;
    }

    startPos.current.copy(camera.position);
    if (controlsRef.current) {
      startTarget.current.copy(controlsRef.current.target);
      // Pause OrbitControls damping while gliding so residual drag inertia never fights the transition
      controlsRef.current.enableDamping = false;
    } else {
      startTarget.current.copy(desiredTarget.current);
    }

    desiredPos.current.set(...preset.position);
    desiredTarget.current.set(...preset.target);
    const isReset = cameraResetNonce !== lastCameraReset.current;
    lastCameraReset.current = cameraResetNonce;
    glideDuration.current = isReset
      ? prefersReducedMotion()
        ? RESET_GLIDE_DURATION_REDUCED
        : RESET_GLIDE_DURATION
      : GLIDE_DURATION;

    animElapsed.current = 0;
    animStartedAt.current = performance.now();
    isAnimating.current = true;
  }, [viewMode, resetNonce, cameraResetNonce, camera]);

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    // Hold Space: left-drag pans instead of orbiting.
    const left = sceneBus.panMode ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
    if (controls.mouseButtons.LEFT !== left) controls.mouseButtons.LEFT = left;

    if (!isAnimating.current) return;

    const dt = Math.min(delta, 0.05);
    animElapsed.current += dt;
    const rawT = Math.min(1, animElapsed.current / glideDuration.current);
    // Smooth ease-out cubic: brisk start, silky landing
    const ease = 1 - Math.pow(1 - rawT, 3);

    camera.position.lerpVectors(startPos.current, desiredPos.current, ease);
    controls.target.lerpVectors(startTarget.current, desiredTarget.current, ease);
    controls.update();

    if (rawT >= 1) {
      camera.position.copy(desiredPos.current);
      controls.target.copy(desiredTarget.current);
      controls.update();
      controls.enableDamping = true;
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
        // Ignore stray pointer/wheel ticks within 80ms of a programmatic view toggle (e.g. pressing F)
        if (performance.now() - animStartedAt.current > 80) {
          isAnimating.current = false;
          if (controlsRef.current) controlsRef.current.enableDamping = true;
        }
        onDragChange?.(true);
      }}
      onEnd={() => {
        onDragChange?.(false);
      }}
    />
  );
}
