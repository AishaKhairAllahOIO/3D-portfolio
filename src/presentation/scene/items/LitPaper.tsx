import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { MeshBasicMaterial, Texture } from 'three'
import { useLightState } from '../useLightState'





export function LitPaper({ map, width, height, position }: { map: Texture; width: number; height: number; position: [number, number, number] }) {
  const mat = useRef<MeshBasicMaterial>(null)
  const light = useLightState()
  useFrame(() => {
    if (!mat.current) return
    const { daylight, lamps } = light.current
    const k = 0.62 + 0.38 * Math.max(daylight, lamps * 0.5)
    mat.current.color.setRGB(k, k * 0.985, k * 0.97)
  })
  return (
    <mesh position={position}>
      <planeGeometry args={[width, height]} />
      <meshBasicMaterial ref={mat} map={map} />
    </mesh>
  )
}
