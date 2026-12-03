import { useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { HoverGlow } from './props/HoverGlow';
import { getPaperDogTexture } from './props/paperSprites';
import { sceneBus } from './sceneBus';
import { soundscape } from './soundscape';

interface DogProps {
  interactive: boolean;
  evening: boolean;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string) => void;
}

const DAY_RESPONSES = [
  '🐕 Happy wiggles! The dog leans into the scratch and wags like crazy.',
  '🐕 Woof! A paw lands on your hand: more pets, please.',
  '🐕 The dog flops happily for belly rubs!',
  '🐕 A soft boop on the nose, then back to guarding the living room.',
];

const NIGHT_RESPONSES = [
  '🐕 *yawn* The dog wags sleepily in its dream and curls back up.',
  '🐕 Soft cozy snores… dreaming of chasing squirrels in the orchard.',
  '🐕 One ear twitches at your scratch, then right back to sleep.',
];

const _worldPos = new THREE.Vector3();
const _parentQuat = new THREE.Quaternion();
const _invParentQuat = new THREE.Quaternion();
const _targetQuat = new THREE.Quaternion();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');

/**
 * Paper Mario 2.5D illustrated golden farm dog with a full day/night cycle:
 * - Daytime: awake & perky, bouncy Paper Mario idle & joyful hop/heart when petted.
 * - Nighttime: flips into a curled-up sleeping dog on a cozy cushion with soft breathing & floating "z Z".
 */
export function Dog({ interactive, evening, onHoverChange, onInspectProp }: DogProps) {
  const { camera } = useThree();
  const [hovered, setHovered] = useState(false);
  const petUntil = useRef(0);
  const petCount = useRef(0);

  const rootRef = useRef<THREE.Group>(null);
  const billboardRef = useRef<THREE.Group>(null);
  const paperRef = useRef<THREE.Group>(null);
  const heartRef = useRef<THREE.Group>(null);
  const flipSpin = useRef(evening ? Math.PI * 2 : 0);

  const awakeTex = useMemo(() => getPaperDogTexture(false), []);
  const sleepTex = useMemo(() => getPaperDogTexture(true), []);
  const texture = evening ? sleepTex : awakeTex;

  // 512x448 aspect ratio standee
  const height = 0.88;
  const width = height * (512 / 448);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = clock.getElapsedTime();
    const now = performance.now();
    const petting = now < petUntil.current;
    const p = petting ? 1 - (petUntil.current - now) / 2400 : 0;

    // 1. Billboard around Y so the 2D paper dog always faces the viewer cleanly
    if (rootRef.current && billboardRef.current) {
      rootRef.current.getWorldPosition(_worldPos);
      const yawToCam = Math.atan2(camera.position.x - _worldPos.x, camera.position.z - _worldPos.z);
      rootRef.current.getWorldQuaternion(_parentQuat);
      _invParentQuat.copy(_parentQuat).invert();
      _euler.set(0, yawToCam, 0);
      _targetQuat.setFromEuler(_euler);
      billboardRef.current.quaternion.copy(_invParentQuat).multiply(_targetQuat);
    }

    // 2. Paper Mario flip on day/night transition + awake bounce vs sleepy breathing
    if (paperRef.current) {
      const targetSpin = evening ? Math.PI * 2 : 0;
      flipSpin.current = THREE.MathUtils.lerp(flipSpin.current, targetSpin, 1 - Math.exp(-dt * 8));
      paperRef.current.rotation.y = flipSpin.current;

      if (evening) {
        // Gentle slow sleeping breath + cozy wiggle when petted at night
        const breath = 1 + Math.sin(t * 1.4) * 0.032;
        const wiggle = petting ? Math.sin(t * 14) * 0.06 * Math.sin(p * Math.PI) : 0;
        paperRef.current.position.y = 0;
        paperRef.current.rotation.z = wiggle;
        paperRef.current.scale.set(1 / Math.sqrt(breath), breath, 1);
      } else {
        // Perky awake dog: happy hop & playful belly-rub tilt when petted, eager wiggle on hover
        const petHop = petting ? Math.abs(Math.sin(p * Math.PI * 3)) * 0.12 : 0;
        const petTilt = petting ? Math.sin(p * Math.PI * 4) * 0.16 : hovered ? Math.sin(t * 8) * 0.06 : Math.sin(t * 2.2) * 0.02;
        const stretch = 1 + Math.sin(t * 2.4) * 0.016 + petHop * 0.5;
        paperRef.current.position.y = petHop;
        paperRef.current.rotation.z = petTilt;
        paperRef.current.scale.set(1 / Math.sqrt(stretch), stretch, 1);
      }
    }

    if (heartRef.current) {
      heartRef.current.visible = petting;
      heartRef.current.position.y = 0.92 + p * 0.55;
      heartRef.current.scale.setScalar(petting ? 0.65 + Math.sin(p * Math.PI) * 0.55 : 0.001);
    }
  });

  const hoverVerb = evening ? 'Pet Sleeping Dog' : 'Pet the Dog';

  return (
    <group
      ref={rootRef}
      position={[-0.35, 0, 3.35]}
      onClick={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        // Menno walks over first, then kneels & pets the dog (BotW/TotK style) — dog reacts on arrival!
        sceneBus.petDogCallback = () => {
          petUntil.current = performance.now() + 2600;
          soundscape.playSfx('dog');
          const list = evening ? NIGHT_RESPONSES : DAY_RESPONSES;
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

        {/* Cozy floating zZz bubble while sleeping at night */}
        {evening && interactive && (
          <Html position={[0.24, 0.72, 0]} center zIndexRange={[8, 0]}>
            <div className="dog-zzz" aria-hidden="true">z Z</div>
          </Html>
        )}
      </group>
    </group>
  );
}
