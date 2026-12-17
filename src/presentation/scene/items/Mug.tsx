import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Mesh } from 'three'
import { Pastel } from '../Pastel'
import { C } from '../palette'

const PUFFS = 3

/** Coffee mug with rising steam. */
export function Mug() {
  const puffs = useRef<(Mesh | null)[]>([])
  useFrame(({ clock }) => {
    puffs.current.forEach((p, i) => {
      if (!p) return
      const t = (clock.elapsedTime * 0.25 + i / PUFFS) % 1
      p.position.set(Math.sin(t * 6 + i) * 0.03, 0.2 + t * 0.3, 0)
      p.scale.setScalar(0.5 + t)
      ;(p.material as { opacity: number }).opacity = 0.35 * (1 - t)
    })
  })
  return (
    <group>
      <mesh position={[0, 0.08, 0]}>
        <cylinderGeometry args={[0.095, 0.08, 0.16, 28]} />
        <Pastel color={C.cream} />
      </mesh>
      <mesh position={[0, 0.07, 0]}>
        <cylinderGeometry args={[0.097, 0.082, 0.04, 28]} />
        <Pastel color={C.sage} />
      </mesh>
      <mesh position={[0, 0.155, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <circleGeometry args={[0.08, 28]} />
        <Pastel color="#a8745a" />
      </mesh>
      <mesh position={[0.105, 0.085, 0]}>
        <torusGeometry args={[0.045, 0.014, 12, 24]} />
        <Pastel color={C.cream} />
      </mesh>
      {Array.from({ length: PUFFS }, (_, i) => (
        // Steam puffs are transparent and tiny — no shadow contribution.
        <mesh key={i} ref={(el) => void (puffs.current[i] = el)} userData={{ noShadow: true }}>
          <sphereGeometry args={[0.04, 12, 12]} />
          <meshBasicMaterial color="#ffffff" transparent opacity={0.3} depthWrite={false} />
        </mesh>
      ))}
    </group>
  )
}
