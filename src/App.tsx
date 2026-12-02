import { useCallback, useEffect, useRef, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { DetailDrawer } from './components/DetailDrawer';
import { Hud } from './components/Hud';
import { SceneErrorBoundary } from './components/SceneErrorBoundary';
import { EXTERIOR_CAMERA, StationId, ViewMode } from './data/stations';
import { LivingRoomScene } from './scene/LivingRoomScene';

export function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('exterior');
  const [evening, setEvening] = useState(false);
  const [resetNonce, setResetNonce] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [hoverVerb, setHoverVerb] = useState<string | null>(null);
  const [propToast, setPropToast] = useState<string | null>(null);

  const userInteractedRef = useRef(false);
  const toastTimerRef = useRef<number | null>(null);

  const selectView = useCallback((mode: ViewMode) => {
    userInteractedRef.current = true;
    setViewMode(mode);
    setResetNonce((n) => n + 1);
  }, []);

  const handleHoverChange = useCallback((hovering: boolean, verb?: string) => {
    setHoverVerb(hovering ? verb ?? 'Inspect' : null);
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
            shadows
            dpr={[1, 2]}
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
        evening={evening}
        onSelectView={selectView}
        onToggleEvening={() => setEvening((prev) => !prev)}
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
        onClose={() => selectView('overview')}
      />
    </main>
  );
}

export default App;
