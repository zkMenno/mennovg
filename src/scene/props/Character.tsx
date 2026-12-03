import { MutableRefObject, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { getToonGradient, INK_OUTLINE } from '../toon';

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
  hasBeard?: boolean;
  hairStyle?: 'short' | 'japanese-bun' | 'curly' | 'long' | 'ponytail' | 'bob' | 'buzz';
  /** Slimmer shoulders and torso for female figures. */
  figure?: 'masc' | 'fem';
  hat?: 'cap' | 'beanie';
  hatColor?: string;
  beardColor?: string;
  earrings?: boolean;
  /** Plaid flannel print on the shirt (uses shirtColor as the base). */
  flannel?: boolean;
  /** Collared button-up shirt with a button placket and rolled sleeves. */
  buttonUp?: boolean;
  /**
   * Live motion read every frame (no re-render): `walk` 0–1 swings arms and legs,
   * `wave` 0–1 raises the right arm in a wave.
   */
  motion?: MutableRefObject<{ walk: number; wave: number }>;
}

export type CharacterMotion = { walk: number; wave: number };

/** Stylized cozy Ghibli-inspired character figurine with cel shading & gentle idle motion */
export function Character({
  position = [0, 0, 0],
  rotation = [0, 0, 0],
  shirtColor = '#667f60',
  pantsColor = '#3f4f61',
  hairColor = '#5b4331',
  skinColor = '#f2cca8',
  seated = false,
  holdingMug = false,
  scale = 1,
  bobOffset = 0,
  hasGlasses = false,
  hasBeard = false,
  hairStyle = 'short',
  buttonUp = false,
  motion,
  figure = 'masc',
  hat,
  hatColor = '#3f5a7a',
  beardColor = '#7d6145',
  earrings = false,
  flannel = false,
}: CharacterProps) {
  const grad = useMemo(() => getToonGradient(), []);
  const shirtMap = useMemo(() => (flannel ? getFlannelTexture(shirtColor) : null), [flannel, shirtColor]);
  // With a plaid map the base colour is baked into the texture.
  const shirtTint = shirtMap ? '#ffffff' : shirtColor;
  const torsoScale: [number, number, number] = figure === 'fem' ? [0.9, 0.97, 0.88] : [1, 1, 1];
  const noseColor = useMemo(() => new THREE.Color(skinColor).multiplyScalar(0.9).getStyle(), [skinColor]);
  const upperBodyRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const walkPhase = useRef(0);

  useFrame(({ clock }, delta) => {
    if (!upperBodyRef.current) return;
    const t = clock.getElapsedTime() + bobOffset;
    const walk = motion?.current.walk ?? 0;
    const wave = motion?.current.wave ?? 0;
    walkPhase.current += Math.min(delta, 0.1) * 9 * walk;
    const ph = walkPhase.current;
    const stride = Math.sin(ph) * 0.55 * walk;

    upperBodyRef.current.position.y =
      (seated ? 0.52 : 0.72) + Math.sin(t * 1.8) * 0.012 * (1 - walk) + Math.abs(Math.sin(ph)) * 0.03 * walk;
    upperBodyRef.current.rotation.z = Math.sin(t * 0.9) * 0.018 * (1 - walk);

    if (!seated) {
      if (leftLegRef.current) leftLegRef.current.rotation.x = stride;
      if (rightLegRef.current) rightLegRef.current.rotation.x = -stride;
    }
    if (leftArmRef.current) leftArmRef.current.rotation.x = -stride * 0.8;
    if (rightArmRef.current) {
      // Waving: arm up beside the head, hand rocking side to side.
      rightArmRef.current.rotation.x = THREE.MathUtils.lerp(stride * 0.8, -2.6, wave);
      rightArmRef.current.rotation.z = wave * (0.35 + Math.sin(t * 9) * 0.3);
    }
  });

  return (
    <group position={position} rotation={rotation} scale={scale}>
      {seated ? (
        <group>
          <mesh position={[-0.09, 0.44, 0.14]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <capsuleGeometry args={[0.075, 0.22, 6, 10]} />
            <meshToonMaterial color={pantsColor} gradientMap={grad} />
          </mesh>
          <mesh position={[0.09, 0.44, 0.14]} rotation={[Math.PI / 2, 0, 0]} castShadow>
            <capsuleGeometry args={[0.075, 0.22, 6, 10]} />
            <meshToonMaterial color={pantsColor} gradientMap={grad} />
          </mesh>
          <mesh position={[-0.09, 0.24, 0.27]} castShadow>
            <capsuleGeometry args={[0.065, 0.24, 6, 10]} />
            <meshToonMaterial color={pantsColor} gradientMap={grad} />
          </mesh>
          <mesh position={[0.09, 0.24, 0.27]} castShadow>
            <capsuleGeometry args={[0.065, 0.24, 6, 10]} />
            <meshToonMaterial color={pantsColor} gradientMap={grad} />
          </mesh>
        </group>
      ) : (
        <group>
          {/* Legs pivot at the hip so they can swing when walking */}
          {([-0.09, 0.09] as const).map((x, i) => (
            <group key={x} ref={i === 0 ? leftLegRef : rightLegRef} position={[x, 0.66, 0]}>
              <mesh position={[0, -0.3, 0]} castShadow>
                <capsuleGeometry args={[0.075, 0.46, 6, 10]} />
                <meshToonMaterial color={pantsColor} gradientMap={grad} />
                <Outlines thickness={0.012} color={INK_OUTLINE} />
              </mesh>
              <mesh position={[0, -0.61, 0.04]} castShadow>
                <boxGeometry args={[0.12, 0.08, 0.2]} />
                <meshToonMaterial color="#4a392d" gradientMap={grad} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      <group ref={upperBodyRef} position={[0, seated ? 0.52 : 0.72, 0]}>
        {/* Torso / Shirt */}
        <mesh position={[0, 0.24, 0]} scale={torsoScale} castShadow>
          <capsuleGeometry args={[0.17, 0.24, 8, 14]} />
          <meshToonMaterial color={shirtTint} map={shirtMap} gradientMap={grad} />
          <Outlines thickness={0.014} color={INK_OUTLINE} />
        </mesh>

        {/* Left arm (pivots at the shoulder) */}
        <group ref={leftArmRef} position={[figure === 'fem' ? -0.18 : -0.2, 0.36, 0]}>
          <mesh
            position={[-0.03, -0.16, seated ? 0.1 : 0]}
            rotation={[seated ? -0.75 : 0.08, 0, 0.22]}
            castShadow
          >
            <capsuleGeometry args={[0.055, 0.26, 6, 10]} />
            <meshToonMaterial color={shirtTint} map={shirtMap} gradientMap={grad} />
          </mesh>
          {buttonUp && (
            <mesh position={[-0.06, -0.3, seated ? 0.2 : 0]} castShadow>
              <sphereGeometry args={[0.048, 10, 8]} />
              <meshToonMaterial color={skinColor} gradientMap={grad} />
            </mesh>
          )}
        </group>

        {/* Right arm (pivots at the shoulder; also used for waving) */}
        <group ref={rightArmRef} position={[figure === 'fem' ? 0.18 : 0.2, 0.36, 0]}>
          <mesh
            position={[0.03, holdingMug ? -0.12 : -0.16, holdingMug ? 0.14 : seated ? 0.1 : 0]}
            rotation={[holdingMug ? -1.05 : seated ? -0.75 : -0.05, 0, -0.22]}
            castShadow
          >
            <capsuleGeometry args={[0.055, 0.26, 6, 10]} />
            <meshToonMaterial color={shirtTint} map={shirtMap} gradientMap={grad} />
          </mesh>
          {/* Coffee mug */}
          {holdingMug && (
            <group position={[0.05, -0.11, 0.29]}>
              <mesh castShadow>
                <cylinderGeometry args={[0.048, 0.044, 0.1, 12]} />
                <meshToonMaterial color="#f5ede0" gradientMap={grad} />
                <Outlines thickness={0.01} color={INK_OUTLINE} />
              </mesh>
              <mesh position={[0, 0.045, 0]}>
                <cylinderGeometry args={[0.04, 0.04, 0.015, 10]} />
                <meshToonMaterial color="#4b2f1f" gradientMap={grad} />
              </mesh>
            </group>
          )}
        </group>

        {/* Button-up details: collar, placket and buttons */}
        {buttonUp && (
          <group>
            {[-1, 1].map((side) => (
              <mesh key={side} position={[side * 0.06, 0.43, 0.1]} rotation={[0.5, 0, side * -0.55]}>
                <boxGeometry args={[0.09, 0.05, 0.02]} />
                <meshToonMaterial color={shirtTint} map={shirtMap} gradientMap={grad} />
                <Outlines thickness={0.008} color={INK_OUTLINE} />
              </mesh>
            ))}
            <mesh position={[0, 0.24, 0.168]}>
              <boxGeometry args={[0.03, 0.34, 0.01]} />
              <meshToonMaterial color={shirtColor} gradientMap={grad} />
            </mesh>
            {[0.36, 0.28, 0.2, 0.12].map((y) => (
              <mesh key={y} position={[0, y, 0.176]}>
                <sphereGeometry args={[0.009, 6, 6]} />
                <meshToonMaterial color="#efe6d6" gradientMap={grad} />
              </mesh>
            ))}
          </group>
        )}

        {/* Head */}
        <mesh position={[0, 0.59, 0]} castShadow>
          <sphereGeometry args={[0.155, 18, 18]} />
          <meshToonMaterial color={skinColor} gradientMap={grad} />
          <Outlines thickness={0.014} color={INK_OUTLINE} />
        </mesh>

        {/* Hair — natural textured swept-back hair with relaxed low-mid man bun */}
        {hairStyle === 'japanese-bun' ? (
          <group>
            {/* Full natural hair cap wrapping the crown and back */}
            <mesh position={[0, 0.625, -0.022]} scale={[1.04, 0.96, 1.06]} castShadow>
              <sphereGeometry args={[0.158, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.68]} />
              <meshToonMaterial color={hairColor} gradientMap={grad} />
            </mesh>
            {/* Swept-back front volume & textured hairline strands */}
            <mesh position={[0, 0.728, 0.025]} rotation={[-0.25, 0, 0]} scale={[1.15, 0.52, 1.05]} castShadow>
              <dodecahedronGeometry args={[0.11, 1]} />
              <meshToonMaterial color={hairColor} gradientMap={grad} />
            </mesh>
            <mesh position={[-0.088, 0.69, 0.04]} rotation={[0.12, -0.35, 0.22]} scale={[0.68, 0.58, 1.05]} castShadow>
              <dodecahedronGeometry args={[0.085, 1]} />
              <meshToonMaterial color={hairColor} gradientMap={grad} />
            </mesh>
            <mesh position={[0.088, 0.69, 0.04]} rotation={[0.12, 0.35, -0.22]} scale={[0.68, 0.58, 1.05]} castShadow>
              <dodecahedronGeometry args={[0.085, 1]} />
              <meshToonMaterial color={hairColor} gradientMap={grad} />
            </mesh>
            {/* Relaxed low-mid tied bun tucked naturally at the back */}
            <mesh position={[0, 0.635, -0.175]} scale={[1.05, 0.88, 0.92]} castShadow>
              <dodecahedronGeometry args={[0.068, 1]} />
              <meshToonMaterial color={hairColor} gradientMap={grad} />
              <Outlines thickness={0.01} color={INK_OUTLINE} />
            </mesh>
            <mesh position={[0, 0.635, -0.145]} rotation={[0.15, 0, 0]}>
              <torusGeometry args={[0.046, 0.01, 8, 14]} />
              <meshToonMaterial color="#2f2a27" gradientMap={grad} />
            </mesh>
          </group>
        ) : hairStyle === 'curly' ? (
          <group>
            {[
              [0, 0.72, -0.02],
              [-0.09, 0.69, 0.02],
              [0.09, 0.69, 0.02],
              [-0.12, 0.62, -0.06],
              [0.12, 0.62, -0.06],
              [0, 0.68, -0.11],
              [-0.06, 0.6, -0.13],
              [0.06, 0.6, -0.13],
              [0, 0.73, 0.07],
            ].map((p, i) => (
              <mesh key={i} position={p as [number, number, number]} castShadow>
                <icosahedronGeometry args={[0.068, 1]} />
                <meshToonMaterial color={hairColor} gradientMap={grad} />
              </mesh>
            ))}
          </group>
        ) : hairStyle === 'ponytail' ? (
          <group>
            <mesh position={[0, 0.655, -0.02]} castShadow>
              <sphereGeometry args={[0.164, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
              <meshToonMaterial color={hairColor} gradientMap={grad} />
            </mesh>
            <mesh position={[0, 0.66, -0.16]}>
              <torusGeometry args={[0.03, 0.01, 6, 12]} />
              <meshToonMaterial color="#c9473a" gradientMap={grad} />
            </mesh>
            <mesh position={[0, 0.54, -0.2]} rotation={[0.35, 0, 0]} castShadow>
              <capsuleGeometry args={[0.05, 0.2, 6, 10]} />
              <meshToonMaterial color={hairColor} gradientMap={grad} />
              <Outlines thickness={0.01} color={INK_OUTLINE} />
            </mesh>
          </group>
        ) : hairStyle === 'bob' ? (
          <group>
            <mesh position={[0, 0.63, -0.015]} scale={[1.1, 1, 1.08]} castShadow>
              <sphereGeometry args={[0.168, 18, 14, 0, Math.PI * 2, 0, Math.PI * 0.72]} />
              <meshToonMaterial color={hairColor} gradientMap={grad} />
              <Outlines thickness={0.01} color={INK_OUTLINE} />
            </mesh>
            {/* Fringe */}
            <mesh position={[0, 0.7, 0.09]} rotation={[0.9, 0, 0]} scale={[1.2, 0.5, 0.6]}>
              <sphereGeometry args={[0.09, 12, 8]} />
              <meshToonMaterial color={hairColor} gradientMap={grad} />
            </mesh>
          </group>
        ) : hairStyle === 'buzz' ? (
          <mesh position={[0, 0.635, -0.01]} castShadow>
            <sphereGeometry args={[0.158, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
            <meshToonMaterial color={hairColor} gradientMap={grad} />
          </mesh>
        ) : hairStyle === 'long' ? (
          <group>
            <mesh position={[0, 0.65, -0.025]} castShadow>
              <sphereGeometry args={[0.165, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.62]} />
              <meshToonMaterial color={hairColor} gradientMap={grad} />
            </mesh>
            <mesh position={[0, 0.5, -0.11]} castShadow>
              <capsuleGeometry args={[0.13, 0.2, 6, 12]} />
              <meshToonMaterial color={hairColor} gradientMap={grad} />
            </mesh>
          </group>
        ) : (
          <mesh position={[0, 0.65, -0.025]} castShadow>
            <sphereGeometry args={[0.162, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.6]} />
            <meshToonMaterial color={hairColor} gradientMap={grad} />
          </mesh>
        )}

        {/* Warm trimmed beard & friendly smile */}
        {hasBeard && (
          <group>
            {/* Lower jaw / chin trimmed beard */}
            <mesh position={[0, 0.49, 0.06]} scale={[1.05, 0.72, 0.92]}>
              <sphereGeometry args={[0.115, 14, 10, 0, Math.PI * 2, Math.PI * 0.45, Math.PI * 0.55]} />
              <meshToonMaterial color={beardColor} gradientMap={grad} />
            </mesh>
            {/* Subtle mustache */}
            <mesh position={[0, 0.535, 0.145]} rotation={[0, 0, Math.PI / 2]}>
              <capsuleGeometry args={[0.013, 0.068, 4, 8]} />
              <meshToonMaterial color={beardColor} gradientMap={grad} />
            </mesh>
            {/* Friendly warm smile */}
            <mesh position={[0, 0.515, 0.148]} rotation={[0, 0, Math.PI]}>
              <torusGeometry args={[0.028, 0.0055, 6, 12, Math.PI]} />
              <meshToonMaterial color="#593b2e" gradientMap={grad} />
            </mesh>
          </group>
        )}

        {/* Face details: nose, ears, eyebrows, smile */}
        <mesh position={[0, 0.565, 0.152]} scale={[0.8, 1, 0.9]}>
          <sphereGeometry args={[0.022, 10, 8]} />
          <meshToonMaterial color={noseColor} gradientMap={grad} />
        </mesh>
        {[-1, 1].map((side) => (
          <mesh key={side} position={[side * 0.152, 0.585, -0.01]} scale={[0.5, 1, 0.8]}>
            <sphereGeometry args={[0.032, 10, 8]} />
            <meshToonMaterial color={skinColor} gradientMap={grad} />
          </mesh>
        ))}
        {[-1, 1].map((side) => (
          <mesh key={`b${side}`} position={[side * 0.053, 0.632, 0.142]} rotation={[0, 0, side * -0.12 + Math.PI / 2]}>
            <capsuleGeometry args={[0.007, 0.03, 4, 6]} />
            <meshToonMaterial color={hairColor} gradientMap={grad} />
          </mesh>
        ))}
        {!hasBeard && (
          <mesh position={[0, 0.522, 0.145]} rotation={[0.2, 0, Math.PI]}>
            <torusGeometry args={[0.026, 0.005, 6, 12, Math.PI]} />
            <meshToonMaterial color="#8a4a3c" gradientMap={grad} />
          </mesh>
        )}
        {earrings &&
          [-1, 1].map((side) => (
            <mesh key={`e${side}`} position={[side * 0.158, 0.55, 0]}>
              <torusGeometry args={[0.014, 0.004, 6, 12]} />
              <meshStandardMaterial color="#e2b04a" metalness={0.8} roughness={0.3} />
            </mesh>
          ))}

        {/* Hats */}
        {hat === 'cap' && (
          <group position={[0, 0.69, 0]} rotation={[-0.08, 0, 0]}>
            <mesh castShadow>
              <sphereGeometry args={[0.168, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.5]} />
              <meshToonMaterial color={hatColor} gradientMap={grad} />
              <Outlines thickness={0.01} color={INK_OUTLINE} />
            </mesh>
            {/* Brim */}
            <mesh position={[0, 0.005, 0.15]} scale={[1, 0.18, 1]}>
              <cylinderGeometry args={[0.11, 0.11, 0.06, 16, 1, false, -Math.PI / 2, Math.PI]} />
              <meshToonMaterial color={hatColor} gradientMap={grad} />
            </mesh>
            <mesh position={[0, 0.165, 0]}>
              <sphereGeometry args={[0.018, 8, 8]} />
              <meshToonMaterial color={hatColor} gradientMap={grad} />
            </mesh>
          </group>
        )}
        {hat === 'beanie' && (
          <group position={[0, 0.67, -0.01]}>
            <mesh castShadow>
              <sphereGeometry args={[0.172, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.55]} />
              <meshToonMaterial color={hatColor} gradientMap={grad} />
              <Outlines thickness={0.01} color={INK_OUTLINE} />
            </mesh>
            <mesh position={[0, -0.005, 0]} rotation={[Math.PI / 2, 0, 0]}>
              <torusGeometry args={[0.165, 0.022, 8, 24]} />
              <meshToonMaterial color={hatColor} gradientMap={grad} />
            </mesh>
          </group>
        )}

        {/* Eyes */}
        <mesh position={[-0.052, 0.6, 0.138]}>
          <sphereGeometry args={[0.014, 8, 8]} />
          <meshToonMaterial color="#2a221d" gradientMap={grad} />
        </mesh>
        <mesh position={[0.052, 0.6, 0.138]}>
          <sphereGeometry args={[0.014, 8, 8]} />
          <meshToonMaterial color="#2a221d" gradientMap={grad} />
        </mesh>

        {/* Round tortoiseshell/dark-metal glasses with warm gold bridge */}
        {hasGlasses && (
          <group position={[0, 0.6, 0.152]}>
            <mesh position={[-0.055, 0, 0]}>
              <torusGeometry args={[0.036, 0.0055, 8, 18]} />
              <meshToonMaterial color="#362b23" gradientMap={grad} />
            </mesh>
            <mesh position={[0.055, 0, 0]}>
              <torusGeometry args={[0.036, 0.0055, 8, 18]} />
              <meshToonMaterial color="#362b23" gradientMap={grad} />
            </mesh>
            {/* Gold nose bridge */}
            <mesh position={[0, 0.004, 0]}>
              <boxGeometry args={[0.038, 0.007, 0.007]} />
              <meshStandardMaterial color="#d4a756" metalness={0.75} roughness={0.28} />
            </mesh>
          </group>
        )}
      </group>
    </group>
  );
}

const flannelCache = new Map<string, THREE.CanvasTexture>();

/** Plaid flannel print built on a base colour (cached per colour). */
function getFlannelTexture(base: string): THREE.CanvasTexture {
  const cached = flannelCache.get(base);
  if (cached) return cached;
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const c = new THREE.Color(base);
  const dark = c.clone().multiplyScalar(0.62).getStyle();
  const light = c.clone().lerp(new THREE.Color('#f1e6d2'), 0.35).getStyle();
  ctx.fillStyle = c.getStyle();
  ctx.fillRect(0, 0, size, size);
  // Wide dark bands both ways, thin light pinstripes: a classic flannel check.
  ctx.globalAlpha = 0.55;
  ctx.fillStyle = dark;
  ctx.fillRect(0, 40, size, 34);
  ctx.fillRect(40, 0, 34, size);
  ctx.globalAlpha = 0.7;
  ctx.fillStyle = light;
  ctx.fillRect(0, 96, size, 4);
  ctx.fillRect(96, 0, 4, size);
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = dark;
  ctx.fillRect(0, 12, size, 3);
  ctx.fillRect(12, 0, 3, size);
  ctx.globalAlpha = 1;
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.5, 2.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  flannelCache.set(base, tex);
  return tex;
}
