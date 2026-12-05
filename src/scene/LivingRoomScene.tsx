import { lazy, Suspense, useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { ContactShadows, useProgress } from '@react-three/drei';
import * as THREE from 'three';
import { StationId, ViewMode } from '../data/stations';
import { Atmosphere } from './Atmosphere';
import { CameraRig } from './CameraRig';
import { Clouds } from './Clouds';
import { Dog } from './Dog';
import { HoverHighlighter } from './HoverHighlighter';
import { lineOfSightFilter } from './lineOfSight';
import { PerformanceGovernor, QualityTier } from './PerformanceGovernor';
import { SceneWarmup } from './SceneWarmup';
import { ProceduralEnvironment } from './ProceduralEnvironment';
import { SkyDome } from './SkyDome';
import { StationFx } from './StationFx';
import { sceneBus } from './sceneBus';
import { FIXED_HOURS, CYCLE_SECONDS, localHours, nightFactor, timeState } from './timeOfDay';
import { Room } from './Room';
import { SolarpunkProperty } from './SolarpunkProperty';
import { StationDnD } from './StationDnD';
import { StationEV } from './StationEV';
import { StationGarden } from './StationGarden';
import { StationMenno } from './StationMenno';
import { Printer3D } from './props/Printer3D';
import { Robot } from './props/Robot';
import type { SceneIconName } from '../components/SceneIcon';

// Postprocessing loads after the first Studio frame (T-036).
const DeferredBloom = lazy(() => import('./DeferredBloom'));

interface LivingRoomSceneProps {
  viewMode: ViewMode;
  evening: boolean;
  duskActive: boolean;
  resetNonce: number;
  cameraResetNonce?: number;
  qualityTier: QualityTier;
  onQualityTierChange: (tier: QualityTier) => void;
  onSelectView: (mode: ViewMode) => void;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onDragChange?: (dragging: boolean) => void;
  onInspectProp?: (message: string, icon?: SceneIconName) => void;
  /** Outdoor grounds are mounted (T-036: inside first, grounds on idle after the first frame). */
  groundsReady: boolean;
  /** True once the first Studio frame is on screen. */
  afterFirstFrame: boolean;
}

// Warm Ghibli summer day (Menno, 3 Dec 2026: midday read pale and cold).
const DAY_SKY = new THREE.Color('#a8d6f0');
const DUSK_SKY = new THREE.Color('#e89e74');
const NIGHT_SKY = new THREE.Color('#162033');

const DAY_FOG = new THREE.Color('#f2e4c4');
const DUSK_FOG = new THREE.Color('#f0ae80');
const NIGHT_FOG = new THREE.Color('#162033');

const DAY_SUN = new THREE.Color('#ffdba0');
const DUSK_SUN = new THREE.Color('#ff9854');
const NIGHT_MOON = new THREE.Color('#9db8e6');

const DAY_HEMI_SKY = new THREE.Color('#fff0d8');
const NIGHT_HEMI_SKY = new THREE.Color('#475c85');
const DAY_HEMI_GND = new THREE.Color('#a8b85a');
const NIGHT_HEMI_GND = new THREE.Color('#1f2a24');

const DAY_AMB = new THREE.Color('#ffe6c0');
const NIGHT_AMB = new THREE.Color('#86a0c8');

const DAY_FILL = new THREE.Color('#ffd6a2');
const NIGHT_FILL = new THREE.Color('#f5b474');

/** Advances the simulated clock: one day per CYCLE_SECONDS, looping forever, in Day-cycle mode; smooth ease-out in static/Auto modes. */
function TimeDriver() {
  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.1);
    const mode = timeState.mode;
    if (mode === 'cycle') {
      const step = (dt * 24) / CYCLE_SECONDS;
      timeState.hours = (timeState.hours + step) % 24;
      timeState.cycleElapsed += step;
      return;
    }
    const target = mode === 'auto' ? localHours() : FIXED_HOURS[mode];
    // Always run forward (clockwise on the wall clock), even when the target hour is earlier.
    const d = (((target - timeState.hours) % 24) + 24) % 24;
    // A hair past the target (float drift) counts as arrived, not as a 24-hour lap.
    if (d < 0.005 || d > 23.99) {
      timeState.hours = (target + 24) % 24;
      return;
    }
    const step = d * (1 - Math.exp(-dt * 2.1));
    timeState.hours = (timeState.hours + step + 24) % 24;
  });
  return null;
}

