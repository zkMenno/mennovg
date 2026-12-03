import { useMemo } from 'react';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { createPaperHouseplantTexture, PAPER_PALETTE, TALL_FIDDLE_EXTRA_PX } from '../paperCraft';
import { INK_OUTLINE } from '../toon';

interface PlantProps {
  position?: [number, number, number];
  scale?: number;
  variant?: 'floor' | 'table' | 'trailing';
  potColor?: string;
  /**
   * Floor plant only: taller, not bigger. Same pot and leaf size; the cut-paper card is
   * extended upward (longer stem + 2 extra leaf tiers) at the same pixels-per-metre.
   */
  tall?: boolean;
}

/** Fiddle card heights in metres per canvas pixel (front: 1.18 m / 320 px, back: 1.04 m / 320 px). */
const FRONT_M_PER_PX = 1.18 / 320;
const BACK_M_PER_PX = 1.04 / 320;

/**
 * Handcrafted 2D cut-paper potted houseplant (fiddle-leaf fig or tabletop fern)
 * built from 2 crossed/offset cardstock planes in a matte terracotta pot.
 */
export function Plant({
  position = [0, 0, 0],
  scale = 1,
  variant = 'floor',
  potColor = PAPER_PALETTE.terracotta,
  tall = false,
}: PlantProps) {
  const tex = useMemo(
    () => createPaperHouseplantTexture(variant === 'table' ? 'table' : tall ? 'fiddle-tall' : 'fiddle'),
    [variant, tall],
  );
  // Extra card height; both cards keep their bottom edge so the stem still starts in the pot.
  const extraFront = tall ? TALL_FIDDLE_EXTRA_PX * FRONT_M_PER_PX : 0;
  const extraBack = tall ? TALL_FIDDLE_EXTRA_PX * BACK_M_PER_PX : 0;

  if (variant === 'table') {
    return (
      <group position={position} scale={scale}>
        <mesh position={[0, 0.09, 0]} receiveShadow>
          <cylinderGeometry args={[0.11, 0.08, 0.18, 12]} />
          <meshStandardMaterial color={potColor} roughness={0.92} />
          <Outlines thickness={0.01} color={INK_OUTLINE} />
        </mesh>
        <mesh position={[0, 0.17, 0]}>
          <cylinderGeometry args={[0.095, 0.095, 0.02, 10]} />
          <meshStandardMaterial color={PAPER_PALETTE.walnutDeep} roughness={0.95} />
        </mesh>
        {/* Two crossed/offset cut-paper fern planes */}
        <mesh position={[0, 0.3, 0]} rotation={[0, 0.72, 0]} castShadow>
          <planeGeometry args={[0.34, 0.3]} />
          <meshStandardMaterial map={tex} alphaTest={0.45} roughness={0.92} side={THREE.DoubleSide} />
        </mesh>
        <mesh position={[0.015, 0.31, 0.015]} rotation={[0, -0.55, 0]} castShadow>
          <planeGeometry args={[0.3, 0.27]} />
          <meshStandardMaterial map={tex} alphaTest={0.45} roughness={0.92} side={THREE.DoubleSide} />
        </mesh>
      </group>
    );
  }

  return (
    <group position={position} scale={scale}>
      <mesh position={[0, 0.24, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.28, 0.21, 0.48, 14]} />
        <meshStandardMaterial color={potColor} roughness={0.92} />
        <Outlines thickness={0.015} color={INK_OUTLINE} />
      </mesh>
      <mesh position={[0, 0.46, 0]}>
        <cylinderGeometry args={[0.3, 0.29, 0.06, 14]} />
        <meshStandardMaterial color={potColor} roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.46, 0]}>
        <cylinderGeometry args={[0.26, 0.26, 0.03, 12]} />
        <meshStandardMaterial color={PAPER_PALETTE.walnutDeep} roughness={0.95} />
      </mesh>
      {/* Two layered cut-paper fiddle-leaf fig planes */}
      <mesh position={[0, 0.92 + extraFront / 2, -0.03]} rotation={[0, 0.76, 0]} castShadow receiveShadow>
        <planeGeometry args={[0.96, 1.18 + extraFront]} />
        <meshStandardMaterial map={tex} alphaTest={0.45} roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0.04, 0.96 + extraBack / 2, 0.05]} rotation={[0, 0.32, 0]} castShadow receiveShadow>
        <planeGeometry args={[0.84, 1.04 + extraBack]} />
        <meshStandardMaterial map={tex} alphaTest={0.45} roughness={0.92} side={THREE.DoubleSide} />
      </mesh>
    </group>
  );
}
