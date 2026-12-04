import { useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Outlines } from '@react-three/drei';
import * as THREE from 'three';
import { StationId } from '../data/stations';
import { createBattlematTexture, createDmCrestTexture, createOakBeamTexture } from './textures';
import { Character } from './props/Character';
import { HoverGlow } from './props/HoverGlow';
import { StationWrapper } from './StationWrapper';
import { TablePlayer } from './TablePlayer';
import { TableTablet } from './props/TableTablet';
import { soundscape } from './soundscape';
import { duskFade, timeState } from './timeOfDay';
import { getToonGradient, INK_OUTLINE } from './toon';
import type { SceneIconName } from '../components/SceneIcon';

interface StationDnDProps {
  active: boolean;
  showPin: boolean;
  duskActive: boolean;
  onSelect: (id: StationId) => void;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string, icon?: SceneIconName) => void;
}

function DiningChair({
  position,
  rotation,
}: {
  position: [number, number, number];
  rotation: [number, number, number];
}) {
  const grad = useMemo(() => getToonGradient(), []);
  return (
    <group position={position} rotation={rotation}>
      <mesh position={[0, 0.46, 0]} castShadow receiveShadow>
        <boxGeometry args={[0.46, 0.05, 0.46]} />
        <meshToonMaterial color="#a6794d" gradientMap={grad} />
      </mesh>
      <mesh position={[0, 0.78, -0.21]} castShadow>
        <boxGeometry args={[0.44, 0.56, 0.045]} />
        <meshToonMaterial color="#916640" gradientMap={grad} />
      </mesh>
      {[
        [-0.19, 0.23, -0.19],
        [0.19, 0.23, -0.19],
        [-0.19, 0.23, 0.19],
        [0.19, 0.23, 0.19],
      ].map((p, i) => (
        <mesh key={i} position={p as [number, number, number]}>
          <cylinderGeometry args={[0.022, 0.018, 0.46, 6]} />
          <meshToonMaterial color="#825a37" gradientMap={grad} />
        </mesh>
      ))}
    </group>
  );
}

