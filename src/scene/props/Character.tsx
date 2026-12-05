import { MutableRefObject, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { getPaperCharacterTexture, PaperCharacterLook } from './paperSprites';

interface CharacterProps {
  position?: [number, number, number];
  rotation?: [number, number, number];
  shirtColor?: string;
  pantsColor?: string;
  hairColor?: string;
  skinColor?: string;
  seated?: boolean;
  holdingMug?: boolean;
  scale?: number;
  bobOffset?: number;
  hasGlasses?: boolean;
  glassesStyle?: 'round' | 'rect';
  hasBeard?: boolean;
  hasMustache?: boolean;
  /** How the beard is painted (see PaperCharacterLook.beardStyle). */
  beardStyle?: PaperCharacterLook['beardStyle'];
  hairStyle?: PaperCharacterLook['hairStyle'];
  /** Slimmer shoulders and torso for female figures. */
  figure?: 'masc' | 'fem';
  hat?: 'cap' | 'beanie';
  hatColor?: string;
  beardColor?: string;
  earrings?: boolean;
  /** Plaid flannel print on the shirt (uses shirtColor as the base). */
  flannel?: boolean;
  /** Sand-colored Patagonia-style shirt with coastal-blue stripe accents & chest pocket. */
  patagonia?: boolean;
  /** Collared button-up shirt with a button placket and rolled sleeves. */
  buttonUp?: boolean;
  /**
   * Live motion read every frame (no re-render): `walk` 0–1 bounces & tilts,
   * `wave` 0–1 does a joyful Paper Mario greeting bounce,
   * `pet` 0–1 crouches & leans forward in a BotW-style petting motion.
   */
  motion?: MutableRefObject<{ walk: number; wave: number; pet?: number }>;
}

export type CharacterMotion = { walk: number; wave: number; pet?: number };

const _worldPos = new THREE.Vector3();
const _prevWorldPos = new THREE.Vector3();
const _camRight = new THREE.Vector3();
const _moveDelta = new THREE.Vector3();
const _parentQuat = new THREE.Quaternion();
const _invParentQuat = new THREE.Quaternion();
const _targetQuat = new THREE.Quaternion();
const _euler = new THREE.Euler(0, 0, 0, 'YXZ');
const _camLocal = new THREE.Vector3();

/** Most a seated standee turns away from its chair (keeps it clear of the backrest). */
const SEATED_MAX_TURN = THREE.MathUtils.degToRad(60);
const HALF_PI = Math.PI / 2;

/**
 * Seated standee turn for a camera at angle `a` (radians) from the side being looked at.
 * Turns with the camera up to 60°, then eases back to flat (edge-on) at 90°, where the
 * other side takes over. Continuous, so the paper never snaps.
 */
function seatedTurn(a: number): number {
  const mag = Math.abs(a);
  const turn = mag <= SEATED_MAX_TURN ? mag : SEATED_MAX_TURN * Math.max(0, (HALF_PI - mag) / (HALF_PI - SEATED_MAX_TURN));
  return Math.sign(a) * turn;
}

/**
 * Paper Mario × Studio Ghibli 2.5D illustrated cardstock character standee.
 * Faces the camera around the Y axis, flips 180° like Paper Mario when changing
 * walking direction, hops playfully when walking or waving, and casts a real
 * silhouette shadow onto the 3D floor & furniture (2 draw calls vs 30+ meshes).
 */
export function Character({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  shirtColor = '#667f60',
  pantsColor = '#3f4f61',
  hairColor = '#5b4331',
  skinColor = '#f2cca8',
  seated = false,
  scale = 1,
  bobOffset = 0,
  hasGlasses = false,
  glassesStyle = 'round',
  hasBeard = false,
  hasMustache = false,
  beardStyle,
  hairStyle = 'short',
  buttonUp = false,
  motion,
  figure = 'masc',
  hat,
  hatColor = '#3f5a7a',
  beardColor = '#7d6145',
  earrings = false,
  flannel = false,
  patagonia = false,
}: CharacterProps) {
  const { camera } = useThree();
  const rootRef = useRef<THREE.Group>(null);
  const billboardRef = useRef<THREE.Group>(null);
  const paperRef = useRef<THREE.Group>(null);

  const walkPhase = useRef(0);
  const flipAngle = useRef(0);
  const facingSign = useRef(1); // +1 right, -1 left
  const prevPosInit = useRef(false);
  const prevPos = useRef(new THREE.Vector3());

  const look = useMemo<PaperCharacterLook>(
    () => ({
      shirtColor,
      pantsColor,
      hairColor,
      skinColor,
      seated,
      hasGlasses,
      glassesStyle,
      hasBeard,
      hasMustache,
      beardStyle,
      beardColor,
      hairStyle,
      figure,
      hat,
      hatColor,
      earrings,
      flannel,
      patagonia,
      buttonUp,
    }),
    [
      shirtColor,
      pantsColor,
      hairColor,
      skinColor,
      seated,
      hasGlasses,
      glassesStyle,
      hasBeard,
      hasMustache,
      beardStyle,
      beardColor,
      hairStyle,
      figure,
      hat,
      hatColor,
      earrings,
      flannel,
      patagonia,
      buttonUp,
    ],
  );

  const texture = useMemo(() => getPaperCharacterTexture(look), [look]);
  // Seated players are seen from both sides of the table, so they get a real back side.
  const backTexture = useMemo(
    () => (seated ? getPaperCharacterTexture({ ...look, back: true }) : null),
    [look, seated],
  );

  // Paper standee dimensions: 512x768 standing / 512x530 seated (identical pixel-to-meter scale)
  const canvasH = seated ? 530 : 768;
  const height = (canvasH / 768) * 1.56;
  const width = height * (512 / canvasH);
  // Chair seat top is y = 0.485; 13px bottom canvas margin ≈ 0.026m, so baseY = 0.468 rests flush on seat
  const baseY = seated ? 0.468 : 0.0;

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = clock.getElapsedTime() + bobOffset;
    const walk = motion?.current.walk ?? 0;
    const wave = motion?.current.wave ?? 0;
    const pet = motion?.current.pet ?? 0;
    walkPhase.current += dt * 10.5 * walk;
    const ph = walkPhase.current;

    // 1. Standing characters billboard smoothly around Y toward the camera;
    //    seated characters stay aligned with their chair backrest so they never clip through wood!
    const root = rootRef.current;
    const bb = billboardRef.current;
    if (root && bb) {
      if (seated) {
        // Camera direction in the chair's frame: +Z is the face side, -Z the back side.
        _camLocal.copy(camera.position);
        root.worldToLocal(_camLocal);
        const a = Math.atan2(_camLocal.x, _camLocal.z);
        // Looking at the back: measure from the back normal instead, so the back turns to us.
        const fromSide = Math.abs(a) <= HALF_PI ? a : a - Math.sign(a) * Math.PI;
        const target = seatedTurn(fromSide);
        bb.rotation.set(0, THREE.MathUtils.lerp(bb.rotation.y, target, 1 - Math.exp(-dt * 10)), 0);
      } else {
        root.getWorldPosition(_worldPos);

        // Detect screen-space left/right walking direction for classic Paper Mario 180° flip!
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

        // Compute world Y angle toward camera, then cancel parent rotation so it stays cleanly upright
        const yawToCam = Math.atan2(camera.position.x - _worldPos.x, camera.position.z - _worldPos.z);
        root.getWorldQuaternion(_parentQuat);
        _invParentQuat.copy(_parentQuat).invert();
        _euler.set(0, yawToCam, 0);
        _targetQuat.setFromEuler(_euler);
        bb.quaternion.copy(_invParentQuat).multiply(_targetQuat);
      }
    }

    // 2. Classic Paper Mario flip + bouncy walk + joyful wave + BotW-style crouching dog pet
    const paper = paperRef.current;
    if (paper) {
      const targetFlip = !seated && facingSign.current < 0 ? Math.PI : 0;
      flipAngle.current = THREE.MathUtils.lerp(
        flipAngle.current,
        targetFlip,
        1 - Math.exp(-dt * 12),
      );
      paper.rotation.y = flipAngle.current;

      const walkHop = Math.abs(Math.sin(ph)) * 0.085 * walk;
      const walkTilt = Math.sin(ph) * 0.11 * walk;
      const waveHop = Math.abs(Math.sin(t * 7.5)) * 0.075 * wave;
      const waveTilt = Math.sin(t * 7.5) * 0.1 * wave;
      const idleSway = Math.sin(t * 1.6) * 0.018 * (1 - walk) * (1 - pet);

      // BotW / TotK crouching petting motion: kneel down gently, lean toward the dog & rhythmic pet bob
      const petCrouch = -0.18 * pet + Math.sin(t * 9.5) * 0.03 * pet;
      const petLean = (-0.2 + Math.sin(t * 9.5) * 0.085) * pet;

      paper.position.y = baseY + walkHop + waveHop + petCrouch;
      paper.rotation.z = walkTilt + waveTilt + idleSway + petLean;

      // Subtle paper squash-and-stretch (crouches wider/shorter while kneeling to pet)
      const stretch =
        1 + Math.sin(t * 2.0) * 0.012 + (walkHop + waveHop) * 0.35 - 0.14 * pet;
      const squash = 1 / Math.sqrt(Math.max(0.65, stretch));
      paper.scale.set(squash, stretch, 1);
    }
  });

  return (
    <group ref={rootRef} position={position} rotation={rotation} scale={scale}>
      <group ref={billboardRef}>
        <group ref={paperRef} position={[0, baseY, 0]}>
          {/* Illustrated Paper Mario cardstock standee (DoubleSide mirrors cleanly on 180° flip).
              Seated standees use the front art on the front face and the back-of-head art on the back. */}
          <mesh position={[0, height / 2, 0]} castShadow receiveShadow>
            <planeGeometry args={[width, height]} />
            <meshStandardMaterial
              map={texture}
              alphaTest={0.45}
              roughness={0.86}
              metalness={0.0}
              side={backTexture ? THREE.FrontSide : THREE.DoubleSide}
              shadowSide={THREE.DoubleSide}
            />
          </mesh>
          {backTexture && (
            <mesh position={[0, height / 2, 0]} receiveShadow>
              <planeGeometry args={[width, height]} />
              <meshStandardMaterial
                map={backTexture}
                alphaTest={0.45}
                roughness={0.86}
                metalness={0.0}
                side={THREE.BackSide}
              />
            </mesh>
          )}
        </group>
      </group>
    </group>
  );
}
