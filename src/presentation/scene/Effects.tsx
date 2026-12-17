import { useEffect, useState } from 'react'
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'

const isSmall = () => window.innerWidth < 820

/**
 * What makes it look photographed rather than rendered:
 * contact shadows in corners and under furniture (ambient occlusion), a soft glow round bright lights,
 * gentle tone mapping and a light vignette. The heavy part is skipped on small screens,
 * and it follows the window across the small-screen breakpoint instead of freezing
 * whatever the width happened to be at mount.
 *
 * This module is loaded through a dynamic import (React.lazy in Scene.tsx) so the whole
 * postprocessing stack stays out of the initial bundle and off the first-paint critical path.
 */
export function Effects() {
  const [small, setSmall] = useState(isSmall)
  useEffect(() => {
    const apply = () => setSmall(isSmall())
    window.addEventListener('resize', apply)
    return () => window.removeEventListener('resize', apply)
  }, [])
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
