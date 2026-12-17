import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh, PointLight } from 'three'
import { Pastel } from '../Pastel'
import { C } from '../palette'

/** Candle in a lavender jar, with a flickering flame and a warm light. */
export function Candle() {
  const flame = useRef<Mesh>(null)
  const light = useRef<PointLight>(null)
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const flicker = 1 + Math.sin(t * 11) * 0.06 + Math.sin(t * 23) * 0.04
    flame.current?.scale.set(0.8 * flicker, 1.3 * flicker, 0.8 * flicker)
    if (light.current) light.current.intensity = 0.45 * flicker
  })
  return (
    <group>
      <mesh position={[0, 0.07, 0]}>
        <cylinderGeometry args={[0.085, 0.085, 0.14, 28]} />
        <Pastel color={C.sage} transparent opacity={0.9} />
      </mesh>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.07, 0.07, 0.04, 28]} />
        <Pastel color={C.cream} />
      </mesh>
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.004, 0.004, 0.035, 8]} />
        <Pastel color="#4a3a3a" />
      </mesh>
      {/* flame: tiny sphere, never casts a useful shadow */}
      <mesh ref={flame} position={[0, 0.2, 0]} userData={{ noShadow: true }}>
        <sphereGeometry args={[0.022, 16, 16]} />
        <meshBasicMaterial color="#ffd27a" toneMapped={false} />
      </mesh>
      <pointLight ref={light} position={[0, 0.24, 0.05]} color="#ffb870" distance={1.6} decay={2} />
    </group>
  )
}
