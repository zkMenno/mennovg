import { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { EXTERIOR_CAMERA, OVERVIEW_CAMERA_PORTRAIT, ViewMode, isPortraitAspect, overviewCameraFor } from '../data/stations';
import { LivingRoomScene } from './LivingRoomScene';
import { QualityTier, tierDpr } from './qualityTier';
import { PerfProbe } from './PerfProbe';
import type { SceneIconName } from '../components/SceneIcon';
import { safeCompileAsync } from './safeCompile';

// Re-exported so the app shell reads it from this lazily loaded chunk (WalkingMenno pulls in three.js).
export { nearestInteractable } from './WalkingMenno';

// User Timing marks for profiling the first load (DevTools Performance panel / T-036 numbers).
performance.mark('studio:chunk');

/** `?poster-capture` (scripts/capture-poster.mjs): freeze on the first frame so it can be screenshotted. */
const POSTER_CAPTURE =
  typeof window !== 'undefined' && new URLSearchParams(window.location.search).has('poster-capture');

export interface StudioCanvasProps {
  initialViewMode: ViewMode;
  viewMode: ViewMode;
  evening: boolean;
  duskActive: boolean;
  resetNonce: number;
  cameraResetNonce: number;
  qualityTier: QualityTier;
  onQualityTierChange: (tier: QualityTier) => void;
  onSelectView: (mode: ViewMode) => void;
  onHoverChange: (hovering: boolean, verb?: string) => void;
  onDragChange: (dragging: boolean) => void;
  onInspectProp: (message: string, icon?: SceneIconName) => void;
  /** The first fully compiled Studio frame is on screen (poster can crossfade away). */
  onFirstFrame: () => void;
  /** The outdoor grounds have mounted (F / front door can glide outside). */
  onGroundsReady: () => void;
  /** A detail sheet is open. On phones it covers the whole screen, so rendering pauses. */
  sheetOpen?: boolean;
}

const PHONE_SHEET_QUERY = '(max-width: 640px)';

/** True while a phone-width viewport is active (the About/deck sheets are full-screen there). */
function usePhoneSheet(): boolean {
  const [match, setMatch] = useState(() => typeof window !== 'undefined' && window.matchMedia(PHONE_SHEET_QUERY).matches);
  useEffect(() => {
    const mq = window.matchMedia(PHONE_SHEET_QUERY);
    const on = () => setMatch(mq.matches);
    mq.addEventListener('change', on);
    return () => mq.removeEventListener('change', on);
  }, []);
  return match;
}

/**
 * Holds rendering until every shader of the first view is compiled (compileAsync uses
 * KHR_parallel_shader_compile where available, off the main thread), then renders and
 * reports the first frame. Placed last in the tree so it runs after the scene has mounted.
 */
function FirstFrameGate({
  onFirstFrame,
  onCompiled,
}: {
  onFirstFrame: () => void;
  onCompiled: () => void;
}) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const frames = useRef(0);
  const done = useRef(false);

  useEffect(() => {
    let cancelled = false;
    performance.mark('studio:mounted');
    const start = () => {
      performance.mark('studio:compiled');
      if (!cancelled) onCompiled();
    };
    safeCompileAsync(gl, scene, camera).then(start, start);
    return () => {
      cancelled = true;
    };
  }, [gl, scene, camera, onCompiled]);

  useFrame(() => {
    if (done.current) return;
    frames.current += 1;
    // Frame 1 has been drawn when frame 2's callbacks run.
    if (frames.current >= 2) {
      done.current = true;
      performance.mark('studio:first-frame');
      document.documentElement.dataset.firstFrame = String(Math.round(performance.now()));
      onFirstFrame();
    }
  });
  return null;
}

