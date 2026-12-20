import { useEffect, useState } from 'react'
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'

const isSmall = () => window.innerWidth < 820


export function Effects({ performanceMode = false }: { performanceMode?: boolean }) {
  const [small, setSmall] = useState(isSmall)
  const lightweight = small || performanceMode
  useEffect(() => {
    const apply = () => setSmall(isSmall())
    window.addEventListener('resize', apply)
    return () => window.removeEventListener('resize', apply)
  }, [])
  return (
    <EffectComposer multisampling={0} enableNormalPass={false} resolutionScale={small ? 1 : 0.65}>
      {!lightweight && <N8AO aoRadius={0.45} distanceFalloff={1.0} intensity={1.8} halfRes quality="low" />}
      {!lightweight && <Bloom mipmapBlur intensity={0.45} luminanceThreshold={1.15} luminanceSmoothing={0.3} />}
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      {!lightweight && <Vignette offset={0.35} darkness={0.4} />}
      {!lightweight && <SMAA />}
    </EffectComposer>
  )
}
