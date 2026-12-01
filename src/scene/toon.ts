import * as THREE from 'three';

let cachedGradient: THREE.DataTexture | null = null;

/**
 * Shared 4-band cel-shading gradient map for Studio Ghibli / storybook MeshToonMaterial.
 * Uses NearestFilter for crisp, painterly shadow steps instead of smooth plastic gradients.
 */
export function getToonGradient(): THREE.DataTexture {
  if (cachedGradient) return cachedGradient;

  // 4 stepped luminance bands (warm shadow -> mid shadow -> lit -> bright sunlit)
  const colors = new Uint8Array([
    132, 122, 118, 255,
    182, 174, 168, 255,
    228, 224, 218, 255,
    255, 253, 248, 255,
  ]);

  const texture = new THREE.DataTexture(colors, 4, 1, THREE.RGBAFormat);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;
  cachedGradient = texture;
  return texture;
}

export const INK_OUTLINE = '#3c2d22';