export default function StudioCanvas({
  initialViewMode,
  onFirstFrame,
  onGroundsReady,
  qualityTier,
  sheetOpen = false,
  ...sceneProps
}: StudioCanvasProps) {
  const [compiled, setCompiled] = useState(false);
  const handleCompiled = useCallback(() => setCompiled(true), []);
  const [firstFrameDone, setFirstFrameDone] = useState(false);
  const [groundsReady, setGroundsReady] = useState(false);
  // Canvas re-applies its props on every render, so StudioCanvas is the single owner of frameloop:
  // hold 'never' until shaders compile (and after frame 2 in poster-capture), then 'demand' on low tier.
  // Phones: nothing to draw behind a full-screen sheet, so save battery and main-thread time.
  const phoneSheet = usePhoneSheet();
  const covered = sheetOpen && phoneSheet && firstFrameDone;
  const frameloop: 'always' | 'demand' | 'never' =
    !compiled || (POSTER_CAPTURE && firstFrameDone) || covered
      ? 'never'
      : firstFrameDone && qualityTier === 'low'
        ? 'demand'
        : 'always';
  // Portrait screens start on the portrait load view and its wider lens (T-038 #99); CameraRig keeps
  // both in sync on rotation.
  const [initialCamera] = useState(() =>
    initialViewMode === 'exterior' ? EXTERIOR_CAMERA : overviewCameraFor(window.innerWidth, window.innerHeight),
  );
  const [initialFov] = useState(() =>
    isPortraitAspect(window.innerWidth, window.innerHeight) ? OVERVIEW_CAMERA_PORTRAIT.fov : 38,
  );

  // Inside first (T-036): mount the outdoor grounds after the first couple of seconds so initial
  // interactions inside the Studio stay stutter-free (F / Step outside mounts immediately).
  useEffect(() => {
    if (!firstFrameDone || groundsReady || POSTER_CAPTURE) return;
    let idleId = 0;
    const timer = window.setTimeout(() => {
      const ric = window.requestIdleCallback;
      if (ric) idleId = ric(() => setGroundsReady(true), { timeout: 2000 });
      else setGroundsReady(true);
    }, 2200);
    return () => {
      window.clearTimeout(timer);
      if (idleId && window.cancelIdleCallback) window.cancelIdleCallback(idleId);
    };
  }, [firstFrameDone, groundsReady]);

  useEffect(() => {
    if (groundsReady) onGroundsReady();
  }, [groundsReady, onGroundsReady]);

  // WebGL context loss (GPU reset, driver hiccup, VRAM pressure after the tab sat in the background)
  // blanks the canvas while the HTML pins and HUD stay up: the "white screen". Show the static poster
  // instead, then remount the Canvas on a fresh context (three's in-place restore leaves render
  // targets and postprocessing broken). A second loss also drops to the low quality tier.
  const [contextGen, setContextGen] = useState(0);
  const [contextLost, setContextLost] = useState(false);
  const lossCount = useRef(0);
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => {
      alive.current = false;
    };
  }, []);
  const tierRef = useRef(qualityTier);
  tierRef.current = qualityTier;
  const onTierChange = sceneProps.onQualityTierChange;
  const handleCreated = useCallback(
    ({ gl }: { gl: THREE.WebGLRenderer }) => {
      const canvas = gl.domElement;
      let remountTimer = 0;
      // r3f calls forceContextLoss when it disposes a Canvas: ignore events from a retired one.
      let retired = false;
      const remount = () => {
        if (retired || !alive.current) return;
        retired = true;
        window.clearTimeout(remountTimer);
        setCompiled(false);
        setContextGen((g) => g + 1);
      };
      canvas.addEventListener('webglcontextlost', (e) => {
        if (retired || !alive.current) return;
        e.preventDefault();
        lossCount.current += 1;
        console.warn(`[world] WebGL context lost (#${lossCount.current}), showing poster`);
        setContextLost(true);
        if (lossCount.current >= 2 && tierRef.current !== 'low') onTierChange('low');
        // No restore event within 3 s: build a new context anyway.
        remountTimer = window.setTimeout(remount, 3000);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        console.warn('[world] WebGL context restored, remounting scene');
        remount();
      });
    },
    [onTierChange],
  );

  const sceneEvening = sceneProps.evening;

  return (
    <>
    {contextLost && (
      <div className={sceneEvening ? 'poster-dark' : undefined} aria-hidden="true">
        <div className="boot-poster world-fallback" />
      </div>
    )}
    <Canvas
      key={contextGen}
      onCreated={handleCreated}
      // Nothing is drawn until FirstFrameGate has compiled the shaders.
      frameloop={frameloop}
      shadows="soft"
      dpr={tierDpr(qualityTier)}
      gl={{
        antialias: true,
        powerPreference: 'high-performance',
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
      }}
      camera={{
        position: initialCamera.position,
        fov: initialFov,
        near: 0.5,
        far: 170,
      }}
    >
      <LivingRoomScene
        {...sceneProps}
        qualityTier={qualityTier}
        groundsReady={groundsReady || initialViewMode === 'exterior'}
        afterFirstFrame={firstFrameDone}
      />
      <PerfProbe />
      <FirstFrameGate
        onCompiled={handleCompiled}
        onFirstFrame={() => {
          setFirstFrameDone(true);
          setContextLost(false);
          onFirstFrame();
        }}
      />
    </Canvas>
    </>
  );
}
