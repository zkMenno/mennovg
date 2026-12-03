import * as THREE from 'three';

let cachedGradient: THREE.DataTexture | null = null;

/**
 * Shared shading ramp for MeshToonMaterial. A soft, linearly-filtered ramp with a
 * warm shadow end gives a painted, higher-fidelity look instead of hard cel bands.
 */
export function getToonGradient(): THREE.DataTexture {
  if (cachedGradient) return cachedGradient;

  // Studio Ghibli-inspired painterly ramp: luminous cool-lavender/plum shadow
  // end transitioning smoothly into creamy golden-lit highlights (never muddy grey).
  const colors = new Uint8Array([
    126, 114, 134, 255,
    154, 144, 158, 255,
    184, 176, 180, 255,
    210, 204, 198, 255,
    230, 226, 214, 255,
    244, 241, 232, 255,
    252, 250, 243, 255,
    255, 254, 248, 255,
  ]);

  const texture = new THREE.DataTexture(colors, 8, 1, THREE.RGBAFormat);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  cachedGradient = texture;
  return texture;
}

/** Outline colour: a soft warm sepia-brown rather than harsh black ink, for a painterly Ghibli look. */
export const INK_OUTLINE = '#5e4637';
