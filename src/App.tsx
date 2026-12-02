import * as THREE from 'three';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { DetailDrawer } from './components/DetailDrawer';
import { Hud, LightingMode } from './components/Hud';
import { SceneErrorBoundary } from './components/SceneErrorBoundary';
import { EXTERIOR_CAMERA, StationId, ViewMode } from './data/stations';
import { LivingRoomScene } from './scene/LivingRoomScene';

function isLocalEvening(): boolean {
  const hour = new Date().getHours();
  if (hour >= 19 || hour < 7) return true;
  if (typeof window !== 'undefined' && window.matchMedia?.('(prefers-color-scheme: dark)').matches) {
    return hour >= 17 || hour < 8;
  }
  return false;
}

export function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('exterior');
  const [lightingMode, setLightingMode] = useState<LightingMode>('auto');
  const [autoEvening, setAutoEvening] = useState<boolean>(() => isLocalEvening());
  const [resetNonce, setResetNonce] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [hoverVerb, setHoverVerb] = useState<string | null>(null);
  const [propToast, setPropToast] = useState<string | null>(null);

  const userInteractedRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);

  // Keep Auto mode synced with the visitor's local clock
  useEffect(() => {
    const interval = window.setInterval(() => {
      setAutoEvening(isLocalEvening());
    }, 60_000);
    return () => window.clearInterval(interval);
  }, []);

  const evening = useMemo(() => {
    if (lightingMode === 'auto') return autoEvening;
    return lightingMode === 'evening';
  }, [lightingMode, autoEvening]);

  const cycleLighting = useCallback(() => {
    setLightingMode((prev) =>
      prev === 'auto' ? (autoEvening ? 'day' : 'evening') : prev === 'day' ? 'evening' : 'auto',
    );
  }, [autoEvening]);

  const selectView = useCallback((mode: ViewMode) => {
    userInteractedRef.current = true;
    setViewMode(mode);
    setResetNonce((n) => n + 1);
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
    setPropToast(message);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setPropToast(null), 3800);
  }, []);

  // On first load, show the sunlit rural Solarpunk property, then glide smoothly inside
  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (!userInteractedRef.current) {
        setViewMode('overview');
      }
    }, 2400);
    return () => window.clearTimeout(timer);
  }, []);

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
      <div className={`canvas-stage ${cursorClass}`}>
        <SceneErrorBoundary>
          <Canvas
            shadows="soft"
            dpr={[1, 2]}
            gl={{ antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 1.08 }}
            camera={{
              position: EXTERIOR_CAMERA.position,
              fov: 38,
              near: 0.1,
              far: 95,
            }}
          >
            <LivingRoomScene
              viewMode={viewMode}
              evening={evening}
              resetNonce={resetNonce}
              onSelectView={selectView}
              onHoverChange={handleHoverChange}
              onDragChange={setIsDragging}
              onInspectProp={handleInspectProp}
            />
          </Canvas>
        </SceneErrorBoundary>
      </div>

      <Hud
        viewMode={viewMode}
        lightingMode={lightingMode}
        evening={evening}
        onSelectView={selectView}
        onCycleLighting={cycleLighting}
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
