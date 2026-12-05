import { useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { HoverGlow } from './props/HoverGlow';
import { getPaperDogTexture } from './props/paperSprites';
import { sceneBus } from './sceneBus';
import { soundEffects } from './soundEffects';
import { timeState } from './timeOfDay';
import { stepAlongPath } from './walker';
import type { SceneIconName } from '../components/SceneIcon';

interface DogProps {
  interactive: boolean;
  evening: boolean;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string, icon?: SceneIconName) => void;
}

const INDOOR_SPOT: [number, number] = [-0.35, 3.35];
/** Strict front-door corridor (door centered at x = -0.60, front wall z = 4.75, doorstep z = 4.80..5.50). */
const DOOR_INSIDE: [number, number] = [-0.6, 4.15];
const DOOR_STEP: [number, number] = [-0.6, 5.15];
const DOOR_OUTSIDE: [number, number] = [-0.6, 5.85];
/**
 * Outdoor roaming spots right outside the front door on the upper flagstone walkway,
 * so the dog is clearly visible from the starting overview camera (and well clear of bollards).
 */
const OUTDOOR_SPOTS: [number, number][] = [
  [-0.6, 5.95],
  [-1.05, 6.45],
  [0.05, 6.25],
];
/** Walkway hub straight out from the door: every trip to or from the walkway passes through here. */
const WALK_HUB: [number, number] = [-0.6, 5.95];
/** Indoor points of interest the dog trots between when inside (all clear of furniture & stools). */
const CAT_VISIT_SPOT: [number, number] = [4.25, -1.95];
const BURNER_VISIT_SPOT: [number, number] = [-0.1, -2.4];

type RoutineStop =
  | { kind: 'outdoor'; spot: [number, number]; pause: number }
  | { kind: 'indoor'; spot: [number, number]; pause: number };

/** Daytime routine: alternates between front-door outdoor spots and indoor visits (rug, cat, wood burner). */
const DAY_ROUTINE: RoutineStop[] = [
  { kind: 'outdoor', spot: OUTDOOR_SPOTS[0], pause: 5.5 },
  { kind: 'outdoor', spot: OUTDOOR_SPOTS[1], pause: 5.0 },
  { kind: 'outdoor', spot: OUTDOOR_SPOTS[2], pause: 5.5 },
  { kind: 'indoor', spot: INDOOR_SPOT, pause: 4.5 },
  { kind: 'indoor', spot: CAT_VISIT_SPOT, pause: 6.5 },
  { kind: 'indoor', spot: BURNER_VISIT_SPOT, pause: 5.5 },
  { kind: 'indoor', spot: INDOOR_SPOT, pause: 4.0 },
];

/** Builds an obstacle-free indoor waypoint sequence from `from` to `to` inside the Studio. */
function buildIndoorPath(from: [number, number], to: [number, number]): [number, number][] {
  const pts: [number, number][] = [];
  const nearCat = (p: [number, number]) => p[0] > 3.5 && p[1] < 0;
  const nearBurner = (p: [number, number]) => p[1] < -1.2 && p[0] <= 3.5;

  if (nearCat(from) && nearBurner(to)) {
    pts.push([4.25, -0.4], [0.0, -0.4], to);
    return pts;
  }
  if (nearBurner(from) && nearCat(to)) {
    pts.push([0.0, -0.4], [4.25, -0.4], to);
    return pts;
  }
  if (nearCat(to)) {
    pts.push([3.85, 3.35], [4.25, 2.0], to);
    return pts;
  }
  if (nearCat(from)) {
    pts.push([4.25, 2.0], [3.85, 3.35], to);
    return pts;
  }
  if (nearBurner(to)) {
    pts.push([-0.55, 1.8], [-0.35, -0.4], to);
    return pts;
  }
  if (nearBurner(from)) {
    pts.push([-0.35, -0.4], [-0.55, 1.8], to);
    return pts;
  }
  pts.push(to);
  return pts;
}

