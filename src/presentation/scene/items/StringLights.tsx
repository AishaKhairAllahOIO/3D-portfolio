import { useMemo } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { lampGlow, useLightState } from '../useLightState'

/** A garland of little warm bulbs that sags between two points on the wall. */
export function StringLights({ from, to, count = 9, sag = 0.22 }: { from: [number, number, number]; to: [number, number, number]; count?: number; sag?: number }) {
  const state = useLightState()
  const material = useMemo(() => new THREE.MeshStandardMaterial({ color: '#fff3dc', emissive: new THREE.Color('#ffd79a'), emissiveIntensity: 0.4, roughness: 0.4 }), [])
  const points = useMemo(
    () =>
      Array.from({ length: count }, (_, i) => {
        const t = i / (count - 1)
        return new THREE.Vector3(THREE.MathUtils.lerp(from[0], to[0], t), THREE.MathUtils.lerp(from[1], to[1], t) - Math.sin(t * Math.PI) * sag, THREE.MathUtils.lerp(from[2], to[2], t))
      }),
    [from, to, count, sag],
  )
  const wire = useMemo(() => {
    const fine = Array.from({ length: 40 }, (_, i) => {
      const t = i / 39
      return new THREE.Vector3(THREE.MathUtils.lerp(from[0], to[0], t), THREE.MathUtils.lerp(from[1], to[1], t) - Math.sin(t * Math.PI) * sag, THREE.MathUtils.lerp(from[2], to[2], t))
    })
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(fine), 40, 0.004, 5)
  }, [from, to, sag])
  useFrame(() => {
    material.emissiveIntensity = 0.1 + lampGlow(state.current) * 1.4
  })
  return (
    <group>
      <mesh geometry={wire} userData={{ keepShadows: true }}>
        <meshStandardMaterial color="#b89a6a" />
      </mesh>
      {points.map((p, i) => (
        <mesh key={i} position={p} material={material} userData={{ keepShadows: true }}>
          <sphereGeometry args={[0.032, 12, 12]} />
        </mesh>
      ))}
    </group>
  )
}
