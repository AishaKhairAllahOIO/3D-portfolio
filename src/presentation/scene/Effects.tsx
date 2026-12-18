import { useEffect, useState } from 'react'
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'

const isSmall = () => window.innerWidth < 820

/**
 * What makes it look photographed rather than rendered:
 * ambient occlusion, bloom, tone mapping and a vignette.
 *
 * Mobile strategy (< 820 px):
 *  - N8AO, Bloom, Vignette and SMAA are all skipped.
 *  - Only ToneMapping remains so the colours still look correct.
 *  - resolutionScale is 1.0 (no scaling overhead since there is only one cheap pass).
 *
 * Desktop:
 *  - resolutionScale 0.65 (down from 0.75) cuts postprocessing fill-rate by ~57% on
 *    retina displays — the main source of GPU glitches on 2× screens.
 *  - N8AO runs at halfRes + quality "low" to halve its own cost.
 *  - Bloom luminanceThreshold raised to 1.15 so only truly bright emissives trigger it,
 *    reducing overdraw on the whole scene.
 */
export function Effects() {
  const [small, setSmall] = useState(isSmall)
  useEffect(() => {
    const apply = () => setSmall(isSmall())
    window.addEventListener('resize', apply)
    return () => window.removeEventListener('resize', apply)
  }, [])
  return (
    <EffectComposer multisampling={0} enableNormalPass={false} resolutionScale={small ? 1 : 0.65}>
      {!small && <N8AO aoRadius={0.45} distanceFalloff={1.0} intensity={1.8} halfRes quality="low" />}
      {!small && <Bloom mipmapBlur intensity={0.45} luminanceThreshold={1.15} luminanceSmoothing={0.3} />}
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      {!small && <Vignette offset={0.35} darkness={0.4} />}
      {!small && <SMAA />}
    </EffectComposer>
  )
}
