import { Bloom, EffectComposer } from '@react-three/postprocessing';

/**
 * Half-res warm bloom (high tier only). Lives in its own chunk so the postprocessing library
 * loads after the first Studio frame instead of blocking it (T-036).
 */
export default function DeferredBloom({ evening }: { evening: boolean }) {
  return (
    <EffectComposer multisampling={0} resolutionScale={0.5}>
      <Bloom mipmapBlur luminanceThreshold={1.04} intensity={evening ? 0.54 : 0.34} radius={0.62} />
    </EffectComposer>
  );
}