/** Smoothly animates sky, fog, golden-hour light & crisp grounded shadows. */
function DayNightLighting({ qualityTier }: { qualityTier: QualityTier }) {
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

  const shadowMapSize = qualityTier === 'high' ? 2048 : 1024;

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    const hours = timeState.hours;
    const e = clock.getElapsedTime();
    cloudShade.current = Math.max(0, Math.sin(e * 0.16) * Math.sin(e * 0.06 + 1.3));

    const rawT = nightFactor(hours);
    smoothNight.current = THREE.MathUtils.lerp(
      smoothNight.current,
      rawT,
      1 - Math.exp(-dt * 4.0),
    );
    const t = smoothNight.current;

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
      sunRef.current.intensity = THREE.MathUtils.lerp(2.2, 0.5, t) * (1 - cloudShade.current * 0.14);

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
      hemiRef.current.intensity = THREE.MathUtils.lerp(0.9, 0.54, t);
    }
    if (ambRef.current) {
      ambRef.current.color.copy(DAY_AMB).lerp(NIGHT_AMB, t);
      ambRef.current.intensity = THREE.MathUtils.lerp(0.3, 0.22, t);
    }
    if (fillRef.current) {
      fillRef.current.color.copy(DAY_FILL).lerp(NIGHT_FILL, t);
      fillRef.current.intensity = THREE.MathUtils.lerp(0.45, 0.24, t);
    }
  });

  return (
    <>
      <color attach="background" args={['#a8d6f0']} />
      <fog attach="fog" args={['#f2e4c4', 44, 130]} />
      <hemisphereLight ref={hemiRef} args={['#fff0d8', '#a8b85a', 0.9]} />
      <ambientLight ref={ambRef} intensity={0.3} color="#ffe6c0" />
      <directionalLight
        ref={sunRef}
        position={[-12, 15.5, 10]}
        intensity={2.2}
        color="#ffdba0"
        castShadow
        shadow-mapSize-width={shadowMapSize}
        shadow-mapSize-height={shadowMapSize}
        shadow-radius={4}
        shadow-normalBias={0.025}
        shadow-camera-near={1}
        shadow-camera-far={42}
        shadow-camera-left={-14.5}
        shadow-camera-right={14.5}
        shadow-camera-top={14.5}
        shadow-camera-bottom={-14.5}
        shadow-bias={-0.0004}
      />
      <directionalLight ref={fillRef} position={[10, 8, 10]} intensity={0.45} color="#ffd6a2" />
    </>
  );
}

/** Drives the boot-loader progress bar while textures and fonts load. */
function LoadProgress() {
  const { progress } = useProgress();
  useEffect(() => {
    const pct = Math.min(96, Math.round(60 + progress * 0.36));
    window.dispatchEvent(new CustomEvent('mennovg:boot-progress', { detail: pct }));
    const bar = document.getElementById('boot-bar');
    if (!bar) return;
    bar.classList.add('has-progress');
    bar.style.width = `${pct}%`;
  }, [progress]);
  return null;
}

/** Installs the shared line-of-sight + nearest-target-only rule for all pointer events. */
function LineOfSightEvents() {
  const setEvents = useThree((s) => s.setEvents);
  const dom = useThree((s) => s.gl.domElement);
  useEffect(() => {
    setEvents({ filter: lineOfSightFilter });
    const onLeave = () => {
      sceneBus.pointerOnTarget = false;
    };
    // Touch has no hover (T-038): once a finger lifts nothing is under the pointer any more, so
    // the other pins must not stay faded out after a tap on a prop.
    const onTouchEnd = (e: PointerEvent) => {
      if (e.pointerType === 'touch') window.setTimeout(onLeave, 0);
    };
    dom.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerup', onTouchEnd, { passive: true });
    window.addEventListener('pointercancel', onTouchEnd, { passive: true });
    return () => {
      setEvents({ filter: undefined });
      dom.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerup', onTouchEnd);
      window.removeEventListener('pointercancel', onTouchEnd);
    };
  }, [setEvents, dom]);
  return null;
}

