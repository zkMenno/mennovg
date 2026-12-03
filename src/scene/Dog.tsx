import { Suspense, useMemo, useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';
import dogModelUrl from '../assets/models/dog.glb';
import { HoverGlow } from './props/HoverGlow';
import { soundscape } from './soundscape';

interface DogProps {
  interactive: boolean;
  onHoverChange?: (hovering: boolean, verb?: string) => void;
  onInspectProp?: (message: string) => void;
}

const RESPONSES = [
  '🐕 Happy wiggles! The dog leans into the scratch and wags like crazy.',
  '🐕 Woof! A paw lands on your hand: more pets, please.',
  '🐕 The dog flops gently onto its side for belly rubs.',
  '🐕 A soft boop on the nose, then back to guarding the living room.',
];

function SculptedDogMesh({
  hovered,
  petUntil,
}: {
  hovered: boolean;
  petUntil: React.MutableRefObject<number>;
}) {
  const { scene } = useGLTF(dogModelUrl);
  const { cloned, tail } = useMemo(() => {
    const c = scene.clone(true);
    let foundTail: THREE.Object3D | null = null;
    c.traverse((obj) => {
      if ((obj as THREE.Mesh).isMesh) {
        obj.castShadow = true;
        obj.receiveShadow = true;
      }
      if (obj.name === 'Tail') {
        foundTail = obj;
      }
    });
    return { cloned: c, tail: foundTail as THREE.Object3D | null };
  }, [scene]);

  const bodyRef = useRef<THREE.Group>(null);
  const heartRef = useRef<THREE.Group>(null);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.1);
    const t = clock.getElapsedTime();
    const now = performance.now();
    const petting = now < petUntil.current;
    const p = petting ? 1 - (petUntil.current - now) / 2400 : 0;

    if (tail) {
      tail.rotation.y = Math.sin(t * (petting ? 20 : hovered ? 9 : 2.4)) * (petting ? 0.72 : 0.34);
    }
    if (bodyRef.current) {
      // Stay grounded (no jump); gently roll onto side for belly rubs when petted.
      const targetRoll = petting ? Math.sin(p * Math.PI) * 0.65 : 0;
      bodyRef.current.rotation.x = THREE.MathUtils.lerp(
        bodyRef.current.rotation.x,
        targetRoll,
        1 - Math.exp(-dt * 8),
      );
      bodyRef.current.position.y = Math.sin(t * 1.6) * 0.005;
    }
    if (heartRef.current) {
      heartRef.current.visible = petting;
      heartRef.current.position.y = 0.85 + p * 0.65;
      heartRef.current.scale.setScalar(petting ? 0.6 + Math.sin(p * Math.PI) * 0.55 : 0.001);
    }
  });

  return (
    <>
      <group ref={bodyRef}>
        {/* Rotate Blender +Z-forward dog to face +X cleanly */}
        <primitive object={cloned} rotation={[0, Math.PI / 2, 0]} scale={1.18} />
      </group>
      {/* Heart that floats up when petted */}
      <group ref={heartRef} position={[0.3, 0.85, 0]} visible={false}>
        <mesh rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.1, 0.1, 0.03]} />
          <meshBasicMaterial color="#e5566a" />
        </mesh>
        {[-0.05, 0.05].map((x) => (
          <mesh key={x} position={[x * 0.7, 0.04, 0]}>
            <sphereGeometry args={[0.052, 12, 10]} />
            <meshBasicMaterial color="#e5566a" />
          </mesh>
        ))}
      </group>
    </>
  );
}

/**
 * Blender-sculpted golden farm dog by the front of the living room. Click to pet:
 * the tail wags fast, it rolls gently onto its side for belly rubs, and a heart floats up.
 */
export function Dog({ interactive, onHoverChange, onInspectProp }: DogProps) {
  const [hovered, setHovered] = useState(false);
  const petUntil = useRef(0);
  const petCount = useRef(0);

  return (
    <group
      position={[-0.35, 0, 3.35]}
      rotation={[0, 0.9, 0]}
      onClick={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        petUntil.current = performance.now() + 2400;
        soundscape.playSfx('dog');
        onInspectProp?.(RESPONSES[petCount.current++ % RESPONSES.length]);
      }}
      onPointerOver={(e) => {
        if (!interactive) return;
        e.stopPropagation();
        setHovered(true);
        onHoverChange?.(true, 'Pet the Dog');
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        setHovered(false);
        onHoverChange?.(false, 'Pet the Dog');
      }}
    >
      <HoverGlow active={hovered} radius={0.65} y={0.025} lightY={0.75} lightDistance={2.4} offset={[0.08, 0]} />
      <Suspense fallback={null}>
        <SculptedDogMesh hovered={hovered} petUntil={petUntil} />
      </Suspense>
    </group>
  );
}

useGLTF.preload(dogModelUrl);
