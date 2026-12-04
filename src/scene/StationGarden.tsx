import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Outlines } from "@react-three/drei";
import * as THREE from "three";
import { StationId } from "../data/stations";
import { createOakBeamTexture, createPermacultureTexture } from "./textures";
import { Plant } from "./props/Plant";
import { StationWrapper } from "./StationWrapper";
import { StaticInstanced, type StaticInstanceTransform } from "./StaticInstanced";
import { duskFade, timeState } from "./timeOfDay";
import { getToonGradient, INK_OUTLINE } from "./toon";

const CABINET_PANELS: StaticInstanceTransform[] = [-0.9, 0, 0.9].map((x) => ({
  position: [x, 0.5, 0.75],
}));
const CABINET_HANDLES: StaticInstanceTransform[] = [-0.9, 0, 0.9].map((x) => ({
  position: [x, 0.72, 0.78],
}));
const STOOL_LEGS: StaticInstanceTransform[] = [-0.72, 0.72].flatMap((sx) =>
  [
    [-0.14, 0.34, -0.14],
    [0.14, 0.34, -0.14],
    [-0.14, 0.34, 0.14],
    [0.14, 0.34, 0.14],
  ].map(([lx, ly, lz]) => ({
    position: [sx + lx, ly, 1.06 + lz] as [number, number, number],
  })),
);

interface StationGardenProps {
  active: boolean;
  showPin: boolean;
  duskActive: boolean;
  onSelect: (id: StationId) => void;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
}

