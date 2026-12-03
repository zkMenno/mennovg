import { useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { HoverGlow } from './props/HoverGlow';
import { getPaperDogTexture } from './props/paperSprites';
import { sceneBus } from './sceneBus';
import { soundEffects } from './soundEffects';
import { timeState } from './timeOfDay';
import { stepAlongPath } from './walker';

interface DogProps {
  interactive: boolean;
  evening: boolean;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string) => void;
}

const INDOOR_SPOT: [number, number] = [-0.35, 3.35];
/** Strict front-door corridor (door centered at x = -0.60, front wall z = 4.75, doorstep z = 4.80..5.50). */
const DOOR_INSIDE: [number, number] = [-0.6, 4.15];
const DOOR_STEP: [number, number] = [-0.6, 5.15];
const DOOR_OUTSIDE: [number, number] = [-0.6, 5.85];
/** Open sunlit lawn spots well clear of the front wall (z = 4.75), doorstep (z <= 5.50), and raised bed (x <= -2.65). */
const OUTDOOR_SPOTS: [number, number][] = [
  [-1.85, 6.15],
  [-0.5, 6.5],
  [0.65, 6.2],
];

const DOG_TROT_SPEED = 1.65;

const DAY_RESPONSES = [
  '🐕 Happy wiggles! The dog leans into the scratch and wags like crazy.',
  '🐕 Woof! A paw lands on your hand: more pets, please.',
  '🐕 The dog flops happily for belly rubs!',
  '🐕 A soft boop on the nose, then back to guarding the studio.',
];

const OUTDOOR_RESPONSES = [
  '🐕 Garden zoomies paused! The dog loves a sunny outdoor belly rub.',
  '🐕 Sniffing wildflowers and wagging furiously for your scratches!',
  '🐕 *woof!* Fresh grass, sunshine, and pets — best part of the day.',
];

const NIGHT_RESPONSES = [
  '🐕 *yawn* The dog wags sleepily in its dream and curls back up.',
  '🐕 Soft cozy snores… dreaming of chasing squirrels in the orchard.',
  '🐕 One ear twitches at your scratch, then right back to sleep.',
];

const _worldPos = new THREE.Vector3();
const _prevWorldPos = new THREE.Vector3();
const _moveDelta = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _parentQuat = new THREE.Quaternion();
const _invParentQuat = new THREE.Quaternion();
const _targetQuat = new THREE.Quaternion();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');

/** Returns true during the dog's daily outdoor garden playtime (10:30 – 16:00). */
function isOutdoorHour(hours: number): boolean {
  return hours >= 10.5 && hours < 16.0;
}

/** Smooth floor-to-lawn elevation: stays at y=0 across interior & stone doorstep (z <= 5.48), then steps to lawn y=-0.28. */
function groundYForZ(z: number): number {
  if (z <= 5.48) return 0;
  if (z >= 5.82) return -0.28;
  const k = (z - 5.48) / 0.34;
  return -0.28 * k * k * (3 - 2 * k);
}

/**
 * Paper Mario 2.5D illustrated golden farm dog with a full 24-hour routine:
 * - Morning (06:30–10:30): awake & perky indoors by Menno's rug.
 * - Midday / Afternoon (10:30–16:00): trots out strictly through the front door onto the sunny front lawn!
 * - Late afternoon / Evening (16:00–20:00): trots back inside through the front door.
 * - Night (20:00–06:30): curls up on its cozy cushion indoors with soft breathing & floating "z Z".
 */
