import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { lampGlow, useLightState } from '../useLightState'

/** A soft neon heart sign. It glows brighter at night. */
export function NeonHeart({ size = 0.45 }: { size?: number }) {
  const state = useLightState()
  const mat = useRef<THREE.MeshStandardMaterial>(null)
  const light = useRef<THREE.PointLight>(null)
  const tube = useMemo(() => {
    const k = size / 2
    const pts: THREE.Vector3[] = []
    for (let i = 0; i <= 60; i++) {
      const t = (i / 60) * Math.PI * 2
      const x = 16 * Math.pow(Math.sin(t), 3)
      const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t)
      pts.push(new THREE.Vector3((x / 17) * k, (y / 17) * k, 0))
    }
    // 80 tubular segments is indistinguishable from 160 at this 45cm scale,
    // and halves the vertex count (~1 600 → ~800 triangles).
    return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, true), 80, 0.012, 8, true)
  }, [size])
  useFrame(() => {
    const g = lampGlow(state.current)
    if (mat.current) mat.current.emissiveIntensity = 0.15 + 3.0 * g / 1.87
    if (light.current) light.current.intensity = 0.05 + 1.0 * g / 1.87
  })
  return (
    <group>
      <mesh geometry={tube}>
        <meshStandardMaterial ref={mat} color="#ffd6e0" emissive="#ff8fb0" emissiveIntensity={1} toneMapped={false} />
      </mesh>
      <pointLight ref={light} position={[0, 0, 0.4]} color="#ff9ab8" distance={3} decay={2} />
    </group>
  )
}
