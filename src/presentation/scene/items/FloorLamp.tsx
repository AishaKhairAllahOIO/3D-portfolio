import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Lightbulb } from '@phosphor-icons/react'
import type { MeshStandardMaterial, PointLight } from 'three'
import { Gold, Pastel } from '../Pastel'
import { C } from '../palette'
import { Pressable } from '../Pressable'
import { lampGlow, useLightState } from '../useLightState'
import { useUiStore } from '../../state/uiStore'

/** Slim gold floor lamp with an opal globe. Press it to switch all the lamps. */
export function FloorLamp() {
  const state = useLightState()
  const toggle = useUiStore((s) => s.toggleLamps)
  const globe = useRef<MeshStandardMaterial>(null)
  const light = useRef<PointLight>(null)
  useFrame(() => {
    const g = lampGlow(state.current)
    if (globe.current) globe.current.emissiveIntensity = 0.05 + g * 1.1
    if (light.current) light.current.intensity = g * 1.3
  })
  return (
    <Pressable action="lamp" icon={Lightbulb} onActivate={toggle} tagOffset={[0, 2.2, 0]}>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.18, 0.2, 0.04, 32]} />
        <Pastel color={C.charcoal} roughness={0.5} />
      </mesh>
      <mesh position={[0, 0.8, 0]}>
        <cylinderGeometry args={[0.014, 0.014, 1.56, 12]} />
        <Gold />
      </mesh>
      <mesh position={[0, 1.78, 0]}>
        <sphereGeometry args={[0.24, 32, 32]} />
        <meshStandardMaterial ref={globe} color="#fff6ea" emissive="#ffd9a8" emissiveIntensity={0.35} roughness={0.5} />
      </mesh>
      <pointLight ref={light} position={[0, 1.78, 0.1]} color="#ffd2a0" distance={5} decay={2} />
    </Pressable>
  )
}
