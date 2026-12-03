import { ReactNode, useCallback, useEffect, useRef, useState } from 'react';
import { Html } from '@react-three/drei';
import { STATIONS, StationId, StationPinIcon } from '../data/stations';
import { sceneBus } from './sceneBus';

interface StationWrapperProps {
  id: StationId;
  active: boolean;
  showPin: boolean;
  onSelect: (id: StationId) => void;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  children: ReactNode;
}

/**
 * Grace period before a hover ends. Pointer events fire `out` → `over` when the
 * cursor crosses between child meshes, or moves from the 3D prop onto the HTML
 * pin floating above it. Without this delay those gaps toggle the hover state
 * for a single frame, which is what made the pins flicker.
 */
const HOVER_LEAVE_DELAY_MS = 120;

/**
 * Point-and-click station wrapper: action pin + hover state shared with the scene
 * (stations run their own hover animations via `sceneBus`).
 * Hover is tracked from two sources (the 3D prop and its HTML pin) and merged,
 * so moving between them never drops the hover.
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
  const sources = useRef({ mesh: false, pin: false });
  const leaveTimer = useRef<number | null>(null);
  const station = STATIONS[id];

  const sync = useCallback(() => {
    const isOver = sources.current.mesh || sources.current.pin;
    if (leaveTimer.current !== null) {
      window.clearTimeout(leaveTimer.current);
      leaveTimer.current = null;
    }
    if (isOver) {
      setHovered(true);
    } else {
      leaveTimer.current = window.setTimeout(() => {
        leaveTimer.current = null;
        setHovered(false);
      }, HOVER_LEAVE_DELAY_MS);
    }
  }, []);

  const setSource = useCallback(
    (source: 'mesh' | 'pin', value: boolean) => {
      if (sources.current[source] === value) return;
      sources.current[source] = value;
      sync();
    },
    [sync],
  );

  // Report hover changes once per real transition, not on every pointer event.
  const isHovering = hovered && showPin;
  useEffect(() => {
    // Shared with the 3D scene: Menno walks over, station animations play.
    if (isHovering) sceneBus.hovered = id;
    else if (sceneBus.hovered === id) sceneBus.hovered = null;
    // The verb is passed on leave too, so the parent only clears its tooltip if it
    // still belongs to this station (another pin may already be hovered).
    onHoverChange?.(isHovering, station.hoverVerb);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isHovering]);

  // Drop hover when pins are hidden (e.g. while a station is open).
  useEffect(() => {
    if (!showPin) {
      sources.current = { mesh: false, pin: false };
      sync();
    }
  }, [showPin, sync]);

  useEffect(
    () => () => {
      if (leaveTimer.current !== null) window.clearTimeout(leaveTimer.current);
    },
    [],
  );

  // The D&D table pin sits below its prop, so its stem points up.
  const arrowTop = id === 'dnd';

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
        setSource('mesh', true);
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setSource('mesh', false);
      }}
    >
      {children}

      {showPin && (
        <Html position={station.labelPosition} zIndexRange={[10, 0]}>
          {/* Anchored at the stem tip (not centred), so the pin grows away from its prop
              when the description opens instead of sliding over it. */}
          <div className={`scene-pin-anchor ${arrowTop ? 'scene-pin-anchor--top' : ''}`}>
            <button
              type="button"
              className={`scene-pin ${active ? 'scene-pin--active' : ''} ${
                isHovering ? 'scene-pin--hover' : ''
              } ${station.pinBadge?.featured ? 'scene-pin--featured' : ''} ${
                arrowTop ? 'scene-pin--arrow-top' : ''
              }`}
              aria-label={`${station.hoverVerb}: ${station.pinDescription}`}
              onClick={(e) => {
                e.stopPropagation();
                onSelect(id);
              }}
              onPointerEnter={() => setSource('pin', true)}
              onPointerLeave={() => setSource('pin', false)}
              onFocus={() => setSource('pin', true)}
              onBlur={() => setSource('pin', false)}
            >
              <span className="scene-pin__row">
                <PinIcon icon={station.pinIcon} />
                <span className="scene-pin__text">{station.hoverVerb}</span>
                {station.pinBadge && (
                  <span
                    className={`scene-pin__badge ${
                      station.pinBadge.featured ? 'scene-pin__badge--featured' : ''
                    }`}
                  >
                    {station.pinBadge.featured && (
                      <span className="scene-pin__dot" aria-hidden="true" />
                    )}
                    {station.pinBadge.label}
                  </span>
                )}
              </span>
              <span className="scene-pin__more" aria-hidden="true">
                <span className="scene-pin__desc">{station.pinDescription}</span>
              </span>
            </button>
          </div>
        </Html>
      )}
    </group>
  );
}

function PinIcon({ icon }: { icon: StationPinIcon }) {
  if (icon.kind === 'image') {
    return (
      <span className={`scene-pin__icon ${icon.round ? 'scene-pin__icon--photo' : ''}`}>
        <img src={icon.src} alt="" draggable={false} />
      </span>
    );
  }
  // EV Shortlist: a charging plug with a spark, drawn inline (no external assets).
  return (
    <span className="scene-pin__icon scene-pin__icon--ev" aria-hidden="true">
      <svg viewBox="0 0 24 24" width="21" height="21" fill="none">
        <path
          d="M9 3v4M15 3v4M7 7h10v3.5a5 5 0 0 1-10 0V7Z"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M12 15.5V19a2 2 0 0 0 2 2h1"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
        />
        <path d="M12.6 8.6 10.9 11h2.2l-1.7 2.4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </span>
  );
}
