import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { makeSunPatchTexture } from '../textures'
import { useLightState } from '../useLightState'

/** Sunlight from the window falling on the floor. It fades with the blind and at night. */
export function SunPatch() {
  const state = useLightState()
  const map = useMemo(makeSunPatchTexture, [])
  const mat = useRef<THREE.MeshBasicMaterial>(null)
  useFrame(() => {
    if (mat.current) mat.current.opacity = state.current.daylight * 0.55
  })
  return (
    <mesh position={[-2.2, 0.014, 0.75]} rotation={[-Math.PI / 2, 0, -Math.PI / 2 + 0.12]} userData={{ keepShadows: true }}>
      <planeGeometry args={[1.5, 2.6]} />
      <meshBasicMaterial ref={mat} map={map} transparent opacity={0.5} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
    </mesh>
  )
}
