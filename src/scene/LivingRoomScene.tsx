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
}

export function LivingRoomScene({
  viewMode,
  evening,
  resetNonce,
  onSelectView,
}: LivingRoomSceneProps) {
  const isExterior = viewMode === 'exterior';
  const activeStation: StationId | null =
    viewMode === 'exterior' || viewMode === 'overview' ? null : viewMode;

  return (
    <>
      {/* Sunny Ghibli sky blue in daytime, deep cozy twilight in evening */}
      <color attach="background" args={[evening ? '#1b2230' : '#cde6f2']} />
      <fog attach="fog" args={[evening ? '#1b2230' : '#dcecf2', 26, 56]} />

      {/* Warm storybook sunlight & sky/meadow hemisphere bounce */}
      <hemisphereLight
        args={[
          evening ? '#4b5f85' : '#e8f4ff',
          evening ? '#222b24' : '#9dbd68',
          evening ? 0.55 : 0.95,
        ]}
      />
      <ambientLight intensity={evening ? 0.2 : 0.35} color={evening ? '#8ba2c7' : '#fff7e8'} />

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
        shadow-camera-left={-16}
        shadow-camera-right={16}
        shadow-camera-top={16}
        shadow-camera-bottom={-16}
        shadow-bias={-0.0005}
      />

      {/* Warm bounce fill */}
      <directionalLight
        position={[10, 8, 10]}
        intensity={evening ? 0.25 : 0.42}
        color={evening ? '#f7b97c' : '#ffe8c8'}
      />

      {/* Atmospheric Ghibli clouds, sunlit motes/fireflies, draped vines, string lights & cat */}
      <Atmosphere evening={evening} />

      {/* Solarpunk exterior property & animated living roof */}
      <SolarpunkProperty
        isExterior={isExterior}
        evening={evening}
        onEnterHouse={() => onSelectView('overview')}
      />

      {/* Interior farmhouse living room & 4 interactive stations */}
      <group>
        <Room evening={evening} />
        <StationMenno
          active={activeStation === 'me'}
          showPin={!isExterior}
          onSelect={(id) => onSelectView(id)}
        />
        <StationGarden
          active={activeStation === 'garden'}
          showPin={!isExterior}
          evening={evening}
          onSelect={(id) => onSelectView(id)}
        />
        <StationDnD
          active={activeStation === 'dnd'}
          showPin={!isExterior}
          evening={evening}
          onSelect={(id) => onSelectView(id)}
        />
        <StationEV
          active={activeStation === 'ev'}
          showPin={!isExterior}
          evening={evening}
          onSelect={(id) => onSelectView(id)}
        />
      </group>

      <CameraRig viewMode={viewMode} resetNonce={resetNonce} />
    </>
  );
}
