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
  const userInteractedRef = useRef(false);

  const selectView = useCallback((mode: ViewMode) => {
    userInteractedRef.current = true;
    setViewMode(mode);
    setResetNonce((n) => n + 1);
  }, []);

  // On first load, show the sunlit Solarpunk property, then glide smoothly inside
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

  return (
    <main className={`app-shell ${evening ? 'theme-evening' : 'theme-day'}`}>
      <div className="canvas-stage">
        <SceneErrorBoundary>
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{
              position: EXTERIOR_CAMERA.position,
              fov: 38,
              near: 0.1,
              far: 90,
            }}
          >
            <LivingRoomScene
              viewMode={viewMode}
              evening={evening}
              resetNonce={resetNonce}
              onSelectView={selectView}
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

      <DetailDrawer
        stationId={activeStation}
        onClose={() => selectView('overview')}
      />
    </main>
  );
}

export default App;
