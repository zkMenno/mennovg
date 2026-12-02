import { StationId, ViewMode } from '../data/stations';
import { Atmosphere } from './Atmosphere';
import { CameraRig } from './CameraRig';
import { Room } from './Room';
import { SolarpunkProperty } from './SolarpunkProperty';
import { StationDnD } from './StationDnD';
import { StationEV } from './StationEV';
import { StationGarden } from './StationGarden';
import { StationMenno } from './StationMenno';

interface LivingRoomSceneProps {
  viewMode: ViewMode;
  evening: boolean;
  resetNonce: number;
  onSelectView: (mode: ViewMode) => void;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onDragChange?: (dragging: boolean) => void;
  onInspectProp?: (message: string) => void;
}

export function LivingRoomScene({
  viewMode,
  evening,
  resetNonce,
  onSelectView,
  onHoverChange,
  onDragChange,
  onInspectProp,
}: LivingRoomSceneProps) {
  const isExterior = viewMode === 'exterior';
  const activeStation: StationId | null =
    viewMode === 'exterior' || viewMode === 'overview' ? null : viewMode;

  return (
    <>
      {/* Sunny Ghibli sky blue in daytime, deep cozy twilight in evening */}
      <color attach="background" args={[evening ? '#1a2230' : '#c8e4f2']} />
      <fog attach="fog" args={[evening ? '#1a2230' : '#d8ecf4', 28, 62]} />

      {/* Warm storybook sunlight & sky/meadow hemisphere bounce */}
      <hemisphereLight
        args={[
          evening ? '#4b5f85' : '#eaf5ff',
          evening ? '#222b24' : '#9cbd67',
          evening ? 0.55 : 0.96,
        ]}
      />
      <ambientLight intensity={evening ? 0.22 : 0.36} color={evening ? '#8ba2c7' : '#fff7e8'} />

      {/* Crisp golden afternoon sun casting storybook shadows */}
      <directionalLight
        position={evening ? [-10, 12, 8] : [-12, 16, 10]}
        intensity={evening ? 0.45 : 1.85}
        color={evening ? '#9db6e0' : '#fff0d4'}
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={1}
        shadow-camera-far={44}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0005}
      />

      {/* Warm bounce fill */}
      <directionalLight
        position={[10, 8, 10]}
        intensity={evening ? 0.25 : 0.42}
        color={evening ? '#f7b97c' : '#ffe8c8'}
      />

      {/* Rural wind turbine, Ghibli clouds, motes/fireflies, vines, string lights & clickable cat */}
      <Atmosphere
        evening={evening}
        showInteriorProps={!isExterior}
        onHoverChange={onHoverChange}
        onInspectProp={onInspectProp}
      />

      {/* Rural Solarpunk homestead & clickable outdoor props */}
      <SolarpunkProperty
        isExterior={isExterior}
        evening={evening}
        onEnterHouse={() => onSelectView('overview')}
        onHoverChange={onHoverChange}
        onInspectProp={onInspectProp}
      />

      {/* Interior farmhouse living room & 4 interactive stations */}
      <group>
        <Room evening={evening} />
        <StationMenno
          active={activeStation === 'me'}
          showPin={!isExterior}
          evening={evening}
          onSelect={(id) => onSelectView(id)}
          onHoverChange={onHoverChange}
          onInspectProp={onInspectProp}
        />
        <StationGarden
          active={activeStation === 'garden'}
          showPin={!isExterior}
          evening={evening}
          onSelect={(id) => onSelectView(id)}
          onHoverChange={onHoverChange}
        />
        <StationDnD
          active={activeStation === 'dnd'}
          showPin={!isExterior}
          evening={evening}
          onSelect={(id) => onSelectView(id)}
          onHoverChange={onHoverChange}
          onInspectProp={onInspectProp}
        />
        <StationEV
          active={activeStation === 'ev'}
          showPin={!isExterior}
          evening={evening}
          onSelect={(id) => onSelectView(id)}
          onHoverChange={onHoverChange}
        />
      </group>

      <CameraRig
        viewMode={viewMode}
        resetNonce={resetNonce}
        onDragChange={onDragChange}
      />
    </>
  );
}
