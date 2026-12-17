import { useEffect, useState } from 'react'
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'

const isSmall = () => window.innerWidth < 820

/**
 * What makes it look photographed rather than rendered:
 * ambient occlusion, bloom, tone mapping and a vignette.
 *
 * Mobile strategy (< 820 px):
 *  - N8AO, Bloom, Vignette and SMAA are all skipped. On tiled GPUs (Mali, Adreno)
 *    the mipmap-blur pyramid and multi-pass SMAA cost more than they're worth, and
 *    Vignette is a full-screen pass that mobile gains nothing from.
 *  - Only ToneMapping remains so the colours still look correct.
 *  - resolutionScale drops to 0.75 on desktop to cut postprocessing fill-rate
 *    by ~44% on retina displays. Mobile keeps 1.0 (no scaling overhead since
 *    there is only one cheap pass left).
 */
export function Effects() {
  const [small, setSmall] = useState(isSmall)
  useEffect(() => {
    const apply = () => setSmall(isSmall())
    window.addEventListener('resize', apply)
    return () => window.removeEventListener('resize', apply)
  }, [])
  return (
    <EffectComposer multisampling={0} enableNormalPass={false} resolutionScale={small ? 1 : 0.75}>
      {!small && <N8AO aoRadius={0.55} distanceFalloff={1.2} intensity={2.4} halfRes quality="medium" />}
      {!small && <Bloom mipmapBlur intensity={0.55} luminanceThreshold={1.05} luminanceSmoothing={0.25} />}
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      {!small && <Vignette offset={0.35} darkness={0.4} />}
      {!small && <SMAA />}
    </EffectComposer>
  )
}