export function LivingRoomScene({
  viewMode,
  evening,
  duskActive,
  resetNonce,
  cameraResetNonce,
  qualityTier,
  onQualityTierChange,
  onSelectView,
  onHoverChange,
  onDragChange,
  onInspectProp,
  groundsReady,
  afterFirstFrame,
}: LivingRoomSceneProps) {
  const isExterior = viewMode === 'exterior';
  const activeStation: StationId | null =
    viewMode === 'exterior' || viewMode === 'overview' ? null : viewMode;
  sceneBus.selected = activeStation;

  return (
    <>
      <LoadProgress />
      <LineOfSightEvents />
      <PerformanceGovernor tier={qualityTier} afterFirstFrame={afterFirstFrame} onTierChange={onQualityTierChange} />
      <TimeDriver />
      <SkyDome />
      <DayNightLighting qualityTier={qualityTier} />
      <Clouds />

      {/* 100% CSP-safe procedural IBL bounce light for rich painterly shading */}
      <ProceduralEnvironment resolution={128} intensity={evening ? 0.35 : 0.68} />

      {/* Rural wind turbine, feathered sunbeams, fireflies, vines, string lights & clickable cat */}
      <Atmosphere
        evening={evening}
        showInteriorProps={!isExterior}
        onHoverChange={onHoverChange}
        onInspectProp={onInspectProp}
      />

      {/* Rural Solarpunk homestead & clickable outdoor props + painterly water & meadow */}
      <SolarpunkProperty
        isExterior={isExterior}
        showGrounds={groundsReady}
        evening={evening}
        duskActive={duskActive}
        onEnterHouse={() => onSelectView('overview')}
        onExitHouse={() => onSelectView('exterior')}
        onHoverChange={onHoverChange}
        onInspectProp={onInspectProp}
      />

      {/* Interior builder studio & 4 interactive stations */}
      <group>
        <Room
          evening={evening}
          duskActive={duskActive}
          interactive={!isExterior}
          onHoverChange={onHoverChange}
          onInspectProp={onInspectProp}
        />
        {/* Soft baked ambient occlusion contact shadows (fast 256px 1-frame bake) */}
        {qualityTier !== 'low' && (
          <ContactShadows
            position={[0, 0.012, 0]}
            opacity={0.34}
            scale={14.2}
            blur={2.2}
            far={2.5}
            frames={1}
            resolution={256}
            color="#3a2818"
          />
        )}
        <StationFx />
        <Printer3D
          position={[4.68, 0, -3.72]}
          rotation={[0, -0.45, 0]}
          interactive={!isExterior}
          onHoverChange={onHoverChange}
          onInspectProp={onInspectProp}
        />
        {/* Helper robot in the back-left corner as seen from the load camera (left wall, by the front), beside the small accent plant */}
        <Robot
          position={[-4.95, 0, 3.2]}
          rotation={[0, 1.15, 0]}
          interactive={!isExterior}
          onHoverChange={onHoverChange}
          onInspectProp={onInspectProp}
        />
        <Dog
          interactive={!activeStation}
          evening={evening}
          onHoverChange={onHoverChange}
          onInspectProp={onInspectProp}
        />
        <StationMenno
          active={activeStation === 'me'}
          showPin={!isExterior}
          evening={evening}
          duskActive={duskActive}
          onSelect={(id) => onSelectView(id)}
          onHoverChange={onHoverChange}
          onInspectProp={onInspectProp}
        />
        <StationGarden
          active={activeStation === 'garden'}
          showPin={!isExterior}
          duskActive={duskActive}
          onSelect={(id) => onSelectView(id)}
          onHoverChange={onHoverChange}
        />
        <StationDnD
          active={activeStation === 'dnd'}
          showPin={!isExterior}
          duskActive={duskActive}
          onSelect={(id) => onSelectView(id)}
          onHoverChange={onHoverChange}
          onInspectProp={onInspectProp}
        />
        <StationEV
          active={activeStation === 'ev'}
          showPin={!isExterior}
          duskActive={duskActive}
          onSelect={(id) => onSelectView(id)}
          onHoverChange={onHoverChange}
        />
      </group>

      <HoverHighlighter />
      <SceneWarmup enabled={afterFirstFrame && groundsReady} />

      <CameraRig
        viewMode={viewMode}
        resetNonce={resetNonce}
        cameraResetNonce={cameraResetNonce}
        onDragChange={onDragChange}
      />

      {/* Half-res warm Studio Ghibli bloom on high tier (4x faster than full-res; bypassed on medium/low) */}
      {qualityTier === 'high' && afterFirstFrame && (
        <Suspense fallback={null}>
          <DeferredBloom evening={evening} />
        </Suspense>
      )}
    </>
  );
}
