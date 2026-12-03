import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, Environment, Lightformer, useProgress } from '@react-three/drei';
import { Bloom, EffectComposer } from '@react-three/postprocessing';
import * as THREE from 'three';
import { StationId, ViewMode } from '../data/stations';
import { Atmosphere } from './Atmosphere';
import { CameraRig } from './CameraRig';
import { Clouds } from './Clouds';
import { Dog } from './Dog';
import { SkyDome } from './SkyDome';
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
  onSceneReady?: () => void;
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

/** Advances the simulated clock: gentle pace in Day-cycle mode, smooth ease-out in static/Auto modes. */
function TimeDriver() {
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const mode = timeState.mode;
    if (mode === 'cycle') {
      timeState.hours = (timeState.hours + (dt * 24) / CYCLE_SECONDS) % 24;
      return;
    }
    const target = mode === 'auto' ? localHours() : FIXED_HOURS[mode];
    const d = hourDelta(timeState.hours, target);
    if (Math.abs(d) < 0.005) {
      timeState.hours = (target + 24) % 24;
      return;
    }
    // Smooth exponential ease-out (~2.2 s across dusk instead of an abrupt linear jump)
    const step = d * (1 - Math.exp(-dt * 2.1));
    timeState.hours = (timeState.hours + step + 24) % 24;
  });
  return null;
}

