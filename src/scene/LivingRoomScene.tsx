import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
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

const DAY_SKY = new THREE.Color('#c8e4f2');
const DUSK_SKY = new THREE.Color('#e29d76');
const NIGHT_SKY = new THREE.Color('#1a2230');

const DAY_FOG = new THREE.Color('#d8ecf4');
const DUSK_FOG = new THREE.Color('#e6a985');
const NIGHT_FOG = new THREE.Color('#1a2230');

const DAY_SUN = new THREE.Color('#fff0d4');
const DUSK_SUN = new THREE.Color('#ff9d5c');
const NIGHT_MOON = new THREE.Color('#9db6e0');

const DAY_HEMI_SKY = new THREE.Color('#eaf5ff');
const NIGHT_HEMI_SKY = new THREE.Color('#4b5f85');
const DAY_HEMI_GND = new THREE.Color('#9cbd67');
const NIGHT_HEMI_GND = new THREE.Color('#222b24');

const DAY_AMB = new THREE.Color('#fff7e8');
const NIGHT_AMB = new THREE.Color('#8ba2c7');

const DAY_FILL = new THREE.Color('#ffe8c8');
const NIGHT_FILL = new THREE.Color('#f7b97c');

/** Smoothly animates sky, fog, sun arc, and ambient lights through a warm golden-hour sunset */
function DayNightLighting({ evening }: { evening: boolean }) {
  const { scene } = useThree();
  const nightRef = useRef(evening ? 1 : 0);

  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const ambRef = useRef<THREE.AmbientLight>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const fillRef = useRef<THREE.DirectionalLight>(null);

  const tmpSky = useRef(new THREE.Color());
  const tmpFog = useRef(new THREE.Color());
  const tmpSun = useRef(new THREE.Color());

  useFrame((_, delta) => {
    const target = evening ? 1 : 0;
    // Gradual ~2.5s smooth transition through golden dusk
    nightRef.current = THREE.MathUtils.lerp(
      nightRef.current,
      target,
      1 - Math.exp(-delta * 1.15),
    );
    const t = nightRef.current;

    // 3-stop sky & fog interpolation (Day -> Golden Sunset at 0.5 -> Twilight Night)
    if (t < 0.5) {
      const k = t * 2;
      tmpSky.current.copy(DAY_SKY).lerp(DUSK_SKY, k);
      tmpFog.current.copy(DAY_FOG).lerp(DUSK_FOG, k);
      tmpSun.current.copy(DAY_SUN).lerp(DUSK_SUN, k);
    } else {
      const k = (t - 0.5) * 2;
      tmpSky.current.copy(DUSK_SKY).lerp(NIGHT_SKY, k);
      tmpFog.current.copy(DUSK_FOG).lerp(NIGHT_FOG, k);
      tmpSun.current.copy(DUSK_SUN).lerp(NIGHT_MOON, k);
    }

    if (scene.background instanceof THREE.Color) {
      scene.background.copy(tmpSky.current);
    }
    if (scene.fog instanceof THREE.Fog) {
      scene.fog.color.copy(tmpFog.current);
    }

    if (sunRef.current) {
      sunRef.current.color.copy(tmpSun.current);
      sunRef.current.intensity = THREE.MathUtils.lerp(1.85, 0.45, t);
      sunRef.current.position.set(
        THREE.MathUtils.lerp(-12, -10, t),
        THREE.MathUtils.lerp(16, 11, t),
        THREE.MathUtils.lerp(10, 8, t),
      );
    }
    if (hemiRef.current) {
      hemiRef.current.color.copy(DAY_HEMI_SKY).lerp(NIGHT_HEMI_SKY, t);
      hemiRef.current.groundColor.copy(DAY_HEMI_GND).lerp(NIGHT_HEMI_GND, t);
      hemiRef.current.intensity = THREE.MathUtils.lerp(0.96, 0.52, t);
    }
    if (ambRef.current) {
      ambRef.current.color.copy(DAY_AMB).lerp(NIGHT_AMB, t);
      ambRef.current.intensity = THREE.MathUtils.lerp(0.36, 0.2, t);
    }
    if (fillRef.current) {
      fillRef.current.color.copy(DAY_FILL).lerp(NIGHT_FILL, t);
      fillRef.current.intensity = THREE.MathUtils.lerp(0.42, 0.24, t);
    }
  });

  return (
    <>
      <color attach="background" args={[evening ? '#1a2230' : '#c8e4f2']} />
      <fog attach="fog" args={[evening ? '#1a2230' : '#d8ecf4', 28, 62]} />
      <hemisphereLight ref={hemiRef} args={['#eaf5ff', '#9cbd67', 0.96]} />
      <ambientLight ref={ambRef} intensity={0.36} color="#fff7e8" />
      <directionalLight
        ref={sunRef}
        position={[-12, 16, 10]}
        intensity={1.85}
        color="#fff0d4"
        castShadow
        shadow-mapSize-width={4096}
        shadow-mapSize-height={4096}
        shadow-radius={6}
        shadow-normalBias={0.02}
        shadow-camera-near={1}
        shadow-camera-far={44}
        shadow-camera-left={-18}
        shadow-camera-right={18}
        shadow-camera-top={18}
        shadow-camera-bottom={-18}
        shadow-bias={-0.0005}
      />
      <directionalLight ref={fillRef} position={[10, 8, 10]} intensity={0.42} color="#ffe8c8" />
    </>
  );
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
      <DayNightLighting evening={evening} />

      {/* Rural wind turbine, Ghibli clouds, motes/fireflies, vines, string lights & clickable cat */}
      <Atmosphere
        evening={evening}
        showInteriorProps={!isExterior}
        onHoverChange={onHoverChange}
        onInspectProp={onInspectProp}
      />

      {/* Rural Solarpunk homestead & clickable outdoor props + solar garden lights */}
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
