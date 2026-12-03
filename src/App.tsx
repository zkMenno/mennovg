import * as THREE from 'three';
import { lazy, Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { Hud } from './components/Hud';
import { LightingMode, isDuskOrNight, isNight, timeState } from './scene/timeOfDay';
import { SceneErrorBoundary } from './components/SceneErrorBoundary';
import { EXTERIOR_CAMERA, StationId, ViewMode } from './data/stations';
import { LivingRoomScene } from './scene/LivingRoomScene';
import { detectInitialTier, QualityTier, tierDpr } from './scene/PerformanceGovernor';
import { soundscape } from './scene/soundscape';

const DetailDrawer = lazy(() =>
  import('./components/DetailDrawer').then((m) => ({ default: m.DetailDrawer })),
);

export function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('exterior');
  const [lightingMode, setLightingMode] = useState<LightingMode>('cycle');
  const [evening, setEvening] = useState<boolean>(() => isNight(timeState.hours));
  const [duskActive, setDuskActive] = useState<boolean>(() => isDuskOrNight(timeState.hours));
  const [qualityTier, setQualityTier] = useState<QualityTier>(() => detectInitialTier());
  const [soundOn, setSoundOn] = useState(false);
  const [hasMoved, setHasMoved] = useState(false);
  const [resetNonce, setResetNonce] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [hoverVerb, setHoverVerb] = useState<string | null>(null);
  const [propToast, setPropToast] = useState<string | null>(null);

  const [sceneReady, setSceneReady] = useState(false);

  const userInteractedRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);

  const handleSceneReady = useCallback(() => {
    setSceneReady(true);
  }, []);

  // Safety net: never leave the loading screen up if WebGL or an asset stalls
  useEffect(() => {
    const fallback = window.setTimeout(() => setSceneReady(true), 6000);
    return () => window.clearTimeout(fallback);
  }, []);

  // Fade out and remove the instant HTML boot splash once the first 3D frames render,
  // then quietly preload the DetailDrawer chunk on idle so opening a station is instant.
  useEffect(() => {
    if (!sceneReady) return;
    const loader = document.getElementById('boot-loader');
    const preloadTimer = window.setTimeout(() => {
      void import('./components/DetailDrawer');
    }, 1200);
    if (!loader) return () => window.clearTimeout(preloadTimer);
    const bar = document.getElementById('boot-bar');
    if (bar) {
      bar.classList.add('has-progress');
      bar.style.width = '100%';
    }
    const hideTimer = window.setTimeout(() => {
      loader.classList.add('is-hidden');
    }, 100);
    const removeTimer = window.setTimeout(() => {
      loader.remove();
    }, 700);
    return () => {
      window.clearTimeout(preloadTimer);
      window.clearTimeout(hideTimer);
      window.clearTimeout(removeTimer);
    };
  }, [sceneReady]);

  useEffect(() => {
    timeState.mode = lightingMode;
  }, [lightingMode]);

  // Only re-render App when day/dusk/night booleans actually flip (not 4x/sec for the clock!).
  // The live HUD clock updates inside its own tiny isolated component.
  useEffect(() => {
    const interval = window.setInterval(() => {
      const nextEvening = isNight(timeState.hours);
      const nextDusk = isDuskOrNight(timeState.hours);
      setEvening((prev) => (prev === nextEvening ? prev : nextEvening));
      setDuskActive((prev) => (prev === nextDusk ? prev : nextDusk));
    }, 400);
    return () => window.clearInterval(interval);
  }, []);

  const cycleLighting = useCallback(() => {
    setLightingMode((prev) =>
      prev === 'cycle' ? 'auto' : prev === 'auto' ? 'day' : prev === 'day' ? 'evening' : 'cycle',
    );
  }, []);

  const toggleSound = useCallback(() => {
    setSoundOn(soundscape.toggle());
  }, []);

  const handleDragChange = useCallback((dragging: boolean) => {
    setIsDragging(dragging);
    if (dragging) setHasMoved(true);
  }, []);

  const selectView = useCallback((mode: ViewMode) => {
    userInteractedRef.current = true;
    setHasMoved(true);
    setViewMode(mode);
    setResetNonce((n) => n + 1);
    if (mode !== 'exterior' && mode !== 'overview') {
      soundscape.playSfx('click');
    }
  }, []);

  const handleHoverChange = useCallback((hovering: boolean, verb?: string) => {
    setHoverVerb((prev) => {
      if (hovering) return verb ?? 'Inspect';
      return verb === undefined || prev === verb ? null : prev;
    });
  }, []);

  const handleInspectProp = useCallback((message: string) => {
    setHasMoved(true);
    setPropToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setPropToast(null), 3800);
  }, []);

  // Once the 3D scene is ready, show the sunlit Solarpunk property, then glide inside
  useEffect(() => {
    if (!sceneReady) return;
    const timer = window.setTimeout(() => {
      if (!userInteractedRef.current) {
        setViewMode('overview');
      }
    }, 2400);
    return () => window.clearTimeout(timer);
  }, [sceneReady]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setViewMode((prev) => (prev === 'exterior' ? 'exterior' : 'overview'));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const activeStation: StationId | null =
    viewMode === 'exterior' || viewMode === 'overview' ? null : viewMode;

  const cursorClass = isDragging
    ? 'cursor-grabbing'
    : hoverVerb
      ? 'cursor-pointer'
      : 'cursor-grab';

  return (
    <main className={`app-shell ${evening ? 'theme-evening' : 'theme-day'}`}>
      <div className={`canvas-stage ${cursorClass}`} onWheel={() => setHasMoved(true)}>
        <SceneErrorBoundary onError={handleSceneReady}>
          <Canvas
            shadows="soft"
            dpr={tierDpr(qualityTier)}
            gl={{
              antialias: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.08,
            }}
            camera={{
              position: EXTERIOR_CAMERA.position,
              fov: 38,
              near: 0.5,
              far: 170,
            }}
          >
            <LivingRoomScene
              viewMode={viewMode}
              evening={evening}
              duskActive={duskActive}
              resetNonce={resetNonce}
              qualityTier={qualityTier}
              onQualityTierChange={setQualityTier}
              onSelectView={selectView}
              onHoverChange={handleHoverChange}
              onDragChange={handleDragChange}
              onInspectProp={handleInspectProp}
              onSceneReady={handleSceneReady}
            />
          </Canvas>
        </SceneErrorBoundary>
      </div>

      <Hud
        viewMode={viewMode}
        lightingMode={lightingMode}
        soundOn={soundOn}
        showHint={!hasMoved}
        onSelectView={selectView}
        onCycleLighting={cycleLighting}
        onToggleSound={toggleSound}
        onResetView={() => selectView(viewMode === 'exterior' ? 'overview' : 'exterior')}
      />

      {(propToast || hoverVerb) && !activeStation && (
        <div className={`action-toast ${propToast ? 'action-toast--message' : ''}`} role="status">
          {propToast ?? hoverVerb}
        </div>
      )}

      {activeStation && (
        <Suspense fallback={null}>
          <DetailDrawer
            stationId={activeStation}
            evening={evening}
            onClose={() => selectView('overview')}
          />
        </Suspense>
      )}
    </main>
  );
}

export default App;