/** Farmhouse butcher-block kitchen island with a large unrolled permaculture design sheet */
export function StationGarden({
  active,
  showPin,
  duskActive,
  onSelect,
  onHoverChange,
}: StationGardenProps) {
  const grad = useMemo(() => getToonGradient(), []);
  const oakTex = useMemo(() => createOakBeamTexture(), []);
  const permacultureTex = useMemo(() => createPermacultureTexture(), []);
  const lightRef0 = useRef<THREE.PointLight>(null);
  const lightRef1 = useRef<THREE.PointLight>(null);
  const bulbMat0 = useRef<THREE.MeshStandardMaterial>(null);
  const bulbMat1 = useRef<THREE.MeshStandardMaterial>(null);
  const lastHourRef = useRef(Number.NaN);

  useFrame(() => {
    const h = timeState.hours;
    if (Math.abs(h - lastHourRef.current) < 1e-4) return;
    lastHourRef.current = h;
    const fade = duskFade(h, 0.38, 0.66);
    // Each pendant lights its own pool on the island at dusk.
    if (lightRef0.current) lightRef0.current.intensity = fade * 2.8;
    if (lightRef1.current) lightRef1.current.intensity = fade * 2.8;
    const emissive = 0.5 + fade * 1.9;
    if (bulbMat0.current) bulbMat0.current.emissiveIntensity = emissive;
    if (bulbMat1.current) bulbMat1.current.emissiveIntensity = emissive;
  });

  return (
    <>
      <StationWrapper
        id="garden"
        active={active}
        showPin={showPin}
        onSelect={onSelect}
        onHoverChange={onHoverChange}
      >
        <group position={[-2.05, 0, -1.75]}>
          {/* Cream painted shiplap island base */}
          <mesh position={[0, 0.48, 0]} castShadow receiveShadow>
            <boxGeometry args={[2.85, 0.96, 1.48]} />
            <meshToonMaterial color="#f4ede0" gradientMap={grad} />
            <Outlines thickness={0.016} color={INK_OUTLINE} />
          </mesh>

          {/* Recessed farmhouse cabinet panels on front */}
          <StaticInstanced instances={CABINET_PANELS}>
            <boxGeometry args={[0.74, 0.68, 0.03]} />
            <meshToonMaterial color="#e8decb" gradientMap={grad} />
          </StaticInstanced>
          <StaticInstanced instances={CABINET_HANDLES}>
            <boxGeometry args={[0.16, 0.025, 0.03]} />
            <meshToonMaterial color="#2b2826" gradientMap={grad} />
          </StaticInstanced>

          {/* Thick butcher-block oak countertop with hand-planed wood grain */}
          <mesh position={[0, 1.0, 0.04]} castShadow receiveShadow>
            <boxGeometry args={[3.1, 0.1, 1.72]} />
            <meshStandardMaterial
              map={oakTex}
              color="#d6aa76"
              roughness={0.74}
            />
            <Outlines thickness={0.016} color={INK_OUTLINE} />
          </mesh>

          {/* Big unrolled permaculture design sheet (GardenLayer) */}
          <mesh
            position={[-0.12, 1.058, 0.02]}
            rotation={[-Math.PI / 2, 0, 0.03]}
            receiveShadow
          >
            <planeGeometry args={[2.05, 1.32]} />
            <meshToonMaterial map={permacultureTex} gradientMap={grad} />
          </mesh>

          {/* Rolled blueprint edge / paper curl */}
          <mesh
            position={[-1.14, 1.08, 0.05]}
            rotation={[Math.PI / 2, 0, 0.03]}
          >
            <cylinderGeometry args={[0.04, 0.04, 1.32, 10]} />
            <meshToonMaterial color="#f4ebda" gradientMap={grad} />
          </mesh>

          {/* Terracotta cup with colored drafting pencils */}
          <group position={[1.15, 1.05, -0.38]}>
            <mesh position={[0, 0.08, 0]}>
              <cylinderGeometry args={[0.065, 0.055, 0.16, 10]} />
              <meshToonMaterial color="#cf6d49" gradientMap={grad} />
            </mesh>
            {[
              {
                pos: [-0.02, 0.16, 0.01],
                rot: [0.15, 0, 0.18],
                color: "#5f9a4b",
              },
              {
                pos: [0.02, 0.17, -0.01],
                rot: [-0.12, 0, -0.2],
                color: "#cf6d49",
              },
              {
                pos: [0.0, 0.165, 0.02],
                rot: [0.2, 0, -0.06],
                color: "#4c92ad",
              },
            ].map((p, i) => (
              <mesh
                key={i}
                position={p.pos as [number, number, number]}
                rotation={p.rot as [number, number, number]}
              >
                <cylinderGeometry args={[0.008, 0.008, 0.22, 6]} />
                <meshToonMaterial color={p.color} gradientMap={grad} />
              </mesh>
            ))}
          </group>

          {/* Small potted herb on the corner of the island */}
          <Plant
            position={[1.2, 1.05, 0.36]}
            variant="table"
            scale={0.92}
            potColor="#cf7854"
          />

          {/* Two modern farmhouse bar stools with rattan seats */}
          {[-0.72, 0.72].map((x, i) => (
            <mesh key={i} position={[x, 0.68, 1.06]} castShadow receiveShadow>
              <cylinderGeometry args={[0.24, 0.22, 0.06, 14]} />
              <meshToonMaterial color="#d4ae76" gradientMap={grad} />
            </mesh>
          ))}
          <StaticInstanced instances={STOOL_LEGS}>
            <cylinderGeometry args={[0.018, 0.015, 0.68, 6]} />
            <meshToonMaterial color="#2e2b29" gradientMap={grad} />
          </StaticInstanced>
        </group>
      </StationWrapper>

      {/* Pendant lights sit outside the station wrapper (T-034 #81): no outline, pin or click on them.
        They still occlude, so pointing at a lamp never falls through to the island behind it. */}
      <group position={[-2.05, 0, -1.75]}>
        {/* Two matte-black modern dome pendant lights */}
        {[-0.75, 0.75].map((x, idx) => (
          <group key={idx} position={[x, 2.95, 0]}>
            <mesh position={[0, 0.65, 0]}>
              <cylinderGeometry args={[0.012, 0.012, 1.3, 6]} />
              <meshToonMaterial color="#2a2725" gradientMap={grad} />
            </mesh>
            <mesh>
              <coneGeometry args={[0.26, 0.22, 14, 1, true]} />
              <meshToonMaterial color="#2e2b29" gradientMap={grad} side={2} />
            </mesh>
            <mesh position={[0, -0.04, 0]}>
              <sphereGeometry args={[0.065, 10, 10]} />
              <meshStandardMaterial
                ref={idx === 0 ? bulbMat0 : bulbMat1}
                color="#fff3d1"
                emissive="#ffca72"
                emissiveIntensity={0.5}
              />
            </mesh>
          </group>
        ))}

        {duskActive &&
          [-0.75, 0.75].map((x, idx) => (
            <pointLight
              key={idx}
              ref={idx === 0 ? lightRef0 : lightRef1}
              position={[x, 2.8, 0]}
              color="#ffcb7d"
              intensity={0}
              distance={5}
              decay={2}
            />
          ))}
      </group>
    </>
  );
}