function buildDogRoute(from: [number, number], fromOut: boolean, to: [number, number], toOut: boolean): THREE.Vector3[] {
  const pts: [number, number][] = [];
  if (fromOut && toOut) {
    pts.push(to);
  } else if (!fromOut && toOut) {
    pts.push(...buildIndoorPath(from, DOOR_INSIDE), DOOR_STEP, DOOR_OUTSIDE, WALK_HUB, to);
  } else if (fromOut && !toOut) {
    pts.push(WALK_HUB, DOOR_OUTSIDE, DOOR_STEP, DOOR_INSIDE, ...buildIndoorPath(DOOR_INSIDE, to));
  } else {
    pts.push(...buildIndoorPath(from, to));
  }
  return pts.map(([x, z]) => new THREE.Vector3(x, 0, z));
}

const DOG_TROT_SPEED = 1.65;
const SLEEP_SETTLE_SEC = 0.2;
const DOG_HOVER_VERB = 'Pet the dog';

const DAY_RESPONSES = [
  'Dog in the loop: every merge gets a sniff test.',
  'Pull request for more pets: auto-approved.',
  'Went to check on the cat. She ignored me, as is tradition.',
  'I\'m aligned with whichever intelligence gives the best pets.',
  'Roll a d20 to see where you get to pet me. Nat 20: belly rubs.',
  'The humanoid in the corner deserves a Fields Medal.',
];

const OUTDOOR_RESPONSES = [
  'Barked at the robot mower again. Pretty sure it\'s plotting world domination.',
  'Guarding the food forest from squirrels. Squirrels lead 3-0.',
  'Just buried a bone under the apple tree. Technically, that\'s agroforestry.',
  'The mower says it\'s AGI: Autonomous Grass Intelligence. I remain unconvinced.',
  'Watched the bees for an hour. Decided they\'re in charge.',
  'Dug a hole by the pond. Calling it a data lake.',
  'Zoomies paused for pets. Zoomies resume shortly.',
];

const NIGHT_RESPONSES = [
  'Low-power mode. Waking up for treats only.',
  'That 3D-printed toy should be ready by morning. Can\'t wait!',
  'Off to Dungeons & Dreams. Tonight I\'m the Dog Master.',
  'Hit my daily token limit. Resets at sunrise.',
  'Ate 14 biscuits in parallel today. Now compacting context.',
];

const _worldPos = new THREE.Vector3();
const _prevWorldPos = new THREE.Vector3();
const _moveDelta = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _parentQuat = new THREE.Quaternion();
const _invParentQuat = new THREE.Quaternion();
const _targetQuat = new THREE.Quaternion();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');

/** Returns true during the dog's daytime outdoor-visit hours (09:00 – 18:00). */
function isOutdoorHour(hours: number): boolean {
  return hours >= 9.0 && hours < 18.0;
}

/** Smooth floor-to-lawn elevation: stays at y=0 across interior & stone doorstep (z <= 5.48), then steps to lawn y=-0.28. */
function groundYForZ(z: number): number {
  if (z <= 5.48) return 0;
  if (z >= 5.82) return -0.28;
  const k = (z - 5.48) / 0.34;
  return -0.28 * k * k * (3 - 2 * k);
}

/**
 * Paper Mario 2.5D illustrated golden farm dog with a lively indoor-outdoor routine:
 * - Daytime: trots between the sunny walkway right outside the front door (always visible on load)
 *   and indoor stops (Menno's rug, checking on the sleeping cat, and warming by the wood burner).
 * - Evening / Night: trots back inside through the front door and curls up on its cozy rug spot with floating "z Z".
 */
