import { useMemo, useRef } from 'react'
import * as THREE from 'three'
import { Macbook } from 'rigged-macbook-3d'
import { makeLaptopScreenTexture } from '../textures'
import { useUiStore } from '../../state/uiStore'

export function Laptop() {
  const section = useUiStore((s) => s.section)
  const screen = useMemo(makeLaptopScreenTexture, [])
  const openRef = useRef(section === 'projects' ? 0.72 : 0)
  const lastTimeRef = useRef(performance.now())

  return (
    <group scale={0.28} rotation={[0, 0, 0]} position={[0, 0.01, 0]}>
      <Macbook
        screen={screen}
        modelSrc={`${import.meta.env.BASE_URL}models/macbook-rigged.glb`}
        frameDriver={() => {
          const now = performance.now()
          const delta = Math.min((now - lastTimeRef.current) / 1000, 0.1)
          lastTimeRef.current = now
          const target = section === 'projects' ? 0.72 : 0
          openRef.current = THREE.MathUtils.damp(openRef.current, target, 3.2, delta)
          return {
            open: openRef.current,
            brightness: openRef.current > 0.05 ? 1 : 0,
          }
        }}
      />
    </group>
  )
}
