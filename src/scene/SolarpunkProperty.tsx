import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { getToonGradient, INK_OUTLINE } from './toon';

interface SolarpunkPropertyProps {
  isExterior: boolean;
  evening: boolean;
  onEnterHouse: () => void;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string) => void;
}

function createSolarPanelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#365a8a';
  ctx.fillRect(0, 0, 512, 384);

  const grad = ctx.createLinearGradient(0, 0, 512, 384);
  grad.addColorStop(0, 'rgba(135, 190, 245, 0.32)');
  grad.addColorStop(0.5, 'rgba(60, 100, 158, 0.08)');
  grad.addColorStop(1, 'rgba(28, 52, 92, 0.25)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 384);

  ctx.strokeStyle = '#d6e5f5';
  ctx.lineWidth = 4;
  for (let x = 0; x <= 512; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 384);
    ctx.stroke();
  }
  for (let y = 0; y <= 384; y += 64) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  }

  ctx.strokeStyle = '#e8eef5';
  ctx.lineWidth = 14;
  ctx.strokeRect(0, 0, 512, 384);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
  return tex;
}

function createMeadowTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 1024;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#8fba54';
  ctx.fillRect(0, 0, 1024, 1024);

  for (let i = 0; i < 110; i++) {
    const x = (i * 173 + 91) % 1024;
    const y = (i * 251 + 43) % 1024;
    const r = 42 + (i % 65);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(182, 216, 106, 0.3)' : 'rgba(100, 148, 66, 0.24)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  for (let i = 0; i < 200; i++) {
    const x = (i * 317 + 19) % 1024;
    const y = (i * 421 + 87) % 1024;
    ctx.fillStyle = i % 4 === 0 ? '#fff9e6' : i % 4 === 1 ? '#f6d860' : i % 4 === 2 ? '#b187d6' : '#f29572';
    ctx.beginPath();
    ctx.arc(x, y, 2.7, 0, Math.PI * 2);
    ctx.fill();
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3, 3);
  return tex;
}

function FruitTree({
  position,
  scale = 1,
  fruitColor = '#d9483b',
}: {
  position: [number, number, number];
  scale?: number;
  fruitColor?: string;
}) {
  const grad = useMemo(() => getToonGradient(), []);
  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.14, 0.24, 1.7, 10]} />
        <meshToonMaterial color="#7d5336" gradientMap={grad} />
        <Outlines thickness={0.02} color={INK_OUTLINE} />
      </mesh>
      <mesh position={[0, 2.05, 0]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1.05, 1]} />
        <meshToonMaterial color="#659e47" gradientMap={grad} />
        <Outlines thickness={0.022} color={INK_OUTLINE} />
      </mesh>
      <mesh position={[0.55, 1.85, 0.38]} castShadow>
        <dodecahedronGeometry args={[0.68, 1]} />
        <meshToonMaterial color="#7bb550" gradientMap={grad} />
      </mesh>
      <mesh position={[-0.52, 1.9, -0.35]} castShadow>
        <dodecahedronGeometry args={[0.72, 1]} />
        <meshToonMaterial color="#578c3d" gradientMap={grad} />
      </mesh>
      {[
        [0.65, 1.95, 0.72],
        [-0.5, 2.2, 0.75],
        [0.2, 1.65, 0.92],
        [0.85, 2.25, 0.1],
        [-0.75, 1.72, 0.42],
        [0.12, 2.65, 0.52],
      ].map((pos, i) => (
        <mesh key={i} position={pos as [number, number, number]} castShadow>
          <sphereGeometry args={[0.11, 10, 10]} />
          <meshToonMaterial color={fruitColor} gradientMap={grad} />
        </mesh>
      ))}
    </group>
  );
}

