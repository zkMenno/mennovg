import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { getToonGradient, INK_OUTLINE } from './toon';

interface SolarpunkPropertyProps {
  isExterior: boolean;
  evening: boolean;
  onEnterHouse: () => void;
}

function createSolarPanelTexture(): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = '#365a8a';
  ctx.fillRect(0, 0, 512, 384);

  // Subtle sunlit sheen gradient
  const grad = ctx.createLinearGradient(0, 0, 512, 384);
  grad.addColorStop(0, 'rgba(135, 190, 245, 0.32)');
  grad.addColorStop(0.5, 'rgba(60, 100, 158, 0.08)');
  grad.addColorStop(1, 'rgba(28, 52, 92, 0.25)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 512, 384);

  // Crisp photovoltaic cell grid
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

  // Outer aluminum frame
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

  // Sunlit Ghibli meadow grass
  ctx.fillStyle = '#8fba54';
  ctx.fillRect(0, 0, 1024, 1024);

  // Soft painterly patches of warm sunlit yellow-green & cool shade green
  for (let i = 0; i < 90; i++) {
    const x = (i * 173 + 91) % 1024;
    const y = (i * 251 + 43) % 1024;
    const r = 45 + (i % 60);
    ctx.fillStyle = i % 2 === 0 ? 'rgba(176, 212, 104, 0.28)' : 'rgba(104, 152, 68, 0.22)';
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }

  // Scattered tiny wildflowers
  for (let i = 0; i < 160; i++) {
    const x = (i * 317 + 19) % 1024;
    const y = (i * 421 + 87) % 1024;
    ctx.fillStyle = i % 3 === 0 ? '#fff9e6' : i % 3 === 1 ? '#f6d860' : '#f29572';
    ctx.beginPath();
    ctx.arc(x, y, 2.6, 0, Math.PI * 2);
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
      {/* Trunk */}
      <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.14, 0.24, 1.7, 10]} />
        <meshToonMaterial color="#7d5336" gradientMap={grad} />
        <Outlines thickness={0.02} color={INK_OUTLINE} />
      </mesh>
      {/* Layered Ghibli leafy crown */}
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
      {/* Apples / Pears */}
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
      {/* Timber frame */}
      <mesh position={[0, size[1] / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={size} />
        <meshToonMaterial color="#b27e4c" gradientMap={grad} />
        <Outlines thickness={0.018} color={INK_OUTLINE} />
      </mesh>
      {/* Rich soil */}
      <mesh position={[0, size[1] - 0.02, 0]} receiveShadow>
        <boxGeometry args={[size[0] - 0.18, 0.08, size[2] - 0.18]} />
        <meshToonMaterial color="#6e4b34" gradientMap={grad} />
      </mesh>
      {/* Lush veggies & flower pops */}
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
      {/* Warm marigold & tomato accents */}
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
 * Lush Ghibli / Solarpunk exterior property surrounding the farmhouse living room.
 * The living green roof + solar panels + front/right facade smoothly lift away when zooming inside.
 */
export function SolarpunkProperty({
  isExterior,
  evening,
  onEnterHouse,
}: SolarpunkPropertyProps) {
  const grad = useMemo(() => getToonGradient(), []);
  const solarTex = useMemo(() => createSolarPanelTexture(), []);
  const meadowTex = useMemo(() => createMeadowTexture(), []);

  const shellRef = useRef<THREE.Group>(null);
  const progressRef = useRef(isExterior ? 1 : 0);

  useFrame((_, delta) => {
    const target = isExterior ? 1 : 0;
    progressRef.current = THREE.MathUtils.lerp(
      progressRef.current,
      target,
      1 - Math.exp(-delta * 4.2),
    );
    const p = progressRef.current;

    if (shellRef.current) {
      // Smoothly lift and tuck the roof + exterior shell out of the way when inside
      shellRef.current.position.y = (1 - p) * 6.5;
      shellRef.current.scale.setScalar(0.001 + p * 0.999);
      shellRef.current.visible = p > 0.03;
    }
  });

  return (
    <group>
      {/* === Surrounding Sunlit Solarpunk Meadow === */}
      <mesh position={[0, -0.3, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <circleGeometry args={[36, 48]} />
        <meshToonMaterial map={meadowTex} color={evening ? '#465d41' : '#ffffff'} gradientMap={grad} />
      </mesh>

      {/* Distant rolling pastoral hills & misty teal cliffs */}
      {[
        { pos: [-16, 1.4, -20], scale: [18, 4.5, 10], color: evening ? '#2d3f35' : '#96bf63' },
        { pos: [14, 2.2, -22], scale: [22, 6.2, 12], color: evening ? '#283830' : '#85b357' },
        { pos: [-22, 1.8, -4], scale: [12, 4.2, 18], color: evening ? '#2f4036' : '#a1c86b' },
        { pos: [-6, 4.5, -31], scale: [16, 12, 9], color: evening ? '#223344' : '#82b6c2' },
        { pos: [20, 5.2, -32], scale: [18, 14, 10], color: evening ? '#1f2f3f' : '#76acb9' },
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

      {/* === Geodesic Glass Greenhouse Dome (Solarpunk cottage inspo) === */}
      <group position={[9.2, -0.28, -1.6]}>
        <mesh position={[0, 0.16, 0]} receiveShadow>
          <cylinderGeometry args={[2.15, 2.25, 0.32, 12]} />
          <meshToonMaterial color="#c9c0b0" gradientMap={grad} />
          <Outlines thickness={0.018} color={INK_OUTLINE} />
        </mesh>
        {/* Translucent geodesic glass panels */}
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
        {/* Crisp geodesic wireframe struts */}
        <mesh position={[0, 0.28, 0]}>
          <icosahedronGeometry args={[2.07, 1]} />
          <meshBasicMaterial color="#e8eef2" wireframe />
        </mesh>
        {/* Lush greenery growing inside the greenhouse */}
        <mesh position={[-0.45, 0.65, 0.2]}>
          <dodecahedronGeometry args={[0.62, 0]} />
          <meshToonMaterial color="#5ea045" gradientMap={grad} />
        </mesh>
        <mesh position={[0.55, 0.58, -0.25]}>
          <dodecahedronGeometry args={[0.52, 0]} />
          <meshToonMaterial color="#7cb852" gradientMap={grad} />
        </mesh>
      </group>

      {/* === Cute Stylized EV Parked & Charging from the Solar Roof === */}
      <group position={[-8.8, -0.28, 8.2]} rotation={[0, 0.42, 0]}>
        {/* Lower body */}
        <mesh position={[0, 0.52, 0]} castShadow receiveShadow>
          <boxGeometry args={[1.65, 0.56, 3.15]} />
          <meshToonMaterial color="#67938c" gradientMap={grad} />
          <Outlines thickness={0.018} color={INK_OUTLINE} />
        </mesh>
        {/* Cabin */}
        <mesh position={[0, 0.98, -0.15]} castShadow>
          <boxGeometry args={[1.42, 0.48, 1.72]} />
          <meshToonMaterial color="#dbe9f0" gradientMap={grad} />
          <Outlines thickness={0.016} color={INK_OUTLINE} />
        </mesh>
        {/* Wheels */}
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
        {/* Home solar EV charger post */}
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

      {/* Warm stone walkway leading from front garden to the farmhouse */}
      <mesh position={[-0.6, -0.27, 7.8]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
        <planeGeometry args={[2.1, 7.6]} />
        <meshToonMaterial color="#e0c7a0" gradientMap={grad} />
      </mesh>
      <mesh position={[4.2, -0.27, 7.0]} rotation={[-Math.PI / 2, 0, 0.35]} receiveShadow>
        <planeGeometry args={[1.5, 5.2]} />
        <meshToonMaterial color="#dfc49c" gradientMap={grad} />
      </mesh>

      {/* === Permaculture Raised Beds === */}
      <RaisedBed position={[-4.2, -0.28, 6.9]} size={[3.1, 0.44, 1.9]} />
      <RaisedBed position={[-4.2, -0.28, 9.6]} size={[3.1, 0.44, 1.8]} />
      <RaisedBed position={[4.4, -0.28, 8.6]} rotation={[0, -0.15, 0]} size={[2.9, 0.44, 1.8]} />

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
        {/* Pond border stones */}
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
        {/* Lily pads */}
        <mesh position={[-0.4, 0.03, 0.35]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.32, 14]} />
          <meshToonMaterial color="#5da346" gradientMap={grad} />
        </mesh>
        <mesh position={[0.55, 0.03, -0.4]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.25, 14]} />
          <meshToonMaterial color="#6db54f" gradientMap={grad} />
        </mesh>
      </group>

      {/* === Rainwater Harvesting Barrel & Wooden Beehive === */}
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

      {/* Cozy Wooden Beehive */}
      <group position={[8.1, -0.28, -0.2]}>
        <mesh position={[0, 0.45, 0]} castShadow>
          <boxGeometry args={[0.78, 0.85, 0.72]} />
          <meshToonMaterial color="#e8ba54" gradientMap={grad} />
          <Outlines thickness={0.018} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0, 1.0, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
          <coneGeometry args={[0.66, 0.34, 4]} />
          <meshToonMaterial color="#4c555c" gradientMap={grad} />
          <Outlines thickness={0.018} color={INK_OUTLINE} />
        </mesh>
      </group>

      {/* === Fruit Trees framing the Solarpunk property === */}
      <FruitTree position={[-7.6, -0.28, 4.2]} scale={1.15} fruitColor="#df4b3d" />
      <FruitTree position={[-7.8, -0.28, -1.6]} scale={1.3} fruitColor="#f0cb51" />
      <FruitTree position={[-3.2, -0.28, -7.8]} scale={1.45} fruitColor="#df4b3d" />
      <FruitTree position={[3.8, -0.28, -8.2]} scale={1.35} fruitColor="#f0cb51" />
      <FruitTree position={[8.6, -0.28, -4.6]} scale={1.2} fruitColor="#e25a48" />

      {/* === Warm Timber Garden Fence along the back === */}
      <group position={[0, -0.28, -6.2]}>
        {Array.from({ length: 17 }).map((_, i) => {
          const x = -11.2 + i * 1.4;
          return (
            <mesh key={i} position={[x, 0.72, 0]} castShadow>
              <boxGeometry args={[0.2, 1.44, 0.12]} />
              <meshToonMaterial color="#b78552" gradientMap={grad} />
            </mesh>
          );
        })}
        <mesh position={[0, 1.05, 0]} castShadow>
          <boxGeometry args={[22.8, 0.14, 0.08]} />
          <meshToonMaterial color="#a87645" gradientMap={grad} />
        </mesh>
        <mesh position={[0, 0.48, 0]} castShadow>
          <boxGeometry args={[22.8, 0.14, 0.08]} />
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
        onPointerOver={() => {
          if (isExterior) document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          document.body.style.cursor = 'auto';
        }}
      >
        {/* Front exterior wall (z = +4.25) with timber door & cozy windows */}
        <group position={[0, 2.15, 4.26]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[10.35, 4.45, 0.24]} />
            <meshToonMaterial color="#f6eedc" gradientMap={grad} />
            <Outlines thickness={0.02} color={INK_OUTLINE} />
          </mesh>
          {/* Wooden front door */}
          <mesh position={[-0.6, -0.95, 0.14]} castShadow>
            <boxGeometry args={[1.38, 2.45, 0.1]} />
            <meshToonMaterial color="#b47a44" gradientMap={grad} />
            <Outlines thickness={0.018} color={INK_OUTLINE} />
          </mesh>
          {/* Left front window */}
          <mesh position={[-3.2, -0.25, 0.14]}>
            <boxGeometry args={[2.1, 1.4, 0.08]} />
            <meshToonMaterial color="#9ecae0" gradientMap={grad} />
            <Outlines thickness={0.018} color={INK_OUTLINE} />
          </mesh>
          {/* Right front window */}
          <mesh position={[2.6, -0.25, 0.14]}>
            <boxGeometry args={[2.3, 1.4, 0.08]} />
            <meshToonMaterial color="#9ecae0" gradientMap={grad} />
            <Outlines thickness={0.018} color={INK_OUTLINE} />
          </mesh>
        </group>

        {/* Right exterior wall (x = +5.15) */}
        <group position={[5.14, 2.15, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[0.24, 4.45, 8.65]} />
            <meshToonMaterial color="#efe5d0" gradientMap={grad} />
            <Outlines thickness={0.02} color={INK_OUTLINE} />
          </mesh>
          {/* Side window */}
          <mesh position={[0.14, -0.25, 0.8]}>
            <boxGeometry args={[0.08, 1.45, 2.6]} />
            <meshToonMaterial color="#9ecae0" gradientMap={grad} />
            <Outlines thickness={0.018} color={INK_OUTLINE} />
          </mesh>
        </group>

        {/* Gable triangles on left & right walls */}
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

        {/* === Pitched Living Green Roof === */}
        {/* Front roof slope (facing +Z, carries the solar panel array!) */}
        <group position={[0, 5.55, 2.35]} rotation={[0.48, 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[11.2, 0.34, 5.4]} />
            <meshToonMaterial color="#7bb54b" gradientMap={grad} />
            <Outlines thickness={0.022} color={INK_OUTLINE} />
          </mesh>
          {/* Lush moss / grass tufts on living roof */}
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
          {/* Solar Panel Array mounted on the living roof */}
          <mesh position={[-0.7, 0.28, 0.1]} castShadow>
            <boxGeometry args={[5.9, 0.14, 3.7]} />
            <meshStandardMaterial map={solarTex} roughness={0.32} metalness={0.25} />
            <Outlines thickness={0.02} color={INK_OUTLINE} />
          </mesh>
        </group>

        {/* Back roof slope (facing -Z, lush living roof) */}
        <group position={[0, 5.55, -2.35]} rotation={[-0.48, 0, 0]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[11.2, 0.34, 5.4]} />
            <meshToonMaterial color="#6ca843" gradientMap={grad} />
            <Outlines thickness={0.022} color={INK_OUTLINE} />
          </mesh>
        </group>

        {/* Cozy stone chimney */}
        <mesh position={[-2.2, 7.1, -0.6]} castShadow>
          <boxGeometry args={[0.85, 1.5, 0.85]} />
          <meshToonMaterial color="#dfd6c5" gradientMap={grad} />
          <Outlines thickness={0.02} color={INK_OUTLINE} />
        </mesh>
      </group>
    </group>
  );
}