/** Rustic farmhouse dining table with 1 DM behind a screen + 4 players + battlemat + dice */
export function StationDnD({
  active,
  showPin,
  duskActive,
  onSelect,
  onHoverChange,
  onInspectProp,
}: StationDnDProps) {
  const grad = useMemo(() => getToonGradient(), []);
  const oakTex = useMemo(() => createOakBeamTexture(), []);
  const battlematTex = useMemo(() => createBattlematTexture(), []);
  const dmCrestTex = useMemo(() => createDmCrestTexture(), []);
  const candleLightRef = useRef<THREE.PointLight>(null);
  const flameMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const [d20Hovered, setD20Hovered] = useState(false);

  useFrame(({ clock }) => {
    const fade = duskFade(timeState.hours, 0.56, 0.8);
    const t = clock.getElapsedTime();
    const flicker = 1 + Math.sin(t * 7.5) * 0.1 + Math.cos(t * 13) * 0.05;
    if (flameMatRef.current) flameMatRef.current.emissiveIntensity = (0.9 + fade * 2.1) * flicker;
    if (candleLightRef.current) candleLightRef.current.intensity = fade * 2.7 * flicker;
  });

  return (
    <group>
      <StationWrapper
        id="dnd"
        active={active}
        showPin={showPin}
        onSelect={onSelect}
        onHoverChange={onHoverChange}
      >
      <group position={[1.95, 0, 1.45]}>
        {/* Solid farmhouse walnut tabletop with hand-planed wood grain */}
        <mesh position={[0, 0.78, 0]} castShadow receiveShadow>
          <boxGeometry args={[2.55, 0.09, 1.48]} />
          <meshStandardMaterial map={oakTex} color="#9e7248" roughness={0.76} />
          <Outlines thickness={0.016} color={INK_OUTLINE} />
        </mesh>

        {/* Trestle table legs */}
        {[-0.95, 0.95].map((x, idx) => (
          <group key={idx} position={[x, 0.38, 0]}>
            <mesh castShadow>
              <boxGeometry args={[0.1, 0.76, 1.1]} />
              <meshToonMaterial color="#734e30" gradientMap={grad} />
            </mesh>
          </group>
        ))}
        <mesh position={[0, 0.22, 0]}>
          <boxGeometry args={[1.9, 0.08, 0.1]} />
          <meshToonMaterial color="#734e30" gradientMap={grad} />
        </mesh>

        {/* Dungeon battlemat, shifted toward the open (camera) end so the DT logo cartouche stays in view */}
        <mesh position={[0.18, 0.832, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
          <planeGeometry args={[1.42, 0.94]} />
          <meshToonMaterial map={battlematTex} gradientMap={grad} />
        </mesh>

        {/* Miniature hero & monster tokens */}
        {[
          { pos: [0.45, 0.88, -0.14], color: '#4e85b3' },
          { pos: [0.32, 0.88, 0.1], color: '#d46c49' },
          { pos: [0.52, 0.88, 0.18], color: '#6ba353' },
          { pos: [0.15, 0.88, -0.05], color: '#e0ad48' },
          { pos: [-0.22, 0.91, 0.02], color: '#a8382f', boss: true },
        ].map((token, i) => (
          <group key={i} position={token.pos as [number, number, number]}>
            <mesh>
              <cylinderGeometry
                args={[token.boss ? 0.048 : 0.032, token.boss ? 0.055 : 0.036, token.boss ? 0.12 : 0.08, 8]}
              />
              <meshToonMaterial color={token.color} gradientMap={grad} />
            </mesh>
          </group>
        ))}

        {/* Polyhedral dice (d20s) */}
        {[
          [-0.78, 0.85, 0.48, '#d44d4d'],
          [0.05, 0.85, 0.52, '#4d88bd'],
          [-0.55, 0.85, -0.5, '#e3ad42'],
          [0.24, 0.85, -0.48, '#5ea369'],
        ].map(([x, y, z, color], i) => (
          <mesh key={i} position={[x as number, y as number, z as number]}>
            <icosahedronGeometry args={[0.032, 0]} />
            <meshToonMaterial color={color as string} gradientMap={grad} />
          </mesh>
        ))}

        {/* Character sheets */}
        {[
          [-0.6, 0.831, 0.54, 0.06],
          [0.28, 0.831, 0.54, -0.08],
          [-0.6, 0.831, -0.54, -0.05],
          [0.28, 0.831, -0.54, 0.09],
        ].map(([x, y, z, rot], i) => (
          <mesh key={i} position={[x, y, z]} rotation={[-Math.PI / 2, 0, rot]}>
            <planeGeometry args={[0.3, 0.22]} />
            <meshToonMaterial color="#f7f1e3" gradientMap={grad} />
          </mesh>
        ))}

        {/* 3-panel DM Screen at the far end; the gold crest faces the players and the default camera */}
        <group position={[-0.88, 0.98, 0]}>
          <mesh castShadow>
            <boxGeometry args={[0.03, 0.3, 0.54]} />
            <meshToonMaterial color="#422f24" gradientMap={grad} />
            <Outlines thickness={0.012} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[0.017, 0, 0]} rotation={[0, Math.PI / 2, 0]}>
            <planeGeometry args={[0.48, 0.26]} />
            <meshStandardMaterial map={dmCrestTex} roughness={0.45} metalness={0.2} />
          </mesh>
          <mesh position={[-0.1, 0, -0.38]} rotation={[0, 0.55, 0]} castShadow>
            <boxGeometry args={[0.03, 0.3, 0.3]} />
            <meshToonMaterial color="#422f24" gradientMap={grad} />
            <Outlines thickness={0.012} color={INK_OUTLINE} />
          </mesh>
          <mesh position={[-0.1, 0, 0.38]} rotation={[0, -0.55, 0]} castShadow>
            <boxGeometry args={[0.03, 0.3, 0.3]} />
            <meshToonMaterial color="#422f24" gradientMap={grad} />
            <Outlines thickness={0.012} color={INK_OUTLINE} />
          </mesh>
        </group>

        {/* Warm tabletop candle */}
        <group position={[-0.56, 0.83, -0.34]}>
          <mesh position={[0, 0.06, 0]} castShadow>
            <cylinderGeometry args={[0.035, 0.038, 0.12, 10]} />
            <meshToonMaterial color="#f8eedc" gradientMap={grad} />
          </mesh>
          <mesh position={[0, 0.14, 0]}>
            <sphereGeometry args={[0.022, 8, 8]} />
            <meshStandardMaterial
              ref={flameMatRef}
              color="#fff0b8"
              emissive="#ff9f38"
              emissiveIntensity={0.9}
            />
          </mesh>
          {duskActive && (
            <pointLight
              ref={candleLightRef}
              position={[0, 0.26, 0]}
              color="#ffae52"
              intensity={0}
              distance={5}
              decay={2}
            />
          )}
        </group>

        {/* Map-mode tablet lying on the open end of the table (Dungeon Tracker battle map) */}
        <TableTablet position={[1.08, 0.825, 0.0]} rotationY={0.5} />

        {/* 1 DM on the far end of the table, facing the players and the default camera */}
        <DiningChair position={[-1.52, 0, 0]} rotation={[0, Math.PI / 2, 0]} />
        <Character
          position={[-1.45, 0, 0]}
          rotation={[0, Math.PI / 2, 0]}
          shirtColor="#594363"
          pantsColor="#312c36"
          hairColor="#3d2c22"
          skinColor="#efc8a2"
          hat="beanie"
          hatColor="#7a3b34"
          hasBeard
          beardStyle="shadow"
          beardColor="#4a3628"
          seated
          hasGlasses
          glassesStyle="rect"
          bobOffset={0.4}
        />

        {/* 4 Players seated around the D&D table */}
        <DiningChair position={[-0.6, 0, -1.04]} rotation={[0, 0, 0]} />
        <DiningChair position={[0.3, 0, -1.04]} rotation={[0, 0, 0]} />
        <DiningChair position={[-0.6, 0, 1.04]} rotation={[0, Math.PI, 0]} />
        <DiningChair position={[0.3, 0, 1.04]} rotation={[0, Math.PI, 0]} />
        <TablePlayer
          index={0}
          seat={[-0.6, -0.97]}
          seatRotation={0}
          bobOffset={1.2}
          look={{
            shirtColor: '#cf6c4a',
            pantsColor: '#3a4857',
            hairColor: '#8f4a2a',
            skinColor: '#f3cdab',
            figure: 'fem',
            hairStyle: 'ponytail',
          }}
        />
        <TablePlayer
          index={1}
          seat={[0.3, -0.97]}
          seatRotation={0}
          bobOffset={2.1}
          look={{
            shirtColor: '#5e8d64',
            pantsColor: '#4a423b',
            hairColor: '#e2b85c',
            skinColor: '#ecc49c',
            hairStyle: 'swept-fringe',
            hat: 'cap',
            hatColor: '#2f4a6b',
          }}
        />
        <TablePlayer
          index={2}
          seat={[-0.6, 0.97]}
          seatRotation={Math.PI}
          bobOffset={3.0}
          look={{
            shirtColor: '#deb052',
            pantsColor: '#394957',
            hairColor: '#241a14',
            skinColor: '#b07a52',
            hairStyle: 'curly',
            figure: 'fem',
            earrings: true,
          }}
        />
        <TablePlayer
          index={3}
          seat={[0.3, 0.97]}
          seatRotation={Math.PI}
          bobOffset={4.1}
          look={{
            shirtColor: '#527c9c',
            pantsColor: '#383533',
            hairColor: '#c9a062',
            skinColor: '#f5d3b4',
            hairStyle: 'buzz',
            hasBeard: true,
            beardColor: '#b08850',
          }}
        />
      </group>
      </StationWrapper>

      {/* Interactive oversized lucky d20 on the front-left corner of the D&D table (click to roll!) */}
      <group position={[0.85, 0.87, 2.02]}>
        <HoverGlow active={d20Hovered} radius={0.22} y={-0.035} lightY={0.28} lightDistance={1.4} />
        <mesh
          castShadow
          scale={d20Hovered ? 1.18 : 1}
          onClick={(e) => {
            if (!showPin) return;
            e.stopPropagation();
            const roll = Math.floor(Math.random() * 20) + 1;
            soundscape.playSfx('dice');
            const flair =
              roll === 20
                ? '. Critical hit!'
                : roll === 1
                  ? '. Critical miss.'
                  : '';
            onInspectProp?.(`Rolled a d20: ${roll}${flair}`, 'd20');
          }}
          onPointerOver={(e) => {
            if (!showPin) return;
            e.stopPropagation();
            setD20Hovered(true);
            onHoverChange?.(true, 'Roll the lucky d20');
          }}
          onPointerOut={(e) => {
            e.stopPropagation();
            setD20Hovered(false);
            onHoverChange?.(false);
          }}
        >
          <icosahedronGeometry args={[0.075, 0]} />
          <meshStandardMaterial
            color="#d44d4d"
            emissive="#ff9970"
            emissiveIntensity={d20Hovered ? 0.65 : 0.08}
            roughness={0.35}
          />
          <Outlines thickness={d20Hovered ? 0.028 : 0.015} color={d20Hovered ? '#fff2ba' : '#ffe29a'} />
        </mesh>
      </group>
    </group>
  );
}