/** Smoothly animates sky, fog, golden-hour light & calm grounded shadows. */
function DayNightLighting({ evening: _evening }: { evening: boolean }) {
  const { scene } = useThree();

  const hemiRef = useRef<THREE.HemisphereLight>(null);
  const ambRef = useRef<THREE.AmbientLight>(null);
  const sunRef = useRef<THREE.DirectionalLight>(null);
  const fillRef = useRef<THREE.DirectionalLight>(null);

  const smoothNight = useRef(nightFactor(timeState.hours));
  const smoothPos = useRef(new THREE.Vector3(-12, 15.5, 10));
  const targetPos = useRef(new THREE.Vector3(-12, 15.5, 10));

  const tmpSky = useRef(new THREE.Color());
  const tmpFog = useRef(new THREE.Color());
  const tmpSun = useRef(new THREE.Color());
  const cloudShade = useRef(0);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    const hours = timeState.hours;
    const e = clock.getElapsedTime();
    // Subtle cloud softness (very gentle so it never flickers)
    cloudShade.current = Math.max(0, Math.sin(e * 0.16) * Math.sin(e * 0.06 + 1.3));

    // Smoothly damp nightFactor so light, sky, and fog never step or snap
    const rawT = nightFactor(hours);
    smoothNight.current = THREE.MathUtils.lerp(
      smoothNight.current,
      rawT,
      1 - Math.exp(-dt * 4.0),
    );
    const t = smoothNight.current;

    // 3-stop sky & fog interpolation (Day -> golden sunset at 0.5 -> night)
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
      // Dip directional intensity gently through dusk so shadow angle stays completely calm
      sunRef.current.intensity = THREE.MathUtils.lerp(1.85, 0.48, t) * (1 - cloudShade.current * 0.16);

      // Gentle, grounded sun/moon drift on the sunlit window side (never whips 180° across the room)
      const gentleArc = Math.sin(((hours - 6) / 12) * Math.PI);
      const dayShiftX = -12 + Math.cos(((hours - 6) / 12) * Math.PI) * -3.5;
      const dayShiftY = 12.5 + Math.max(gentleArc, 0) * 4.0;
      targetPos.current.set(
        THREE.MathUtils.lerp(dayShiftX, -10.5, t),
        THREE.MathUtils.lerp(dayShiftY, 13.0, t),
        THREE.MathUtils.lerp(10.0, 8.5, t),
      );
      smoothPos.current.lerp(targetPos.current, 1 - Math.exp(-dt * 2.5));
      sunRef.current.position.copy(smoothPos.current);
    }
    if (hemiRef.current) {
      hemiRef.current.color.copy(DAY_HEMI_SKY).lerp(NIGHT_HEMI_SKY, t);
      hemiRef.current.groundColor.copy(DAY_HEMI_GND).lerp(NIGHT_HEMI_GND, t);
      hemiRef.current.intensity = THREE.MathUtils.lerp(0.96, 0.52, t);
    }
    if (ambRef.current) {
      ambRef.current.color.copy(DAY_AMB).lerp(NIGHT_AMB, t);
      ambRef.current.intensity = THREE.MathUtils.lerp(0.36, 0.22, t);
    }
    if (fillRef.current) {
      fillRef.current.color.copy(DAY_FILL).lerp(NIGHT_FILL, t);
      fillRef.current.intensity = THREE.MathUtils.lerp(0.42, 0.24, t);
    }
  });

  return (
    <>
      {/* Static initial args so React never re-mounts background/fog on theme flip */}
      <color attach="background" args={['#c8e4f2']} />
      <fog attach="fog" args={['#d8ecf4', 40, 120]} />
      <hemisphereLight ref={hemiRef} args={['#eaf5ff', '#9cbd67', 0.96]} />
      <ambientLight ref={ambRef} intensity={0.36} color="#fff7e8" />
      <directionalLight
        ref={sunRef}
        position={[-12, 15.5, 10]}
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

/** Drives the HTML boot-loader progress bar and fires once 3D assets & first frames are ready. */
function SceneReadyWatcher({ onReady }: { onReady?: () => void }) {
  const { active, progress } = useProgress();
  const firedRef = useRef(false);
  const readyFramesRef = useRef(0);

  useEffect(() => {
    const bar = document.getElementById('boot-bar');
    const status = document.getElementById('boot-status');
    if (bar) {
      bar.classList.add('has-progress');
      const pct = Math.min(96, Math.round(45 + progress * 0.51));
      bar.style.width = `${pct}%`;
    }
    if (status && progress > 10) {
      status.textContent = 'Warming up the room…';
    }
  }, [progress]);

  useFrame(() => {
    if (firedRef.current || active) return;
    readyFramesRef.current += 1;
    if (readyFramesRef.current >= 2) {
      firedRef.current = true;
      onReady?.();
    }
  });

  return null;
}

export function LivingRoomScene({
  viewMode,
  evening,
  resetNonce,
  onSelectView,
  onHoverChange,
  onDragChange,
  onInspectProp,
  onSceneReady,
}: LivingRoomSceneProps) {
  const isExterior = viewMode === 'exterior';
  const activeStation: StationId | null =
    viewMode === 'exterior' || viewMode === 'overview' ? null : viewMode;
  sceneBus.selected = activeStation;

  return (
    <>
      <SceneReadyWatcher onReady={onSceneReady} />
      <TimeDriver />
      <SkyDome />
      <DayNightLighting evening={evening} />
      <Clouds />

      {/* 100% CSP-safe procedural IBL bounce light for rich painterly shading */}
      <Environment resolution={256} frames={1} environmentIntensity={evening ? 0.35 : 0.65}>
        <Lightformer form="ring" intensity={1.8} position={[-10, 12, 8]} scale={10} color="#fff2d6" />
        <Lightformer form="rect" intensity={1.1} position={[12, 8, -8]} scale={[14, 8, 1]} color="#d6ebff" />
        <Lightformer form="rect" intensity={0.6} position={[0, -6, 0]} rotation={[-Math.PI / 2, 0, 0]} scale={[20, 20, 1]} color="#8fb35a" />
      </Environment>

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
        {/* Soft baked ambient occlusion contact shadows grounding furniture & characters */}
        <ContactShadows
          position={[0, 0.012, 0]}
          opacity={0.34}
          scale={12.5}
          blur={2.1}
          far={2.6}
          frames={1}
          resolution={512}
          color="#3a2818"
        />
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

      {/* Subtle warm Studio Ghibli glow on lamps, candle, sunlit window & fireflies */}
      <EffectComposer multisampling={0}>
        <Bloom
          mipmapBlur
          luminanceThreshold={1.08}
          intensity={evening ? 0.52 : 0.36}
          radius={0.62}
        />
      </EffectComposer>
    </>
  );
}