export function Dog({ interactive, evening, onHoverChange, onInspectProp }: DogProps) {
  const { camera } = useThree();
  const [hovered, setHovered] = useState(false);
  const [outdoorsUi, setOutdoorsUi] = useState(() => isOutdoorHour(timeState.hours));
  const petUntil = useRef(0);
  const petCount = useRef(0);

  const rootRef = useRef<THREE.Group>(null);
  const billboardRef = useRef<THREE.Group>(null);
  const paperRef = useRef<THREE.Group>(null);
  const heartRef = useRef<THREE.Group>(null);

  const initOutdoor = isOutdoorHour(timeState.hours);
  const initSpot = initOutdoor ? OUTDOOR_SPOTS[0] : INDOOR_SPOT;
  const pos = useMemo(() => new THREE.Vector3(initSpot[0], groundYForZ(initSpot[1]), initSpot[1]), []);
  const path = useRef<THREE.Vector3[]>([]);
  const wantOutdoors = useRef(initOutdoor);
  const outdoorIdx = useRef(0);
  const nextRoamAt = useRef(4.5);
  const trotPhase = useRef(0);
  const facingSign = useRef(1);
  const flipAngle = useRef(0);
  const prevPosInit = useRef(false);
  const prevPos = useRef(new THREE.Vector3());

  const awakeTex = useMemo(() => getPaperDogTexture(false), []);
  const sleepTex = useMemo(() => getPaperDogTexture(true), []);
  const isSleeping = evening && !outdoorsUi;
  const texture = isSleeping ? sleepTex : awakeTex;

  // 512x448 aspect ratio standee
  const height = 0.88;
  const width = height * (512 / 448);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = clock.getElapsedTime();
    const now = performance.now();
    const petting = now < petUntil.current;
    const p = petting ? 1 - (petUntil.current - now) / 2400 : 0;

    // 1. 24-hour routine: exit & enter strictly through the front door (x = -0.60)
    const shouldBeOut = isOutdoorHour(timeState.hours) && !evening;
    if (shouldBeOut !== wantOutdoors.current && !sceneBus.dogWaitingForPet) {
      wantOutdoors.current = shouldBeOut;
      if (shouldBeOut) {
        const dest = OUTDOOR_SPOTS[outdoorIdx.current % OUTDOOR_SPOTS.length];
        path.current = [
          new THREE.Vector3(DOOR_INSIDE[0], 0, DOOR_INSIDE[1]),
          new THREE.Vector3(DOOR_STEP[0], 0, DOOR_STEP[1]),
          new THREE.Vector3(DOOR_OUTSIDE[0], 0, DOOR_OUTSIDE[1]),
          new THREE.Vector3(dest[0], 0, dest[1]),
        ];
        nextRoamAt.current = t + 7;
      } else {
        path.current = [
          new THREE.Vector3(DOOR_OUTSIDE[0], 0, DOOR_OUTSIDE[1]),
          new THREE.Vector3(DOOR_STEP[0], 0, DOOR_STEP[1]),
          new THREE.Vector3(DOOR_INSIDE[0], 0, DOOR_INSIDE[1]),
          new THREE.Vector3(INDOOR_SPOT[0], 0, INDOOR_SPOT[1]),
        ];
      }
    }

    // While outside (and not waiting for Menno to pet him), happily trot between sunny garden spots
    if (wantOutdoors.current && !sceneBus.dogWaitingForPet && path.current.length === 0 && t >= nextRoamAt.current) {
      outdoorIdx.current = (outdoorIdx.current + 1) % OUTDOOR_SPOTS.length;
      const dest = OUTDOOR_SPOTS[outdoorIdx.current];
      path.current = [new THREE.Vector3(dest[0], 0, dest[1])];
      nextRoamAt.current = t + 5.5 + (outdoorIdx.current % 2) * 2.0;
    }

    let moving = false;
    if (!sceneBus.dogWaitingForPet && path.current.length > 0) {
      const heading = stepAlongPath(pos, path.current, DOG_TROT_SPEED, dt);
      moving = heading !== null;
    }

    const gy = groundYForZ(pos.z);
    pos.y = THREE.MathUtils.lerp(pos.y, gy, 1 - Math.exp(-dt * 12));

    // Publish live dog coordinates so Menno can walk right up to him indoors or outside
    sceneBus.dogPos[0] = pos.x;
    sceneBus.dogPos[1] = pos.z;
    const isNowOutside = pos.z > 4.9;
    sceneBus.dogOutdoors = isNowOutside;
    if (isNowOutside !== outdoorsUi) {
      setOutdoorsUi(isNowOutside);
    }

    if (rootRef.current) {
      rootRef.current.position.set(pos.x, pos.y, pos.z);
    }

    // 2. Billboard around Y & detect screen-space left/right trot direction for Paper Mario flip
    if (rootRef.current && billboardRef.current) {
      rootRef.current.getWorldPosition(_worldPos);

      if (!prevPosInit.current) {
        prevPos.current.copy(_worldPos);
        prevPosInit.current = true;
      } else {
        _prevWorldPos.copy(prevPos.current);
        _moveDelta.subVectors(_worldPos, _prevWorldPos);
        if (_moveDelta.lengthSq() > 0.00004) {
          _camRight.set(1, 0, 0).applyQuaternion(camera.quaternion);
          const side = _moveDelta.dot(_camRight);
          if (Math.abs(side) > 0.002) {
            facingSign.current = side >= 0 ? 1 : -1;
          }
        }
        prevPos.current.copy(_worldPos);
      }

      const yawToCam = Math.atan2(camera.position.x - _worldPos.x, camera.position.z - _worldPos.z);
      rootRef.current.getWorldQuaternion(_parentQuat);
      _invParentQuat.copy(_parentQuat).invert();
      _euler.set(0, yawToCam, 0);
      _targetQuat.setFromEuler(_euler);
      billboardRef.current.quaternion.copy(_invParentQuat).multiply(_targetQuat);
    }

    // 3. Paper Mario flip + bouncy trot / awake bounce / sleepy breathing
    if (paperRef.current) {
      const targetFlip = facingSign.current < 0 ? Math.PI : 0;
      flipAngle.current = THREE.MathUtils.lerp(flipAngle.current, targetFlip, 1 - Math.exp(-dt * 12));
      paperRef.current.rotation.y = flipAngle.current;

      if (isSleeping && !moving) {
        const breath = 1 + Math.sin(t * 1.4) * 0.032;
        const wiggle = petting ? Math.sin(t * 14) * 0.06 * Math.sin(p * Math.PI) : 0;
        paperRef.current.position.y = 0;
        paperRef.current.rotation.z = wiggle;
        paperRef.current.scale.set(1 / Math.sqrt(breath), breath, 1);
      } else {
        if (moving) trotPhase.current += dt * 13.5;
        const trotHop = moving ? Math.abs(Math.sin(trotPhase.current)) * 0.095 : 0;
        const trotTilt = moving ? Math.sin(trotPhase.current) * 0.12 : 0;
        const petHop = petting ? Math.abs(Math.sin(p * Math.PI * 3)) * 0.12 : 0;
        const petTilt = petting
          ? Math.sin(p * Math.PI * 4) * 0.16
          : hovered || sceneBus.dogWaitingForPet
            ? Math.sin(t * 8) * 0.06
            : Math.sin(t * 2.2) * 0.02;
        const stretch = 1 + Math.sin(t * 2.4) * 0.016 + (petHop + trotHop) * 0.45;
        paperRef.current.position.y = petHop + trotHop;
        paperRef.current.rotation.z = moving ? trotTilt : petTilt;
        paperRef.current.scale.set(1 / Math.sqrt(stretch), stretch, 1);
      }
    }

    if (heartRef.current) {
      heartRef.current.visible = petting;
      heartRef.current.position.y = 0.92 + p * 0.55;
      heartRef.current.scale.setScalar(petting ? 0.65 + Math.sin(p * Math.PI) * 0.55 : 0.001);
    }
  });

  const hoverVerb = isSleeping
    ? 'Pet Sleeping Dog'
    : outdoorsUi
      ? 'Pet Dog (Playing Outside)'
      : 'Pet the Dog';

  return (
    <group
      ref={rootRef}
      position={[initSpot[0], groundYForZ(initSpot[1]), initSpot[1]]}
      onClick={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        // Play synchronously inside the tap/click gesture so mobile Safari & Chrome respond with zero delay
        soundEffects.play(evening ? 'dog-sleepy' : 'dog-bark');
        // Menno walks over first (even out to the yard!), then kneels & pets the dog
        sceneBus.petDogCallback = () => {
          petUntil.current = performance.now() + 2600;
          const list = isSleeping
            ? NIGHT_RESPONSES
            : sceneBus.dogOutdoors
              ? OUTDOOR_RESPONSES
              : DAY_RESPONSES;
          onInspectProp?.(list[petCount.current++ % list.length]);
        };
        sceneBus.petDogNonce += 1;
      }}
      onPointerOver={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        setHovered(true);
        onHoverChange?.(true, hoverVerb);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        onHoverChange?.(false, hoverVerb);
      }}
    >
      <HoverGlow active={hovered} radius={0.65} y={0.025} lightY={0.75} lightDistance={2.4} offset={[0, 0]} />
      <group ref={billboardRef}>
        <group ref={paperRef}>
          <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
            <planeGeometry args={[width, height]} />
            <meshStandardMaterial
              map={texture}
              alphaTest={0.45}
              roughness={0.86}
              metalness={0.0}
              side={THREE.DoubleSide}
            />
          </mesh>
        </group>

        {/* Heart that floats up when petted */}
        <group ref={heartRef} position={[0.18, 0.92, 0.02]} visible={false}>
          <mesh rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.1, 0.1, 0.03]} />
            <meshBasicMaterial color="#e5566a" />
          </mesh>
          {[-0.05, 0.05].map((x) => (
            <mesh key={x} position={[x * 0.7, 0.04, 0]}>
              <sphereGeometry args={[0.052, 10, 8]} />
              <meshBasicMaterial color="#e5566a" />
            </mesh>
          ))}
        </group>

        {/* Cozy floating zZz bubble while sleeping indoors at night */}
        {isSleeping && interactive && (
          <Html position={[0.24, 0.72, 0]} center zIndexRange={[8, 0]}>
            <div className="dog-zzz" aria-hidden="true">z Z</div>
          </Html>
        )}
      </group>
    </group>
  );
}
