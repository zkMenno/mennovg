import { ReactNode, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Html } from '@react-three/drei';
import * as THREE from 'three';
import { STATIONS, StationId } from '../data/stations';

interface StationWrapperProps {
  id: StationId;
  active: boolean;
  showPin: boolean;
  onSelect: (id: StationId) => void;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  children: ReactNode;
}

/**
 * Point-and-click station wrapper: subtle hover elevation + warm golden hover glow + action tooltip.
 */
export function StationWrapper({
  id,
  active,
  showPin,
  onSelect,
  onHoverChange,
  children,
}: StationWrapperProps) {
  const [hovered, setHovered] = useState(false);
  const groupRef = useRef<THREE.Group>(null);
  const station = STATIONS[id];

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    const targetScale = hovered && showPin ? 1.018 : 1;
    const next = THREE.MathUtils.lerp(
      groupRef.current.scale.x,
      targetScale,
      1 - Math.exp(-delta * 10),
    );
    groupRef.current.scale.setScalar(next);
  });

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        if (!showPin) return;
        e.stopPropagation();
        onSelect(id);
      }}
      onPointerOver={(e) => {
        if (!showPin) return;
        e.stopPropagation();
        setHovered(true);
        onHoverChange?.(true, station.hoverVerb);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        onHoverChange?.(false);
      }}
    >
      {children}

      {showPin && (
        <Html
          position={station.labelPosition}
          center
          distanceFactor={11}
          zIndexRange={[10, 0]}
        >
          <button
            type="button"
            className={`scene-pin ${active ? 'scene-pin--active' : ''} ${
              hovered ? 'scene-pin--hover' : ''
            }`}
            onClick={(e) => {
              e.stopPropagation();
              onSelect(id);
            }}
            onMouseEnter={() => {
              setHovered(true);
              onHoverChange?.(true, station.hoverVerb);
            }}
            onMouseLeave={() => {
              setHovered(false);
              onHoverChange?.(false);
            }}
          >
            <span className="scene-pin__dot" />
            <span className="scene-pin__text">
              {hovered ? station.hoverVerb : station.navLabel}
            </span>
          </button>
        </Html>
      )}
    </group>
  );
}
