import { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { StationId, ViewMode } from '../data/stations';
import { Atmosphere } from './Atmosphere';
import { CameraRig } from './CameraRig';
import { Clouds } from './Clouds';
import { Dog } from './Dog';
import { StationFx } from './StationFx';
import { sceneBus } from './sceneBus';
import { FIXED_HOURS, CYCLE_SECONDS, hourDelta, localHours, nightFactor, timeState } from './timeOfDay';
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

/** Advances the simulated clock: fast in Day-cycle mode, real time in Auto, eased to a fixed hour otherwise. */
function TimeDriver() {
  useFrame((_, delta) => {
    // Real elapsed time (capped at 1 s for tab switches), so slow devices keep the right pace.
    const dt = Math.min(delta, 1);
    const mode = timeState.mode;
    if (mode === 'cycle') {
      timeState.hours = (timeState.hours + (dt * 24) / CYCLE_SECONDS) % 24;
      return;
    }
    const target = mode === 'auto' ? localHours() : FIXED_HOURS[mode];
    const d = hourDelta(timeState.hours, target);
    const step = Math.sign(d) * Math.min(Math.abs(d), dt * 7); // ease through dusk, ~7 h per second
    timeState.hours = (timeState.hours + step + 24) % 24;
  });
  return null;
}

/** Sky, fog, sun/moon arc and ambient light, all driven by the simulated hour. */
function DayNightLighting({ evening }: { evening: boolean }) {
  const { scene } = useThree();

  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const ambRef = useRef<THREE.AmbientLight>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const fillRef = useRef<THREE.DirectionalLight>(null);

  const tmpSky = useRef(new THREE.Color());
  const tmpFog = useRef(new THREE.Color());
  const tmpSun = useRef(new THREE.Color());
  const cloudShade = useRef(0);

  useFrame(({ clock }) => {
    const hours = timeState.hours;
    // Passing clouds now and then soften the sunlight.
    const e = clock.getElapsedTime();
    cloudShade.current = Math.max(0, Math.sin(e * 0.21) * Math.sin(e * 0.077 + 1.3));
    const t = nightFactor(hours);

    // 3-stop sky & fog interpolation (Day -> golden sunrise/sunset at 0.5 -> night)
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
      sunRef.current.intensity = THREE.MathUtils.lerp(1.85, 0.45, t) * (1 - cloudShade.current * 0.25);
      // Sun travels east -> west across the day; the moon takes over at night.
      const a = ((hours - 6) / 12) * Math.PI;
      const sunX = -Math.cos(a) * 18;
      const sunY = 3 + Math.max(Math.sin(a), 0) * 15;
      sunRef.current.position.set(
        THREE.MathUtils.lerp(sunX, -10, t),
        THREE.MathUtils.lerp(sunY, 12, t),
        THREE.MathUtils.lerp(9, 8, t),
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
      <fog attach="fog" args={[evening ? '#1a2230' : '#d8ecf4', 40, 120]} />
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
  sceneBus.selected = activeStation;

  return (
    <>
      <TimeDriver />
      <DayNightLighting evening={evening} />
      <Clouds />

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
        <StationFx />
        <Dog interactive={!isExterior} onHoverChange={onHoverChange} onInspectProp={onInspectProp} />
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
