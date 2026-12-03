import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { createPaperWoodTexture, PAPER_PALETTE, prefersReducedMotion } from '../paperCraft';
import { INK_OUTLINE } from '../toon';
import { soundEffects } from '../soundEffects';
import { sceneBus } from '../sceneBus';
import { HoverGlow } from './HoverGlow';
import type { SceneIconName } from '../../components/SceneIcon';

interface Printer3DProps {
  position: [number, number, number];
  rotation?: [number, number, number];
  interactive?: boolean;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string, icon?: SceneIconName) => void;
}

/**
 * Paper-craft enclosed CoreXY 3D printer on a walnut maker stand with spare filament spools,
 * translucent build chamber, glowing hotend LED, and gentle printing gantry motion
 * (paused automatically when prefers-reduced-motion is enabled).
 */
export function Printer3D({
  position,
  rotation = [0, -0.55, 0],
  interactive = true,
  onHoverChange,
  onInspectProp,
}: Printer3DProps) {
  const walnutTex = useMemo(() => createPaperWoodTexture('walnut'), []);
  const honeyTex = useMemo(() => createPaperWoodTexture('honey'), []);
  const reducedMotion = useMemo(() => prefersReducedMotion(), []);

  const [hovered, setHovered] = useState(false);
  const railRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const spoolRef = useRef<THREE.Group>(null);

  useFrame(({ clock }) => {
    if (reducedMotion) return;
    const t = clock.getElapsedTime();
    // Smooth CoreXY toolhead path tracing a small square/circle over the build plate
    if (railRef.current) {
      railRef.current.position.z = Math.sin(t * 1.4) * 0.11;
    }
    if (headRef.current) {
      headRef.current.position.x = Math.cos(t * 2.3) * 0.13;
    }
    if (spoolRef.current) {
      spoolRef.current.rotation.x = t * 0.45;
    }
  });

  const outline = {
    thickness: hovered ? 0.028 : 0.014,
    color: hovered ? '#F0C869' : INK_OUTLINE,
  };

  return (
    <group
      position={position}
      rotation={rotation}
      onClick={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        soundEffects.play('printer3d');
        sceneBus.visitPrinterNonce += 1;
        onInspectProp?.('The 3D printer goes brrr', 'printer-3d');
      }}
      onPointerOver={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        setHovered(true);
        onHoverChange?.(true, 'Inspect the 3D printer');
      }}
      onPointerOut={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        setHovered(false);
        onHoverChange?.(false);
      }}
    >
      <HoverGlow active={hovered && interactive} radius={0.85} y={0.04} lightY={1.15} lightDistance={3.2} />

      {/* === Walnut Maker Stand === */}
      {/* Tabletop */}
      <mesh position={[0, 0.72, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.92, 0.06, 0.76]} />
        <meshStandardMaterial map={honeyTex} roughness={0.9} />
        <Outlines {...outline} />
      </mesh>
      {/* Lower filament shelf */}
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.84, 0.04, 0.68]} />
        <meshStandardMaterial map={walnutTex} roughness={0.92} />
      </mesh>
      {/* 4 tapered stand legs */}
      {[
        [-0.39, -0.31],
        [0.39, -0.31],
        [-0.39, 0.31],
        [0.39, 0.31],
      ].map(([lx, lz], i) => (
        <mesh key={i} position={[lx, 0.36, lz]} castShadow>
          <boxGeometry args={[0.06, 0.72, 0.06]} />
          <meshStandardMaterial color={PAPER_PALETTE.ink} roughness={0.85} />
        </mesh>
      ))}

      {/* Spare filament spools on lower shelf (terracotta, sage, lake) */}
      {(
        [
          [-0.24, PAPER_PALETTE.terracotta],
          [0.0, PAPER_PALETTE.sage],
          [0.24, PAPER_PALETTE.lake],
        ] as const
      ).map(([sx, col], i) => (
        <group key={i} position={[sx, 0.37, 0.04]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.11, 0.11, 0.09, 14]} />
            <meshStandardMaterial color={col} roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.05, 0]}>
            <cylinderGeometry args={[0.125, 0.125, 0.015, 14]} />
            <meshStandardMaterial color={PAPER_PALETTE.linen} roughness={0.92} />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <cylinderGeometry args={[0.125, 0.125, 0.015, 14]} />
            <meshStandardMaterial color={PAPER_PALETTE.linen} roughness={0.92} />
          </mesh>
        </group>
      ))}

      {/* === Enclosed CoreXY 3D Printer === */}
      <group position={[0, 0.75, 0]}>
        {/* Base chassis */}
        <mesh position={[0, 0.07, 0]} castShadow receiveShadow>
          <boxGeometry args={[0.64, 0.14, 0.58]} />
          <meshStandardMaterial color="#302B27" roughness={0.88} />
          <Outlines {...outline} />
        </mesh>
        {/* Top frame hood with cream linen accent bar */}
        <mesh position={[0, 0.66, 0]} castShadow>
          <boxGeometry args={[0.64, 0.08, 0.58]} />
          <meshStandardMaterial color="#302B27" roughness={0.88} />
          <Outlines {...outline} />
        </mesh>
        <mesh position={[0, 0.66, 0.295]}>
          <boxGeometry args={[0.6, 0.04, 0.015]} />
          <meshStandardMaterial color={PAPER_PALETTE.linen} roughness={0.9} />
        </mesh>
        {/* Tiny status OLED screen on top-front bezel */}
        <mesh position={[0.18, 0.66, 0.305]}>
          <planeGeometry args={[0.14, 0.045]} />
          <meshStandardMaterial
            color={PAPER_PALETTE.lakeLight}
            emissive={PAPER_PALETTE.lakeLight}
            emissiveIntensity={0.9}
          />
        </mesh>

        {/* Back & side enclosure panels */}
        <mesh position={[0, 0.37, -0.27]} castShadow>
          <boxGeometry args={[0.62, 0.52, 0.04]} />
          <meshStandardMaterial color="#3C3631" roughness={0.9} />
        </mesh>
        {[-0.3, 0.3].map((px, i) => (
          <mesh key={i} position={[px, 0.37, 0]} castShadow>
            <boxGeometry args={[0.04, 0.52, 0.54]} />
            <meshStandardMaterial color="#3C3631" roughness={0.9} />
          </mesh>
        ))}

        {/* Translucent front chamber door */}
        <mesh position={[0, 0.37, 0.28]}>
          <planeGeometry args={[0.56, 0.48]} />
          <meshStandardMaterial
            color={PAPER_PALETTE.linenBright}
            transparent
            opacity={0.22}
            roughness={0.35}
            depthWrite={false}
          />
        </mesh>

        {/* Heated build plate + in-progress terracotta prototype */}
        <mesh position={[0, 0.17, 0]}>
          <boxGeometry args={[0.42, 0.03, 0.38]} />
          <meshStandardMaterial color="#4C4742" roughness={0.8} />
        </mesh>
        <mesh position={[0, 0.23, 0]} rotation={[0.2, 0.5, 0]}>
          <icosahedronGeometry args={[0.065, 0]} />
          <meshStandardMaterial color={PAPER_PALETTE.terracotta} roughness={0.85} />
        </mesh>

        {/* Animated CoreXY gantry rail & printhead */}
        <group ref={railRef} position={[0, 0.44, 0]}>
          <mesh>
            <boxGeometry args={[0.52, 0.025, 0.025]} />
            <meshStandardMaterial color={PAPER_PALETTE.linen} roughness={0.7} />
          </mesh>
          <group ref={headRef} position={[0, -0.05, 0]}>
            <mesh>
              <boxGeometry args={[0.09, 0.11, 0.09]} />
              <meshStandardMaterial color={PAPER_PALETTE.ink} roughness={0.8} />
            </mesh>
            {/* Glowing warm nozzle / chamber LED */}
            <mesh position={[0, -0.07, 0]}>
              <coneGeometry args={[0.02, 0.04, 6]} />
              <meshStandardMaterial
                color={PAPER_PALETTE.sunLight}
                emissive={PAPER_PALETTE.sun}
                emissiveIntensity={1.6}
              />
            </mesh>
          </group>
        </group>

        {/* Side-mounted active terracotta filament spool */}
        <group ref={spoolRef} position={[0.37, 0.44, -0.04]} rotation={[0, 0, Math.PI / 2]}>
          <mesh castShadow>
            <cylinderGeometry args={[0.12, 0.12, 0.07, 14]} />
            <meshStandardMaterial color={PAPER_PALETTE.terracotta} roughness={0.88} />
          </mesh>
          <mesh position={[0, 0.04, 0]}>
            <cylinderGeometry args={[0.135, 0.135, 0.012, 14]} />
            <meshStandardMaterial color={PAPER_PALETTE.linen} roughness={0.92} />
          </mesh>
          <mesh position={[0, -0.04, 0]}>
            <cylinderGeometry args={[0.135, 0.135, 0.012, 14]} />
            <meshStandardMaterial color={PAPER_PALETTE.linen} roughness={0.92} />
          </mesh>
        </group>
      </group>
    </group>
  );
}
