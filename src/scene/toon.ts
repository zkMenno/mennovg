import * as THREE from 'three';

let cachedGradient: THREE.DataTexture | null = null;

/**
 * Shared shading ramp for MeshToonMaterial. A soft, linearly-filtered ramp with a
 * warm shadow end gives a painted, higher-fidelity look instead of hard cel bands.
 */
export function getToonGradient(): THREE.DataTexture {
  if (cachedGradient) return cachedGradient;

  // Warm shadow -> soft mid-tones -> sunlit, sampled smoothly.
  const colors = new Uint8Array([
    120, 108, 112, 255,
    146, 136, 138, 255,
    176, 168, 166, 255,
    204, 198, 192, 255,
    226, 222, 214, 255,
    242, 239, 232, 255,
    252, 250, 244, 255,
    255, 254, 250, 255,
  ]);

  const texture = new THREE.DataTexture(colors, 8, 1, THREE.RGBAFormat);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  cachedGradient = texture;
  return texture;
}

/** Outline colour: a soft warm brown rather than near-black ink, for a less cartoony look. */
export const INK_OUTLINE = '#6e5643';
