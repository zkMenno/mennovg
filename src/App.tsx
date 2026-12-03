import * as THREE from 'three';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { DetailDrawer } from './components/DetailDrawer';
import { Hud } from './components/Hud';
import { LightingMode, isNight, timeState } from './scene/timeOfDay';
import { SceneErrorBoundary } from './components/SceneErrorBoundary';
import { EXTERIOR_CAMERA, StationId, ViewMode } from './data/stations';
import { LivingRoomScene } from './scene/LivingRoomScene';
import { soundscape } from './scene/soundscape';

export function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('exterior');
  const [lightingMode, setLightingMode] = useState<LightingMode>('cycle');
  const [evening, setEvening] = useState<boolean>(() => isNight(timeState.hours));
  const [clockHours, setClockHours] = useState<number>(timeState.hours);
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

  // Fade out and remove the instant HTML boot splash once the first 3D frames render
  useEffect(() => {
    if (!sceneReady) return;
    const loader = document.getElementById('boot-loader');
    if (!loader) return;
    const bar = document.getElementById('boot-bar');
    if (bar) {
      bar.classList.add('has-progress');
      bar.style.width = '100%';
    }
    const hideTimer = window.setTimeout(() => {
      loader.classList.add('is-hidden');
    }, 120);
    const removeTimer = window.setTimeout(() => {
      loader.remove();
    }, 750);
    return () => {
      window.clearTimeout(hideTimer);
      window.clearTimeout(removeTimer);
    };
  }, [sceneReady]);

  // The 3D scene advances the simulated clock; mirror it into React a few times a
  // second for night-dependent materials and the HUD clock.
  useEffect(() => {
    timeState.mode = lightingMode;
  }, [lightingMode]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setEvening(isNight(timeState.hours));
      setClockHours(timeState.hours);
    }, 250);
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
      // Only clear the tooltip if it still belongs to whatever just stopped
      // being hovered; another station may have taken over in the meantime.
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
            dpr={[1, 2]}
            gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
            camera={{
              position: EXTERIOR_CAMERA.position,
              fov: 38,
              // 0.5 (was 0.1) gives the depth buffer ~5x more precision; OrbitControls never gets closer than 3.2.
              near: 0.5,
              far: 170,
            }}
          >
            <LivingRoomScene
              viewMode={viewMode}
              evening={evening}
              resetNonce={resetNonce}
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
        clockHours={clockHours}
        soundOn={soundOn}
        showHint={!hasMoved}
        onSelectView={selectView}
        onCycleLighting={cycleLighting}
        onToggleSound={toggleSound}
        onResetView={() => selectView(viewMode === 'exterior' ? 'overview' : 'exterior')}
      />

      {/* Point-and-click action tooltip or interactive prop toast */}
      {(propToast || hoverVerb) && !activeStation && (
        <div className={`action-toast ${propToast ? 'action-toast--message' : ''}`} role="status">
          {propToast ?? hoverVerb}
        </div>
      )}

      <DetailDrawer
        stationId={activeStation}
        evening={evening}
        onClose={() => selectView('overview')}
      />
    </main>
  );
}

export default App;
