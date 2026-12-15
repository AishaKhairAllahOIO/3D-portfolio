import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { MeshStandardMaterial, PointLight } from 'three'
import { Gold, Pastel } from '../Pastel'
import { C } from '../palette'
import { lampGlow, useLightState } from '../useLightState'

/** Hanging pendant lamp with an opal globe. Origin: the ceiling. It lights up when the room gets dark. */
export function CeilingLight({ drop = 0.85 }: { drop?: number }) {
  const state = useLightState()
  const globe = useRef<MeshStandardMaterial>(null)
  const light = useRef<PointLight>(null)
  useFrame(() => {
    // the lamp fades up and down smoothly with the room (no flicker)
    const g = lampGlow(state.current)
    if (globe.current) globe.current.emissiveIntensity = 0.05 + g * 1.2
    if (light.current) light.current.intensity = g * 2.1
  })
  return (
    <group>
      <mesh position={[0, -0.02, 0]}>
        <cylinderGeometry args={[0.09, 0.11, 0.04, 24]} />
        <Gold />
      </mesh>
      <mesh position={[0, -drop / 2, 0]}>
        <cylinderGeometry args={[0.005, 0.005, drop, 6]} />
        <Pastel color={C.charcoal} />
      </mesh>
      <mesh position={[0, -drop - 0.03, 0]}>
        <cylinderGeometry args={[0.04, 0.05, 0.08, 16]} />
        <Gold />
      </mesh>
      <mesh position={[0, -drop - 0.24, 0]}>
        <sphereGeometry args={[0.24, 32, 32]} />
        <meshStandardMaterial ref={globe} color="#fff6ea" emissive="#ffd9a8" emissiveIntensity={0.1} roughness={0.5} />
      </mesh>
      <pointLight ref={light} position={[0, -drop - 0.24, 0]} color="#ffd2a0" distance={9} decay={2} />
    </group>
  )
}