export function Dog({ interactive, evening, onHoverChange, onInspectProp }: DogProps) {
  const { camera } = useThree();
  const [hovered, setHovered] = useState(false);
  const petUntil = useRef(0);
  const petCount = useRef({ garden: 0, studio: 0, asleep: 0 });

  const rootRef = useRef<THREE.Group>(null);
  const billboardRef = useRef<THREE.Group>(null);
  const paperRef = useRef<THREE.Group>(null);
  const heartRef = useRef<THREE.Group>(null);
  const materialRef = useRef<THREE.MeshStandardMaterial>(null);

  const initOutdoor = isOutdoorHour(timeState.hours) && !evening;
  const initSpot = initOutdoor ? OUTDOOR_SPOTS[0] : INDOOR_SPOT;
  const initSleeping = evening && !initOutdoor;
  const [sleepingUi, setSleepingUi] = useState(initSleeping);
  const sleepingRef = useRef(initSleeping);
  const stillAtBedSec = useRef(initSleeping ? SLEEP_SETTLE_SEC : 0);

  const pos = useMemo(() => new THREE.Vector3(initSpot[0], groundYForZ(initSpot[1]), initSpot[1]), []);
  const path = useRef<THREE.Vector3[]>([]);
  const routineIdx = useRef(initOutdoor ? 0 : 3);
  const headingToBed = useRef(false);
  const nextRoamAt = useRef(4.5);
  const trotPhase = useRef(0);
  const facingSign = useRef(1);
  const flipAngle = useRef(0);
  const prevPosInit = useRef(false);
  const prevPos = useRef(new THREE.Vector3());

  useEffect(() => {
    sceneBus.dogSleeping = sleepingRef.current;
    return () => {
      sceneBus.dogSleeping = false;
    };
  }, []);

  /** The dog's toast, picked for where it is right now. One counter per state: lines rotate, never an instant repeat. */
  const sayLine = () => {
    const state = sceneBus.dogSleeping ? 'asleep' : sceneBus.dogOutdoors ? 'garden' : 'studio';
    const list = state === 'asleep' ? NIGHT_RESPONSES : state === 'garden' ? OUTDOOR_RESPONSES : DAY_RESPONSES;
    const n = petCount.current[state]++;
    onInspectProp?.(list[n % list.length], 'dog');
  };
  const sayLineRef = useRef(sayLine);
  sayLineRef.current = sayLine;

  // Pet requests this dog did not raise itself (keyboard E in App.tsx) still get their toast right away.
  const ownPetNonce = useRef(sceneBus.petDogNonce);
  const seenPetNonce = useRef(sceneBus.petDogNonce);

  // Menno's arrival only plays the heart + wiggle: the toast and bark already happened on the click (T-031).
  useEffect(() => {
    const onArrive = () => {
      petUntil.current = performance.now() + 2600;
    };
    sceneBus.petDogCallback = onArrive;
    return () => {
      if (sceneBus.petDogCallback === onArrive) sceneBus.petDogCallback = null;
    };
  }, []);

  const awakeTex = useMemo(() => getPaperDogTexture(false), []);
  const sleepTex = useMemo(() => getPaperDogTexture(true), []);
  const isSleeping = evening && sleepingUi;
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

    if (sceneBus.petDogNonce !== seenPetNonce.current) {
      seenPetNonce.current = sceneBus.petDogNonce;
      if (sceneBus.petDogNonce !== ownPetNonce.current) sayLineRef.current();
    }

    const currentlyOut = pos.z > 4.9;
    const allowOutdoors = isOutdoorHour(timeState.hours) && !evening;

    // 1. Evening bedtime: trot back to the indoor bed through the front door and curl up.
    if (evening && !sceneBus.dogWaitingForPet) {
      const distBed = Math.hypot(pos.x - INDOOR_SPOT[0], pos.z - INDOOR_SPOT[1]);
      if (distBed > 0.08 && !headingToBed.current) {
        headingToBed.current = true;
        path.current = buildDogRoute([pos.x, pos.z], currentlyOut, INDOOR_SPOT, false);
      }
    } else {
      headingToBed.current = false;
    }

    // Wake up in place before any movement starts so the sleeping sprite never moves.
    const wakingUp = sleepingRef.current && (!evening || path.current.length > 0);
    if (wakingUp) {
      sleepingRef.current = false;
      sceneBus.dogSleeping = false;
      stillAtBedSec.current = 0;
      if (materialRef.current && materialRef.current.map !== awakeTex) {
        materialRef.current.map = awakeTex;
        materialRef.current.needsUpdate = true;
      }
      setSleepingUi(false);
    }

    // 2. Awake daytime routine: roam between front-door walkway spots and indoor visits (cat, wood burner, rug).
    if (!evening && !sceneBus.dogWaitingForPet && path.current.length === 0 && t >= nextRoamAt.current) {
      let nextIdx = (routineIdx.current + 1) % DAY_ROUTINE.length;
      if (!allowOutdoors) {
        // Early morning / late afternoon: stay indoors and visit rug, cat, and wood burner.
        while (DAY_ROUTINE[nextIdx].kind === 'outdoor') {
          nextIdx = (nextIdx + 1) % DAY_ROUTINE.length;
        }
      }
      routineIdx.current = nextIdx;
      const stop = DAY_ROUTINE[nextIdx];
      path.current = buildDogRoute([pos.x, pos.z], currentlyOut, stop.spot, stop.kind === 'outdoor');
      nextRoamAt.current = t + stop.pause;
    }

    let moving = false;
    if (!wakingUp && !sceneBus.dogWaitingForPet && path.current.length > 0) {
      const heading = stepAlongPath(pos, path.current, DOG_TROT_SPEED, dt);
      moving = heading !== null;
    }

    const gy = groundYForZ(pos.z);
    pos.y = THREE.MathUtils.lerp(pos.y, gy, 1 - Math.exp(-dt * 12));

    // Only switch to the sleeping pose once fully stopped at the indoor bed.
    const distToBed = Math.hypot(pos.x - INDOOR_SPOT[0], pos.z - INDOOR_SPOT[1]);
    const atIndoorBed = distToBed < 0.08 && path.current.length === 0 && !moving;
    if (atIndoorBed) {
      stillAtBedSec.current = Math.min(SLEEP_SETTLE_SEC, stillAtBedSec.current + dt);
    } else {
      stillAtBedSec.current = 0;
    }
    const sleepingNow = evening && atIndoorBed && stillAtBedSec.current >= SLEEP_SETTLE_SEC;
    if (sleepingNow !== sleepingRef.current) {
      sleepingRef.current = sleepingNow;
      sceneBus.dogSleeping = sleepingNow;
      if (materialRef.current) {
        const nextTex = sleepingNow ? sleepTex : awakeTex;
        if (materialRef.current.map !== nextTex) {
          materialRef.current.map = nextTex;
          materialRef.current.needsUpdate = true;
        }
      }
      setSleepingUi(sleepingNow);
    }

    // Publish live dog coordinates so Menno can walk right up to him indoors or outside
    sceneBus.dogPos[0] = pos.x;
    sceneBus.dogPos[1] = pos.z;
    sceneBus.dogOutdoors = pos.z > 4.9;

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

      if (sleepingNow) {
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

  return (
    <group
      ref={rootRef}
      position={[initSpot[0], groundYForZ(initSpot[1]), initSpot[1]]}
      onClick={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        // Bark and toast synchronously inside the click, wherever the dog is (T-031 #60).
        soundEffects.play(sceneBus.dogSleeping ? 'dog-sleepy' : 'dog-bark');
        sayLine();
        // Menno then walks over (even out to the yard) and pets him. A click while he is already
        // on his way (or petting) only refreshes the toast; it never queues a second walk.
        // (`seenPetNonce` lags one frame, which also blocks a double click before Menno has set off.)
        if (!sceneBus.dogWaitingForPet && seenPetNonce.current === sceneBus.petDogNonce) {
          sceneBus.petDogNonce += 1;
          ownPetNonce.current = sceneBus.petDogNonce;
        }
      }}
      onPointerOver={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        setHovered(true);
        onHoverChange?.(true, DOG_HOVER_VERB);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        onHoverChange?.(false, DOG_HOVER_VERB);
      }}
    >
      <HoverGlow active={hovered} radius={0.65} y={0.025} lightY={0.75} lightDistance={2.4} offset={[0, 0]} />
      <group ref={billboardRef}>
        <group ref={paperRef}>
          <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
            <planeGeometry args={[width, height]} />
            <meshStandardMaterial
              ref={materialRef}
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
