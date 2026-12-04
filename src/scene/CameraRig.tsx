import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import { sceneBus } from './sceneBus';
import { cameraMotion } from './cameraMotion';
import { GLIDE_DURATION } from './cameraTiming';
import { CAMERA_COMMAND_EVENT, CAMERA_GESTURE_EVENT, CameraCommand } from './cameraCommands';
import {
  EXTERIOR_CAMERA,
  OVERVIEW_CAMERA_PORTRAIT,
  STATIONS,
  ViewMode,
  isPortraitAspect,
  overviewCameraFor,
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
/** + / − buttons and double-tap focus. */
const STEP_GLIDE_DURATION = 0.38;
const STEP_ZOOM = 0.72;
const DOUBLE_TAP_MS = 320;
const DOUBLE_TAP_PX = 32;

/** Landscape FOV; portrait screens use the portrait preset's wider FOV in every view. */
const FOV_LANDSCAPE = 38;
const COARSE = typeof window !== 'undefined' && (window.matchMedia?.('(pointer: coarse)').matches ?? false);

/** Target clamp: the Studio interior inside, the property outside (T-038 #98). */
const BOUNDS_INSIDE = new THREE.Box3(new THREE.Vector3(-5.4, 0.2, -4.4), new THREE.Vector3(5.4, 2.6, 4.6));
const BOUNDS_OUTSIDE = new THREE.Box3(new THREE.Vector3(-16, 0.2, -16), new THREE.Vector3(16, 4, 18));

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false);
}

function portraitNow(): boolean {
  return typeof window !== 'undefined' && isPortraitAspect(window.innerWidth, window.innerHeight);
}

function presetFor(viewMode: ViewMode) {
  if (viewMode === 'exterior') return EXTERIOR_CAMERA;
  if (viewMode === 'overview') return overviewCameraFor(window.innerWidth, window.innerHeight);
  return STATIONS[viewMode].camera;
}

function fovFor(portrait: boolean) {
  return portrait ? OVERVIEW_CAMERA_PORTRAIT.fov : FOV_LANDSCAPE;
}

/** Distance limits. Portrait: far enough out to see the whole Studio in a phone width. */
function distanceLimits(portrait: boolean) {
  return portrait ? { min: 3.6, max: 40 } : { min: 3.2, max: 26 };
}

const _offset = new THREE.Vector3();
const _clamped = new THREE.Vector3();
const _ndc = new THREE.Vector2();
const _ray = new THREE.Raycaster();
const _floor = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
const _hit = new THREE.Vector3();

