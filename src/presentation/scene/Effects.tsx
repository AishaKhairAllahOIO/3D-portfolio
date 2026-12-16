import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'

/**
 * What makes it look photographed rather than rendered:
 * contact shadows in corners and under furniture (ambient occlusion), a soft glow round bright lights,
 * gentle tone mapping and a light vignette. The heavy part is skipped on small screens.
 *
 * This module is loaded through a dynamic import (React.lazy in Scene.tsx) so the whole
 * postprocessing stack stays out of the initial bundle and off the first-paint critical path.
 */
export function Effects() {
  const small = window.innerWidth < 820
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      {!small && <N8AO aoRadius={0.55} distanceFalloff={1.2} intensity={2.4} halfRes quality="medium" />}
      <Bloom mipmapBlur intensity={0.55} luminanceThreshold={1.05} luminanceSmoothing={0.25} />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <Vignette offset={0.35} darkness={0.4} />
      <SMAA />
    </EffectComposer>
  )
}