/** Cozy neighboring rural hamlet cottage in the background */
function NeighborCottage({
  position,
  rotation = [0, 0, 0],
  wallColor = '#f4ebd9',
  roofColor = '#c96d49',
  scale = 1,
  evening = false,
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  wallColor?: string;
  roofColor?: string;
  scale?: number;
  evening?: boolean;
}) {
  const grad = useMemo(() => getToonGradient(), []);
  return (
    <group position={position} rotation={rotation} scale={scale}>
      <mesh position={[0, 1.3, 0]} castShadow receiveShadow>
        <boxGeometry args={[3.4, 2.6, 2.8]} />
        <meshToonMaterial color={wallColor} gradientMap={grad} />
        <Outlines thickness={0.022} color={INK_OUTLINE} />
      </mesh>
      <mesh position={[0, 3.35, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[2.75, 1.7, 4]} />
        <meshToonMaterial color={roofColor} gradientMap={grad} />
        <Outlines thickness={0.022} color={INK_OUTLINE} />
      </mesh>
      {/* Chimney */}
      <mesh position={[0.9, 3.9, -0.4]}>
        <boxGeometry args={[0.42, 0.95, 0.42]} />
        <meshToonMaterial color="#d8cec0" gradientMap={grad} />
      </mesh>
      {/* Warm windows */}
      {[-0.8, 0.8].map((x, i) => (
        <mesh key={i} position={[x, 1.45, 1.42]}>
          <planeGeometry args={[0.68, 0.72]} />
          <meshStandardMaterial
            color={evening ? '#ffda88' : '#b7d6e6'}
            emissive={evening ? '#ffbd59' : '#000000'}
            emissiveIntensity={evening ? 1.5 : 0}
          />
        </mesh>
      ))}
    </group>
  );
}

function RaisedBed({
  position,
  rotation = [0, 0, 0],
  size = [2.6, 0.42, 1.65],
}: {
  position: [number, number, number];
  rotation?: [number, number, number];
  size?: [number, number, number];
}) {
  const grad = useMemo(() => getToonGradient(), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, size[1] / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshToonMaterial color="#b27e4c" gradientMap={grad} />
        <Outlines thickness={0.018} color={INK_OUTLINE} />
      </mesh>
      <mesh position={[0, size[1] - 0.02, 0]} receiveShadow>
        <boxGeometry args={[size[0] - 0.18, 0.08, size[2] - 0.18]} />
        <meshToonMaterial color="#6e4b34" gradientMap={grad} />
      </mesh>
      {[
        [-0.75, 0.56, -0.32, '#5a9944', 0.28],
        [-0.2, 0.58, -0.28, '#81ba50', 0.3],
        [0.45, 0.56, -0.3, '#4c863b', 0.28],
        [0.82, 0.55, 0.28, '#73ad48', 0.26],
        [-0.65, 0.55, 0.3, '#8dc45a', 0.27],
        [0.05, 0.6, 0.25, '#5f9c46', 0.3],
      ].map(([x, y, z, col, r], i) => (
        <mesh key={i} position={[x as number, y as number, z as number]} castShadow>
          <dodecahedronGeometry args={[r as number, 0]} />
          <meshToonMaterial color={col as string} gradientMap={grad} />
        </mesh>
      ))}
      {[
        [-0.3, 0.78, 0.22, '#f2b84b'],
        [0.52, 0.76, -0.22, '#e25b45'],
        [0.2, 0.78, 0.35, '#f2b84b'],
      ].map(([x, y, z, col], i) => (
        <mesh key={i} position={[x as number, y as number, z as number]}>
          <sphereGeometry args={[0.09, 8, 8]} />
          <meshToonMaterial color={col as string} gradientMap={grad} />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Rural hamlet / big suburban Solarpunk homestead surrounding Menno's living room.
 * Features neighboring cottages, clickable greenhouse, EV charger, beehive, raised beds & fruit trees.
 */
export function SolarpunkProperty({
  isExterior,
  evening,
  onEnterHouse,
  onHoverChange,
  onInspectProp,
}: SolarpunkPropertyProps) {
  const grad = useMemo(() => getToonGradient(), []);
  const solarTex = useMemo(() => createSolarPanelTexture(), []);
  const meadowTex = useMemo(() => createMeadowTexture(), []);

  const shellRef = useRef<THREE.Group>(null);
  const progressRef = useRef(isExterior ? 1 : 0);
  const gardenLight1Ref = useRef<THREE.PointLight>(null);
  const gardenLight2Ref = useRef<THREE.PointLight>(null);
  const greenhouseLightRef = useRef<THREE.PointLight>(null);
  const nightGlowRef = useRef(evening ? 1 : 0);

  const [hoveredProp, setHoveredProp] = useState<
    'house' | 'greenhouse' | 'ev' | 'hive' | 'doghouse' | 'greenwall' | 'gnome' | null
  >(null);

  useFrame((_, delta) => {
    const target = isExterior ? 1 : 0;
    progressRef.current = THREE.MathUtils.lerp(
      progressRef.current,
      target,
      1 - Math.exp(-delta * 4.2),
    );
    const p = progressRef.current;

    if (shellRef.current) {
      shellRef.current.position.y = (1 - p) * 6.5;
      shellRef.current.scale.setScalar(0.001 + p * 0.999);
      shellRef.current.visible = p > 0.03;
    }

    // Smooth gradual fade-in of solar garden lights during dusk
    nightGlowRef.current = THREE.MathUtils.lerp(
      nightGlowRef.current,
      evening ? 1 : 0,
      1 - Math.exp(-delta * 1.3),
    );
    const g = nightGlowRef.current;
    if (gardenLight1Ref.current) gardenLight1Ref.current.intensity = g * 3.8;
    if (gardenLight2Ref.current) gardenLight2Ref.current.intensity = g * 3.4;
    if (greenhouseLightRef.current) greenhouseLightRef.current.intensity = g * 3.2;
  });

  return (
    <group>
      {/* === Surrounding Sunlit Rural Meadow === */}
      <mesh position={[0, -0.3, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[42, 48]} />
        <meshToonMaterial map={meadowTex} color={evening ? '#465d41' : '#ffffff'} gradientMap={grad} />
      </mesh>

      {/* Soft rural hamlet hills & hedgerows (suburban/countryside, not steep cliffs) */}
      {[
        { pos: [-16, 0.8, -22], scale: [18, 2.8, 11], color: evening ? '#2d3f35' : '#96bf63' },
        { pos: [14, 1.1, -24], scale: [22, 3.4, 12], color: evening ? '#283830' : '#85b357' },
        { pos: [-24, 0.9, -4], scale: [13, 2.6, 18], color: evening ? '#2f4036' : '#a1c86b' },
      ].map((hill, i) => (
        <mesh
          key={i}
          position={hill.pos as [number, number, number]}
          scale={hill.scale as [number, number, number]}
        >
          <sphereGeometry args={[1, 20, 14, 0, Math.PI * 2, 0, Math.PI / 2]} />
          <meshToonMaterial color={hill.color} gradientMap={grad} />
        </mesh>
      ))}

      {/* === Neighboring Rural Hamlet Cottages (like your reference images!) === */}
      <NeighborCottage
        position={[-16.5, -0.28, -14.5]}
        rotation={[0, 0.35, 0]}
        wallColor="#f5ecda"
        roofColor="#cc6e4a"
        scale={1.05}
        evening={evening}
      />
      <NeighborCottage
        position={[-2.5, -0.28, -18.5]}
        rotation={[0, -0.18, 0]}
        wallColor="#efe4cf"
        roofColor="#b85d40"
        scale={0.92}
        evening={evening}
      />
      <NeighborCottage
        position={[13.5, -0.28, -14.0]}
        rotation={[0, -0.5, 0]}
        wallColor="#f2e8d5"
        roofColor="#c9744d"
        scale={1.0}
        evening={evening}
      />

      {/* Rural country lane curving past the front of the big plot */}
      <mesh position={[0, -0.285, 13.8]} rotation={[-Math.PI / 2, 0, 0.04]} receiveShadow>
        <planeGeometry args={[46, 2.6]} />
        <meshToonMaterial color={evening ? '#5b564e' : '#d8cab0'} gradientMap={grad} />
      </mesh>

      {/* Warm stone & wooden-plank garden walkway */}
      <mesh position={[-0.6, -0.27, 7.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.1, 7.6]} />
        <meshToonMaterial color="#e0c7a0" gradientMap={grad} />
      </mesh>
      {/* Stepping stones branching to the herb spiral & pond */}
      {[
        [1.1, -0.265, 5.4],
        [2.4, -0.265, 5.2],
        [4.1, -0.265, 5.0],
        [5.4, -0.265, 4.7],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]} rotation={[-Math.PI / 2, 0, i * 0.4]}>
          <circleGeometry args={[0.38, 10]} />
          <meshToonMaterial color="#dfd4c0" gradientMap={grad} />
        </mesh>
      ))}

      {/* === Warm Solar Garden Path Bollards (glow softly in Evening / Dark mode) === */}
      {[
        [-1.85, -0.28, 5.8],
        [0.65, -0.28, 6.2],
        [-1.85, -0.28, 9.4],
        [0.65, -0.28, 9.6],
        [3.3, -0.28, 5.6],
        [6.1, -0.28, 3.6],
      ].map(([x, y, z], i) => (
        <group key={i} position={[x, y, z]}>
          {/* Dark timber/metal bollard post */}
          <mesh position={[0, 0.24, 0]} castShadow>
            <cylinderGeometry args={[0.055, 0.065, 0.48, 8]} />
            <meshToonMaterial color="#3b332d" gradientMap={grad} />
          </mesh>
          {/* Warm glowing lantern head */}
          <mesh position={[0, 0.52, 0]}>
            <cylinderGeometry args={[0.075, 0.065, 0.14, 10]} />
            <meshStandardMaterial
              color="#fff1c4"
              emissive="#ffbc59"
              emissiveIntensity={evening ? 2.6 : 0.22}
            />
          </mesh>
          {/* Tiny solar cap */}
          <mesh position={[0, 0.61, 0]}>
            <cylinderGeometry args={[0.095, 0.095, 0.035, 10]} />
            <meshToonMaterial color="#2f2a27" gradientMap={grad} />
          </mesh>
        </group>
      ))}

      {/* Smoothly fading warm evening garden & greenhouse pools of light */}
      <pointLight
        ref={gardenLight1Ref}
        position={[-0.6, 1.1, 7.6]}
        color="#ffc56e"
        intensity={0}
        distance={10}
        decay={2}
      />
      <pointLight
        ref={gardenLight2Ref}
        position={[5.2, 1.1, 4.4]}
        color="#ffcb78"
        intensity={0}
        distance={9}
        decay={2}
      />
      <pointLight
        ref={greenhouseLightRef}
        position={[9.2, 1.35, -1.6]}
        color="#ffd285"
        intensity={0}
        distance={8}
        decay={2}
      />

      {/* Cozy wooden garden bench outside the right wall */}
      <group position={[6.1, -0.28, 1.3]} rotation={[0, Math.PI / 2, 0]}>
        <mesh position={[0, 0.46, 0]} castShadow>
          <boxGeometry args={[1.45, 0.1, 0.48]} />
          <meshToonMaterial color="#b38252" gradientMap={grad} />
          <Outlines thickness={0.014} color={INK_OUTLINE} />
        </mesh>
        {[-0.55, 0.55].map((x, i) => (
          <mesh key={i} position={[x, 0.22, 0]} castShadow>
            <boxGeometry args={[0.12, 0.44, 0.42]} />
            <meshToonMaterial color="#8f633c" gradientMap={grad} />
          </mesh>
        ))}
      </group>

      {/* === Clickable Geodesic Glass Greenhouse Dome === */}
      <group
        position={[9.2, -0.28, -1.6]}
        onClick={(e) => {
          e.stopPropagation();
          onInspectProp?.('🌱 Geodesic Greenhouse — Heirloom tomatoes, figs & spring seedlings thriving at 24°C.');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredProp('greenhouse');
          onHoverChange?.(true, 'Inspect Greenhouse');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredProp(null);
          onHoverChange?.(false);
        }}
      >
        <mesh position={[0, 0.16, 0]} receiveShadow>
          <cylinderGeometry args={[2.15, 2.25, 0.32, 12]} />
          <meshToonMaterial color="#c9c0b0" gradientMap={grad} />
          <Outlines
            thickness={hoveredProp === 'greenhouse' ? 0.032 : 0.018}
            color={hoveredProp === 'greenhouse' ? '#ffe29a' : INK_OUTLINE}
          />
        </mesh>
        <mesh position={[0, 0.28, 0]} castShadow>
          <icosahedronGeometry args={[2.05, 1]} />
          <meshStandardMaterial
            color="#c8ebfa"
            transparent
            opacity={0.48}
            roughness={0.18}
            metalness={0.1}
          />
        </mesh>
        <mesh position={[0, 0.28, 0]}>
          <icosahedronGeometry args={[2.07, 1]} />
          <meshBasicMaterial color={hoveredProp === 'greenhouse' ? '#fff3c4' : '#e8eef2'} wireframe />
        </mesh>
        <mesh position={[-0.45, 0.65, 0.2]}>
          <dodecahedronGeometry args={[0.62, 0]} />
          <meshToonMaterial color="#5ea045" gradientMap={grad} />
        </mesh>
        <mesh position={[0.55, 0.58, -0.25]}>
          <dodecahedronGeometry args={[0.52, 0]} />
          <meshToonMaterial color="#7cb852" gradientMap={grad} />
        </mesh>
      </group>

      {/* === Clickable Stylized EV Parked & Charging from Roof Solar === */}
      <group
        position={[-8.8, -0.28, 8.2]}
        rotation={[0, 0.42, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onInspectProp?.('⚡ Home Solar EV Charger — Charging at 7.4 kW directly from the roof panels (84% SoC).');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredProp('ev');
          onHoverChange?.(true, 'Check Solar EV Charger');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredProp(null);
          onHoverChange?.(false);
        }}
      >
        <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.56, 3.15]} />
          <meshToonMaterial color="#67938c" gradientMap={grad} />
          <Outlines
            thickness={hoveredProp === 'ev' ? 0.032 : 0.018}
            color={hoveredProp === 'ev' ? '#ffe29a' : INK_OUTLINE}
          />
        </mesh>
        <mesh position={[0, 0.98, -0.15]} castShadow>
          <boxGeometry args={[1.42, 0.48, 1.72]} />
          <meshToonMaterial color="#dbe9f0" gradientMap={grad} />
          <Outlines thickness={0.016} color={INK_OUTLINE} />
        </mesh>
        {[
          [-0.82, 0.26, 0.96],
          [0.82, 0.26, 0.96],
          [-0.82, 0.26, -0.96],
          [0.82, 0.26, -0.96],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.26, 0.26, 0.18, 14]} />
            <meshToonMaterial color="#2f2e2d" gradientMap={grad} />
          </mesh>
        ))}
        <group position={[1.45, 0, 0.6]}>
          <mesh position={[0, 0.65, 0]} castShadow>
            <boxGeometry args={[0.22, 1.3, 0.22]} />
            <meshToonMaterial color="#f2ece0" gradientMap={grad} />
            <Outlines thickness={0.014} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[0, 0.95, 0.12]}>
            <boxGeometry args={[0.12, 0.16, 0.02]} />
            <meshStandardMaterial color="#57c995" emissive="#57c995" emissiveIntensity={1.6} />
          </mesh>
        </group>
      </group>

      {/* === Permaculture Raised Beds === */}
      <RaisedBed position={[-4.2, -0.28, 6.9]} size={[3.1, 0.44, 1.9]} />
      <RaisedBed position={[-4.2, -0.28, 9.6]} size={[3.1, 0.44, 1.8]} />
      <RaisedBed position={[4.4, -0.28, 8.6]} rotation={[0, -0.15, 0]} size={[2.9, 0.44, 1.8]} />

      {/* Lavender & wildflower border tufts along walkway */}
      {[
        [-1.95, -0.12, 5.2, '#9b72cf'],
        [-2.05, -0.12, 6.1, '#8c62c2'],
        [0.7, -0.12, 9.2, '#f2b84b'],
        [0.9, -0.12, 8.4, '#9b72cf'],
      ].map(([x, y, z, col], i) => (
        <mesh key={i} position={[x as number, y as number, z as number]} castShadow>
          <dodecahedronGeometry args={[0.26, 0]} />
          <meshToonMaterial color={col as string} gradientMap={grad} />
        </mesh>
      ))}

      {/* === Permaculture Herb Spiral === */}
      <group position={[1.8, -0.26, 6.8]}>
        <mesh position={[0, 0.08, 0]} receiveShadow>
          <cylinderGeometry args={[1.25, 1.32, 0.16, 20]} />
          <meshToonMaterial color="#dfd4be" gradientMap={grad} />
        </mesh>
        <mesh position={[0, 0.24, 0]} castShadow>
          <cylinderGeometry args={[0.92, 1.0, 0.2, 18]} />
          <meshToonMaterial color="#75ae4a" gradientMap={grad} />
          <Outlines thickness={0.015} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0, 0.44, 0]} castShadow>
          <cylinderGeometry args={[0.56, 0.64, 0.22, 16]} />
          <meshToonMaterial color="#8bc256" gradientMap={grad} />
        </mesh>
        <mesh position={[0, 0.64, 0]} castShadow>
          <cylinderGeometry args={[0.26, 0.32, 0.2, 14]} />
          <meshToonMaterial color="#5d9442" gradientMap={grad} />
        </mesh>
      </group>

      {/* === Sparkling Garden Pond === */}
      <group position={[7.8, -0.26, 4.4]}>
        <mesh rotation={[-Math.PI / 2, 0, 0.2]} receiveShadow>
          <circleGeometry args={[2.1, 24]} />
          <meshToonMaterial color="#67bcd2" gradientMap={grad} />
        </mesh>
        {[0, 0.7, 1.4, 2.1, 2.9, 3.8, 4.6, 5.4].map((a, i) => (
          <mesh
            key={i}
            position={[Math.cos(a) * 2.05, 0.1, Math.sin(a) * 2.05]}
            scale={[1.2, 0.55, 0.9]}
            castShadow
          >
            <dodecahedronGeometry args={[0.3, 0]} />
            <meshToonMaterial color="#c8c0b2" gradientMap={grad} />
          </mesh>
        ))}
        <mesh position={[-0.4, 0.03, 0.35]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.32, 14]} />
          <meshToonMaterial color="#5da346" gradientMap={grad} />
        </mesh>
        <mesh position={[0.55, 0.03, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.25, 14]} />
          <meshToonMaterial color="#6db54f" gradientMap={grad} />
        </mesh>
      </group>

      {/* === Rainwater Harvesting Barrel === */}
      <group position={[5.65, -0.28, -2.1]}>
        <mesh position={[0, 0.65, 0]} castShadow receiveShadow>
          <cylinderGeometry args={[0.52, 0.52, 1.3, 16]} />
          <meshToonMaterial color="#4e7da8" gradientMap={grad} />
          <Outlines thickness={0.018} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0, 1.32, 0]}>
          <cylinderGeometry args={[0.54, 0.54, 0.06, 16]} />
          <meshToonMaterial color="#3c6285" gradientMap={grad} />
        </mesh>
      </group>

      {/* === Clickable Wooden Beehive === */}
      <group
        position={[8.1, -0.28, 0.9]}
        onClick={(e) => {
          e.stopPropagation();
          onInspectProp?.('🐝 Backyard Beehive — Pollinating the apple & pear guilds all summer long.');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredProp('hive');
          onHoverChange?.(true, 'Inspect Beehive');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredProp(null);
          onHoverChange?.(false);
        }}
      >
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[0.78, 0.85, 0.72]} />
          <meshToonMaterial color="#e8ba54" gradientMap={grad} />
          <Outlines
            thickness={hoveredProp === 'hive' ? 0.03 : 0.018}
            color={hoveredProp === 'hive' ? '#ffe29a' : INK_OUTLINE}
          />
        </mesh>
        <mesh position={[0, 1.0, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.66, 0.34, 4]} />
          <meshToonMaterial color="#4c555c" gradientMap={grad} />
          <Outlines thickness={0.018} color={INK_OUTLINE} />
        </mesh>
      </group>

      {/* === Fruit Trees framing the big suburban/rural plot === */}
      <FruitTree position={[-7.6, -0.28, 4.2]} scale={1.15} fruitColor="#df4b3d" />
      <FruitTree position={[-7.8, -0.28, -1.6]} scale={1.3} fruitColor="#f0cb51" />
      <FruitTree position={[-3.2, -0.28, -7.8]} scale={1.45} fruitColor="#df4b3d" />
      <FruitTree position={[3.8, -0.28, -8.2]} scale={1.35} fruitColor="#f0cb51" />
      <FruitTree position={[8.6, -0.28, -4.8]} scale={1.2} fruitColor="#e25a48" />
      <FruitTree position={[-11.8, -0.28, -7.5]} scale={1.25} fruitColor="#df4b3d" />

      {/* === BACKYARD EASTER EGGS (orbit behind the house to discover!) === */}

      {/* 1. Lush Vertical Green Plant Wall on the exterior back of the farmhouse */}
      <group
        position={[-0.6, 1.95, -4.48]}
        onClick={(e) => {
          e.stopPropagation();
          onInspectProp?.('🌿 Easter Egg! Vertical Living Wall — 24 herbs & ferns thriving on the shaded north wall.');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredProp('greenwall');
          onHoverChange?.(true, 'Inspect Secret Living Wall');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredProp(null);
          onHoverChange?.(false);
        }}
      >
        {/* Cedar trellis backing */}
        <mesh castShadow>
          <boxGeometry args={[4.4, 2.35, 0.08]} />
          <meshToonMaterial color="#8f643e" gradientMap={grad} />
          <Outlines
            thickness={hoveredProp === 'greenwall' ? 0.028 : 0.014}
            color={hoveredProp === 'greenwall' ? '#ffe29a' : INK_OUTLINE}
          />
        </mesh>
        {/* Grid of lush leafy planter pockets */}
        {Array.from({ length: 18 }).map((_, i) => {
          const col = i % 6;
          const row = Math.floor(i / 6);
          const px = -1.75 + col * 0.7;
          const py = -0.72 + row * 0.72;
          return (
            <group key={i} position={[px, py, -0.1]}>
              <mesh castShadow>
                <dodecahedronGeometry args={[0.28 + (i % 3) * 0.04, 0]} />
                <meshToonMaterial
                  color={i % 3 === 0 ? '#5ea045' : i % 3 === 1 ? '#7cb852' : '#4a853a'}
                  gradientMap={grad}
                />
              </mesh>
              {i % 4 === 0 && (
                <mesh position={[0.08, 0.06, -0.18]}>
                  <sphereGeometry args={[0.075, 8, 8]} />
                  <meshToonMaterial color={i % 8 === 0 ? '#f4c553' : '#e87860'} gradientMap={grad} />
                </mesh>
              )}
            </group>
          );
        })}
      </group>

      {/* 2. Cozy Wooden Dog House behind the house */}
      <group
        position={[2.55, -0.28, -5.2]}
        rotation={[0, Math.PI, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onInspectProp?.('🐶 Woof! You found the secret backyard doghouse!');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredProp('doghouse');
          onHoverChange?.(true, 'Inspect Backyard Doghouse');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredProp(null);
          onHoverChange?.(false);
        }}
      >
        {/* Timber walls */}
        <mesh position={[0, 0.45, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.05, 0.9, 1.2]} />
          <meshToonMaterial color="#c4925e" gradientMap={grad} />
          <Outlines
            thickness={hoveredProp === 'doghouse' ? 0.028 : 0.016}
            color={hoveredProp === 'doghouse' ? '#ffe29a' : INK_OUTLINE}
          />
        </mesh>
        {/* Pitched terracotta roof */}
        <mesh position={[0, 1.12, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.98, 0.58, 4]} />
          <meshToonMaterial color="#c96544" gradientMap={grad} />
          <Outlines thickness={0.016} color={INK_OUTLINE} />
        </mesh>
        {/* Cozy dark doorway */}
        <mesh position={[0, 0.34, 0.61]}>
          <boxGeometry args={[0.46, 0.62, 0.04]} />
          <meshToonMaterial color="#2b211b" gradientMap={grad} />
        </mesh>
        {/* Little cream bone nameplate above door */}
        <mesh position={[0, 0.74, 0.62]}>
          <boxGeometry args={[0.36, 0.11, 0.03]} />
          <meshToonMaterial color="#f5ecda" gradientMap={grad} />
        </mesh>
        {/* Dog water bowl outside */}
        <mesh position={[0.68, 0.09, 0.42]} castShadow>
          <cylinderGeometry args={[0.16, 0.2, 0.16, 12]} />
          <meshToonMaterial color="#4e84a8" gradientMap={grad} />
        </mesh>
      </group>

      {/* 3. Hidden Permaculture Garden Gnome + Wooden Compost Bin */}
      <group
        position={[-3.4, -0.28, -5.2]}
        rotation={[0, Math.PI + 0.3, 0]}
        onClick={(e) => {
          e.stopPropagation();
          onInspectProp?.('🧙‍♂️ Easter Egg found! Backyard Permaculture Gnome (+10 Compost Wisdom).');
        }}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHoveredProp('gnome');
          onHoverChange?.(true, 'Inspect Secret Garden Gnome');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredProp(null);
          onHoverChange?.(false);
        }}
      >
        {/* Slatted wooden compost bin */}
        <mesh position={[-0.75, 0.44, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.95, 0.88, 0.9]} />
          <meshToonMaterial color="#9c6e44" gradientMap={grad} />
          <Outlines thickness={0.015} color={INK_OUTLINE} />
        </mesh>
        {/* Cute little garden gnome */}
        <group position={[0.15, 0, 0.18]}>
          {/* Sage tunic body */}
          <mesh position={[0, 0.24, 0]} castShadow>
            <cylinderGeometry args={[0.14, 0.19, 0.44, 10]} />
            <meshToonMaterial color="#4f7c52" gradientMap={grad} />
            <Outlines
              thickness={hoveredProp === 'gnome' ? 0.025 : 0.012}
              color={hoveredProp === 'gnome' ? '#ffe29a' : INK_OUTLINE}
            />
          </mesh>
          {/* Face & fluffy white beard */}
          <mesh position={[0, 0.5, 0]}>
            <sphereGeometry args={[0.11, 10, 10]} />
            <meshToonMaterial color="#f2cca8" gradientMap={grad} />
          </mesh>
          <mesh position={[0, 0.42, 0.08]}>
            <coneGeometry args={[0.1, 0.22, 8]} />
            <meshToonMaterial color="#f7f4ec" gradientMap={grad} />
          </mesh>
          {/* Pointy red gnome hat */}
          <mesh position={[0, 0.72, -0.02]} rotation={[-0.15, 0, 0]} castShadow>
            <coneGeometry args={[0.14, 0.36, 10]} />
            <meshToonMaterial color="#cf483b" gradientMap={grad} />
            <Outlines thickness={0.012} color={INK_OUTLINE} />
          </mesh>
        </group>
      </group>

      {/* === Warm Timber Garden Fence === */}
      <group position={[0, -0.28, -6.2]}>
        {Array.from({ length: 19 }).map((_, i) => {
          const x = -12.6 + i * 1.4;
          return (
            <mesh key={i} position={[x, 0.72, 0]} castShadow>
              <boxGeometry args={[0.2, 1.44, 0.12]} />
              <meshToonMaterial color="#b78552" gradientMap={grad} />
            </mesh>
          );
        })}
        <mesh position={[0, 1.05, 0]} castShadow>
          <boxGeometry args={[25.6, 0.14, 0.08]} />
          <meshToonMaterial color="#a87645" gradientMap={grad} />
        </mesh>
        <mesh position={[0, 0.48, 0]} castShadow>
          <boxGeometry args={[25.6, 0.14, 0.08]} />
          <meshToonMaterial color="#a87645" gradientMap={grad} />
        </mesh>
      </group>

      {/* === Animated Solarpunk Living Roof + Solar Panels + Front/Right Exterior Walls === */}
      <group
        ref={shellRef}
        onClick={(e) => {
          if (!isExterior) return;
          e.stopPropagation();
          onEnterHouse();
        }}
        onPointerOver={(e) => {
          if (!isExterior) return;
          e.stopPropagation();
          setHoveredProp('house');
          onHoverChange?.(true, 'Enter Living Room');
        }}
        onPointerOut={(e) => {
          e.stopPropagation();
          setHoveredProp(null);
          onHoverChange?.(false);
        }}
      >
        {/* Front exterior wall with stone foundation trim, timber door & cozy windows */}
        <group position={[0, 2.15, 4.26]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[10.35, 4.45, 0.24]} />
            <meshToonMaterial color="#f6eedc" gradientMap={grad} />
            <Outlines
              thickness={hoveredProp === 'house' ? 0.032 : 0.02}
              color={hoveredProp === 'house' ? '#ffe29a' : INK_OUTLINE}
            />
          </mesh>
          {/* Stone foundation base */}
          <mesh position={[0, -1.85, 0.04]}>
            <boxGeometry args={[10.42, 0.76, 0.28]} />
            <meshToonMaterial color="#afa89c" gradientMap={grad} />
          </mesh>
          {/* Wooden front door */}
          <mesh position={[-0.6, -0.95, 0.14]} castShadow>
            <boxGeometry args={[1.38, 2.45, 0.1]} />
            <meshToonMaterial color="#b47a44" gradientMap={grad} />
            <Outlines thickness={0.018} color={INK_OUTLINE} />
          </mesh>
          {/* Left & right windows */}
          <mesh position={[-3.2, -0.25, 0.14]}>
            <boxGeometry args={[2.1, 1.4, 0.08]} />
            <meshToonMaterial color={evening ? '#ffda88' : '#9ecae0'} gradientMap={grad} />
            <Outlines thickness={0.018} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[2.6, -0.25, 0.14]}>
            <boxGeometry args={[2.3, 1.4, 0.08]} />
            <meshToonMaterial color={evening ? '#ffda88' : '#9ecae0'} gradientMap={grad} />
            <Outlines thickness={0.018} color={INK_OUTLINE} />
          </mesh>
        </group>

        {/* Right exterior wall */}
        <group position={[5.14, 2.15, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.24, 4.45, 8.65]} />
            <meshToonMaterial color="#efe5d0" gradientMap={grad} />
            <Outlines thickness={0.02} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[0.04, -1.85, 0]}>
            <boxGeometry args={[0.28, 0.76, 8.72]} />
            <meshToonMaterial color="#a69f93" gradientMap={grad} />
          </mesh>
          <mesh position={[0.14, -0.25, 0.8]}>
            <boxGeometry args={[0.08, 1.45, 2.6]} />
            <meshToonMaterial color={evening ? '#ffda88' : '#9ecae0'} gradientMap={grad} />
            <Outlines thickness={0.018} color={INK_OUTLINE} />
          </mesh>
        </group>

        {/* Gable triangles */}
        {[-5.12, 5.12].map((x, idx) => (
          <mesh
            key={idx}
            position={[x, 5.4, 0]}
            rotation={[0, idx === 0 ? -Math.PI / 2 : Math.PI / 2, 0]}
            castShadow
          >
            <coneGeometry args={[6.1, 2.2, 4]} />
            <meshToonMaterial color="#f2e9d6" gradientMap={grad} />
          </mesh>
        ))}

        {/* Pitched Living Green Roof + Terracotta Trim + Solar Array */}
        <group position={[0, 5.55, 2.35]} rotation={[0.48, 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[11.2, 0.34, 5.4]} />
            <meshToonMaterial color="#7bb54b" gradientMap={grad} />
            <Outlines thickness={0.022} color={INK_OUTLINE} />
          </mesh>
          {[
            [-4.1, 0.24, 1.4],
            [3.9, 0.24, 1.1],
            [4.2, 0.22, -0.8],
            [-3.8, 0.22, -1.2],
            [3.2, 0.24, 1.8],
          ].map((p, i) => (
            <mesh key={i} position={p as [number, number, number]}>
              <dodecahedronGeometry args={[0.46, 0]} />
              <meshToonMaterial color={i % 2 === 0 ? '#8dc456' : '#659e45'} gradientMap={grad} />
            </mesh>
          ))}
          <mesh position={[-0.7, 0.28, 0.1]} castShadow>
            <boxGeometry args={[5.9, 0.14, 3.7]} />
            <meshStandardMaterial map={solarTex} roughness={0.32} metalness={0.25} />
            <Outlines thickness={0.02} color={INK_OUTLINE} />
          </mesh>
        </group>

        <group position={[0, 5.55, -2.35]} rotation={[-0.48, 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[11.2, 0.34, 5.4]} />
            <meshToonMaterial color="#6ca843" gradientMap={grad} />
            <Outlines thickness={0.022} color={INK_OUTLINE} />
          </mesh>
        </group>

        <mesh position={[-2.2, 7.1, -0.6]} castShadow>
          <boxGeometry args={[0.85, 1.5, 0.85]} />
          <meshToonMaterial color="#dfd6c5" gradientMap={grad} />
          <Outlines thickness={0.02} color={INK_OUTLINE} />
        </mesh>
      </group>
    </group>
  );
}
