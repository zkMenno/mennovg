import { ReactNode, useState } from 'react';
import { Html } from '@react-three/drei';
import { STATIONS, StationId } from '../data/stations';

interface StationWrapperProps {
  id: StationId;
  active: boolean;
  showPin: boolean;
  onSelect: (id: StationId) => void;
  children: ReactNode;
}

export function StationWrapper({
  id,
  active,
  showPin,
  onSelect,
  children,
}: StationWrapperProps) {
  const [hovered, setHovered] = useState(false);
  const station = STATIONS[id];

  return (
    <group
      onClick={(e) => {
        if (!showPin) return;
        e.stopPropagation();
        onSelect(id);
      }}
      onPointerOver={(e) => {
        if (!showPin) return;
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        document.body.style.cursor = 'auto';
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
          >
            <span className="scene-pin__dot" />
            <span className="scene-pin__text">{station.navLabel}</span>
          </button>
        </Html>
      )}
    </group>
  );
}
