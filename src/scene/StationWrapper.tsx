import { ReactNode, useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { Html } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { StationId, StationPinIcon } from '../data/stations';
import { useContent } from '../data/contentStore';
import { sceneBus } from './sceneBus';
import { canSeePoint } from './lineOfSight';
import { compactPins, pinExpand } from './pinExpand';

/** How often (s) a pin re-checks whether the camera can still see it. */
const PIN_SIGHT_INTERVAL = 0.2;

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
  const { stations } = useContent();
  const station = stations[id];
  const groupRef = useRef<THREE.Group>(null);
  // Pin is hidden when a wall is between the camera and it (line of sight), or
  // faded while another target owns the hover, so only one label is ever on screen.
  const [pinSeen, setPinSeen] = useState(true);
  const [pinMuted, setPinMuted] = useState(false);
  const pinSeenRef = useRef(true);
  const pinMutedRef = useRef(false);
  const sightTimer = useRef(0);
  const lastCamPose = useRef(new Float64Array(7).fill(NaN));
  const anchor = useRef(new THREE.Vector3());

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

  useFrame(({ camera, scene }, delta) => {
    if (!showPin) return;
    const muted =
      sceneBus.selected !== null ||
      (!sources.current.pin && !sources.current.mesh && (sceneBus.pointerOnTarget || sceneBus.hovered !== null) &&
        sceneBus.hovered !== id);
    if (muted !== pinMutedRef.current) {
      pinMutedRef.current = muted;
      setPinMuted(muted);
    }

    sightTimer.current -= delta;
    if (sightTimer.current > 0) return;
    sightTimer.current = PIN_SIGHT_INTERVAL;

    // Skip raycast when the camera hasn't moved since the last check (station anchor is static).
    const cp = camera.position;
    const cq = camera.quaternion;
    const lc = lastCamPose.current;
    if (
      Math.abs(cp.x - lc[0]) <= 1e-4 &&
      Math.abs(cp.y - lc[1]) <= 1e-4 &&
      Math.abs(cp.z - lc[2]) <= 1e-4 &&
      Math.abs(cq.x - lc[3]) <= 1e-4 &&
      Math.abs(cq.y - lc[4]) <= 1e-4 &&
      Math.abs(cq.z - lc[5]) <= 1e-4 &&
      Math.abs(cq.w - lc[6]) <= 1e-4
    ) {
      return;
    }
    lc[0] = cp.x;
    lc[1] = cp.y;
    lc[2] = cp.z;
    lc[3] = cq.x;
    lc[4] = cq.y;
    lc[5] = cq.z;
    lc[6] = cq.w;

    const g = groupRef.current;
    if (!g) return;
    const [lx, ly, lz] = station.labelPosition;
    anchor.current.set(lx, ly, lz);
    g.localToWorld(anchor.current);
    const seen = canSeePoint(camera, scene, anchor.current, g);
    if (seen !== pinSeenRef.current) {
      pinSeenRef.current = seen;
      setPinSeen(seen);
      if (!seen) setSource('pin', false);
    }
  });

  // Let the hover highlighter outline this station when only its pin is hovered.
  useEffect(() => {
    const g = groupRef.current;
    if (g) sceneBus.stationGroups[id] = g;
    return () => {
      if (sceneBus.stationGroups[id] === g) delete sceneBus.stationGroups[id];
    };
  }, [id]);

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

  // Phone pins: compact until tapped once (T-038 #100).
  const expanded = useSyncExternalStore(pinExpand.subscribe, pinExpand.get) === id;
  const compact = compactPins();

  // The D&D table and desk pins sit below/in front of their prop, so their stems point up.
  const arrowTop = id === 'dnd' || id === 'me';
  // "Talk to Menno" has a short label but a long description: a wider card keeps it to 2 lines.
  const wide = id === 'me';

  return (
    <group
      ref={groupRef}
      onClick={(e) => {
        if (!showPin) return;
        e.stopPropagation();
        onSelect(id);
      }}
      onPointerOver={(e) => {
        if (!showPin || e.pointerType === 'touch') return;
        e.stopPropagation();
        setSource('mesh', true);
      }}
      onPointerOut={(e) => {
        if (e.pointerType === 'touch') return;
        e.stopPropagation();
        setSource('mesh', false);
      }}
    >
      {children}

      {showPin && (
        <Html position={station.labelPosition} zIndexRange={isHovering || expanded ? [29, 21] : [10, 0]}>
          {/* Anchored at the stem tip (not centred), so the pin grows away from its prop
              when the description opens instead of sliding over it. */}
          <div
            className={`scene-pin-anchor ${arrowTop ? 'scene-pin-anchor--top' : ''} ${
              active ? 'scene-pin-anchor--zooming' : ''
            }`}
            style={{
              opacity: pinSeen && !pinMuted && !active ? 1 : 0,
              pointerEvents: pinSeen && !pinMuted && !active ? undefined : 'none',
              visibility: pinSeen ? undefined : 'hidden',
            }}
            aria-hidden={pinSeen && !active ? undefined : true}
          >
            <button
              type="button"
              className={`scene-pin ${isHovering ? 'scene-pin--hover' : ''} ${
                station.pinBadge?.featured ? 'scene-pin--featured' : ''
              } ${arrowTop ? 'scene-pin--arrow-top' : ''} ${wide ? 'scene-pin--wide' : ''} ${
                expanded ? 'scene-pin--expanded' : ''
              }`}
              data-pin={id}
              aria-expanded={compact ? expanded : undefined}
              aria-label={
                station.pinBadge
                  ? `${station.hoverVerb} ${station.pinBadge.label}: ${station.pinDescription}`
                  : `${station.hoverVerb}: ${station.pinDescription}`
              }
              onClick={(e) => {
                e.stopPropagation();
                // Phones (T-038 #100): first tap expands the compact pin, second tap opens it.
                if (compactPins() && pinExpand.get() !== id) {
                  pinExpand.set(id);
                  return;
                }
                pinExpand.set(null);
                onSelect(id);
              }}
              onPointerEnter={(e) => {
                if (e.pointerType === 'touch') return;
                if (pinExpand.get() && pinExpand.get() !== id) pinExpand.set(null);
                setSource('pin', true);
              }}
              onPointerLeave={(e) => {
                if (e.pointerType !== 'touch') setSource('pin', false);
              }}
              onFocus={(e) => {
                if (!e.currentTarget.matches(':focus-visible')) return;
                if (pinExpand.get() && pinExpand.get() !== id) pinExpand.set(null);
                setSource('pin', true);
              }}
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
              <span className="scene-pin__more" aria-hidden={expanded ? undefined : true}>
                <span className="scene-pin__more-inner">
                  <span className="scene-pin__desc">{station.pinDescription}</span>
                  <span className="scene-pin__open">
                    <span>{id === 'me' ? 'Open About me' : 'Open project'}</span>
                    <span className="scene-pin__open-arrow" aria-hidden="true">→</span>
                  </span>
                </span>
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
    const size = icon.round ? 34 : 25;
    return (
      <span className={`scene-pin__icon ${icon.round ? 'scene-pin__icon--photo' : ''}`}>
        <img src={icon.src} alt="" width={size} height={size} draggable={false} />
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