export function CameraRig({ viewMode, resetNonce, cameraResetNonce = 0, onDragChange }: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera, gl, scene } = useThree();
  const perspective = camera as THREE.PerspectiveCamera;

  // Start on the preset of the first view (T-036: the site opens inside, on the overview).
  const initialPreset = useRef(presetFor(viewMode)).current;
  const startPos = useRef(new THREE.Vector3(...initialPreset.position));
  const startTarget = useRef(new THREE.Vector3(...initialPreset.target));
  const desiredPos = useRef(new THREE.Vector3(...initialPreset.position));
  const desiredTarget = useRef(new THREE.Vector3(...initialPreset.target));
  const firstRun = useRef(true);
  const portrait = useRef(portraitNow());
  const viewModeRef = useRef(viewMode);
  viewModeRef.current = viewMode;
  const gestured = useRef(false);

  const isAnimating = useRef(false);
  const animElapsed = useRef(0);
  const animStartedAt = useRef(0);
  const glideDuration = useRef(GLIDE_DURATION);
  const lastCameraReset = useRef(cameraResetNonce);

  const markGesture = () => {
    if (gestured.current) return;
    gestured.current = true;
    // The one-time touch hint (Hud.tsx) listens for this.
    window.dispatchEvent(new Event(CAMERA_GESTURE_EVENT));
  };

  /** Glide the camera + orbit target to a new pose. */
  const glideTo = (pos: THREE.Vector3, target: THREE.Vector3, duration: number) => {
    const controls = controlsRef.current;
    startPos.current.copy(camera.position);
    if (controls) {
      startTarget.current.copy(controls.target);
      // Pause OrbitControls damping while gliding so residual drag inertia never fights the transition
      controls.enableDamping = false;
    } else {
      startTarget.current.copy(desiredTarget.current);
    }
    desiredPos.current.copy(pos);
    desiredTarget.current.copy(target);
    glideDuration.current = duration;
    animElapsed.current = 0;
    animStartedAt.current = performance.now();
    isAnimating.current = true;
  };

  const applyLens = (isPortrait: boolean) => {
    portrait.current = isPortrait;
    perspective.fov = fovFor(isPortrait);
    perspective.updateProjectionMatrix();
    const controls = controlsRef.current;
    if (controls) {
      const lim = distanceLimits(isPortrait);
      controls.minDistance = lim.min;
      controls.maxDistance = lim.max;
    }
  };

  useEffect(() => {
    const preset = presetFor(viewMode);
    // First mount: snap to the load view instead of gliding, so the first frame matches the poster.
    if (firstRun.current) {
      firstRun.current = false;
      applyLens(portraitNow());
      camera.position.set(...preset.position);
      if (controlsRef.current) {
        controlsRef.current.target.set(...preset.target);
        controlsRef.current.update();
      }
      return;
    }
    const isReset = cameraResetNonce !== lastCameraReset.current;
    lastCameraReset.current = cameraResetNonce;
    glideTo(
      new THREE.Vector3(...preset.position),
      new THREE.Vector3(...preset.target),
      isReset ? (prefersReducedMotion() ? RESET_GLIDE_DURATION_REDUCED : RESET_GLIDE_DURATION) : GLIDE_DURATION,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewMode, resetNonce, cameraResetNonce, camera]);

  // Rotating a phone (portrait <-> landscape) swaps the lens; on the load view it also re-frames.
  useEffect(() => {
    const onResize = () => {
      const next = portraitNow();
      if (next === portrait.current) return;
      applyLens(next);
      if (viewModeRef.current === 'overview') {
        const p = overviewCameraFor(window.innerWidth, window.innerHeight);
        glideTo(new THREE.Vector3(...p.position), new THREE.Vector3(...p.target), RESET_GLIDE_DURATION_REDUCED);
      }
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // + / − buttons (HUD view controls).
  useEffect(() => {
    const onCommand = (e: Event) => {
      const action = (e as CustomEvent<CameraCommand>).detail;
      const controls = controlsRef.current;
      if (!controls) return;
      if (action === 'zoom-in' || action === 'zoom-out') {
        const base = isAnimating.current ? desiredTarget.current : controls.target;
        const fromPos = isAnimating.current ? desiredPos.current : camera.position;
        _offset.copy(fromPos).sub(base);
        const lim = distanceLimits(portrait.current);
        const dist = THREE.MathUtils.clamp(
          _offset.length() * (action === 'zoom-in' ? STEP_ZOOM : 1 / STEP_ZOOM),
          lim.min,
          lim.max,
        );
        _offset.setLength(dist);
        glideTo(base.clone().add(_offset), base.clone(), prefersReducedMotion() ? 0.12 : STEP_GLIDE_DURATION);
        markGesture();
      }
    };
    window.addEventListener(CAMERA_COMMAND_EVENT, onCommand);
    return () => window.removeEventListener(CAMERA_COMMAND_EVENT, onCommand);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [camera]);

  // Touch: two-finger twist rotates around the target (OrbitControls has no twist), and a
  // double-tap glides to focus the tapped spot. Pinch zoom + one-finger pan stay with OrbitControls.
  useEffect(() => {
    const el = gl.domElement.parentElement ?? gl.domElement;
    const touches = new Map<number, { x: number; y: number }>();
    let lastAngle: number | null = null;
    let lastTap: { x: number; y: number; t: number } | null = null;
    let tapStart: { x: number; y: number; t: number } | null = null;

    const angle = () => {
      const [a, b] = Array.from(touches.values());
      return Math.atan2(b.y - a.y, b.x - a.x);
    };

    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      // Event timestamps, not handler time: a busy frame must not turn a tap into a long press.
      tapStart = touches.size === 1 ? { x: e.clientX, y: e.clientY, t: e.timeStamp } : null;
      lastAngle = touches.size === 2 ? angle() : null;
    };
    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== 'touch' || !touches.has(e.pointerId)) return;
      touches.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (touches.size === 2 && lastAngle !== null) {
        const a = angle();
        let d = a - lastAngle;
        if (d > Math.PI) d -= Math.PI * 2;
        if (d < -Math.PI) d += Math.PI * 2;
        lastAngle = a;
        const controls = controlsRef.current;
        if (controls && Math.abs(d) > 0.0005 && !isAnimating.current) {
          // Twisting clockwise (d > 0 in screen coords) turns the room clockwise (camera orbits CCW around +Y).
          _offset.copy(camera.position).sub(controls.target).applyAxisAngle(THREE.Object3D.DEFAULT_UP, d);
          camera.position.copy(controls.target).add(_offset);
          controls.update();
          markGesture();
        }
      }
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerType !== 'touch') return;
      touches.delete(e.pointerId);
      lastAngle = touches.size === 2 ? angle() : null;
      const start = tapStart;
      tapStart = null;
      if (!start || touches.size > 0) return;
      const now = e.timeStamp;
      const isTap = now - start.t < 350 && Math.hypot(e.clientX - start.x, e.clientY - start.y) < 12;
      if (!isTap) {
        lastTap = null;
        return;
      }
      if (lastTap && now - lastTap.t < DOUBLE_TAP_MS && Math.hypot(e.clientX - lastTap.x, e.clientY - lastTap.y) < DOUBLE_TAP_PX) {
        lastTap = null;
        focusAt(e.clientX, e.clientY);
      } else {
        lastTap = { x: e.clientX, y: e.clientY, t: now };
      }
    };

    const focusAt = (clientX: number, clientY: number) => {
      const controls = controlsRef.current;
      // A first tap may have opened a station (its glide is running): leave that alone.
      if (!controls || isAnimating.current || viewModeRef.current !== 'overview' && viewModeRef.current !== 'exterior') return;
      const rect = gl.domElement.getBoundingClientRect();
      _ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
      _ray.setFromCamera(_ndc, camera);
      const hits = _ray.intersectObjects(scene.children, true).filter((h) => (h.object as THREE.Mesh).isMesh && h.object.visible);
      if (hits.length) _hit.copy(hits[0].point);
      else if (!_ray.ray.intersectPlane(_floor, _hit)) return;
      _hit.y = THREE.MathUtils.clamp(_hit.y, 0.4, 1.6);
      clampTarget(_hit);
      _offset.copy(camera.position).sub(controls.target);
      const lim = distanceLimits(portrait.current);
      _offset.setLength(THREE.MathUtils.clamp(_offset.length() * 0.55, lim.min + 1.2, lim.max));
      glideTo(_hit.clone().add(_offset), _hit.clone(), prefersReducedMotion() ? 0.15 : 0.5);
      markGesture();
    };

    el.addEventListener('pointerdown', onDown, { passive: true });
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp, { passive: true });
    window.addEventListener('pointercancel', onUp, { passive: true });
    return () => {
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gl, camera, scene]);

  const clampTarget = (v: THREE.Vector3) => {
    const box = viewModeRef.current === 'exterior' ? BOUNDS_OUTSIDE : BOUNDS_INSIDE;
    return box.clampPoint(v, v);
  };

  // `?cam-probe` (scripts/mobile-audit): read-only hook for the audit to measure the framing and renderer stats.
  useEffect(() => {
    if (!new URLSearchParams(window.location.search).has('cam-probe')) return;
    const origRender = gl.render.bind(gl);
    let lastMainCalls = 0;
    let lastMainTriangles = 0;
    gl.render = ((s: THREE.Object3D, c: THREE.Camera) => {
      origRender(s, c);
      if (s === scene && c === camera) {
        lastMainCalls = gl.info.render.calls;
        lastMainTriangles = gl.info.render.triangles;
      }
    }) as typeof gl.render;

    const project = (x: number, y: number, z: number) => {
      const v = new THREE.Vector3(x, y, z).project(camera);
      return { x: Math.round(((v.x + 1) / 2) * window.innerWidth), y: Math.round(((1 - v.y) / 2) * window.innerHeight) };
    };
    (window as unknown as { __mennovgProbe: unknown }).__mennovgProbe = {
      project,
      rendererInfo: () => ({
        calls: lastMainCalls || gl.info.render.calls,
        triangles: lastMainTriangles || gl.info.render.triangles,
        textures: gl.info.memory.textures,
        geometries: gl.info.memory.geometries,
        programs: gl.info.programs?.length ?? 0,
        dpr: gl.getPixelRatio(),
      }),
      state: () => {
        const t = controlsRef.current?.target;
        const p = camera.position;
        const menno = project(sceneBus.mennoPos.x, 1.1, sceneBus.mennoPos.z);
        return {
          position: [p.x, p.y, p.z].map((n) => +n.toFixed(3)),
          target: t ? [t.x, t.y, t.z].map((n) => +n.toFixed(3)) : null,
          distance: t ? +p.distanceTo(t).toFixed(3) : null,
          azimuth: t ? +Math.atan2(p.x - t.x, p.z - t.z).toFixed(3) : null,
          fov: perspective.fov,
          menno,
          mennoFraction: +(menno.x / window.innerWidth).toFixed(3),
          dog: project(sceneBus.dogPos[0], 0.35, sceneBus.dogPos[1]),
        };
      },
    };
    return () => {
      gl.render = origRender;
    };
  }, [camera, gl, perspective, scene]);

  // Tell the DOM pin layout when the camera pose changed (position, rotation, fov, zoom, aspect).
  const lastPose = useRef(new Float64Array(10).fill(NaN));
  useFrame(() => {
    const p = perspective.position;
    const q = perspective.quaternion;
    const last = lastPose.current;
    let moved = false;
    const check = (i: number, v: number) => {
      if (!(Math.abs(v - last[i]) <= 1e-6)) {
        last[i] = v;
        moved = true;
      }
    };
    check(0, p.x);
    check(1, p.y);
    check(2, p.z);
    check(3, q.x);
    check(4, q.y);
    check(5, q.z);
    check(6, q.w);
    check(7, perspective.fov);
    check(8, perspective.zoom);
    check(9, perspective.aspect);
    if (moved) cameraMotion.bump();
  });

  useFrame((_, delta) => {
    const controls = controlsRef.current;
    if (!controls) return;

    // Hold Space: left-drag pans instead of orbiting.
    const left = sceneBus.panMode ? THREE.MOUSE.PAN : THREE.MOUSE.ROTATE;
    if (controls.mouseButtons.LEFT !== left) controls.mouseButtons.LEFT = left;

    if (!isAnimating.current) {
      // Keep the orbit target inside the Studio / property: shift camera and target together.
      _clamped.copy(controls.target);
      clampTarget(_clamped);
      if (_clamped.distanceToSquared(controls.target) > 1e-8) {
        _offset.copy(_clamped).sub(controls.target);
        controls.target.add(_offset);
        camera.position.add(_offset);
        controls.update();
      }
      return;
    }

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

  const initialLimits = distanceLimits(portrait.current);
  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      minDistance={initialLimits.min}
      maxDistance={initialLimits.max}
      minPolarAngle={0.22}
      maxPolarAngle={Math.PI / 2 - 0.12}
      zoomSpeed={0.9}
      // Phones (T-038 #98): one finger pans like a map, two fingers pinch-zoom (and pan);
      // the twist and double-tap are handled above.
      touches={{ ONE: THREE.TOUCH.PAN, TWO: THREE.TOUCH.DOLLY_PAN }}
      // Touch pans glide over the floor instead of the screen plane, so the room never tilts away;
      // desktop Space+drag keeps its screen-plane pan.
      screenSpacePanning={!COARSE}
      onStart={() => {
        // Ignore stray pointer/wheel ticks within 80ms of a programmatic view toggle (e.g. pressing F)
        if (performance.now() - animStartedAt.current > 80) {
          isAnimating.current = false;
          if (controlsRef.current) controlsRef.current.enableDamping = true;
        }
        markGesture();
        onDragChange?.(true);
      }}
      onEnd={() => {
        onDragChange?.(false);
      }}
    />
  );
}
