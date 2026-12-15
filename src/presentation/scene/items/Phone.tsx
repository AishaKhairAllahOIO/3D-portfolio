import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import { makePhoneScreenTexture } from '../textures'

/** Phone lying flat with a pink case. */
export function Phone() {
  const screen = useMemo(makePhoneScreenTexture, [])
  return (
    <group>
      <RoundedBox args={[0.25, 0.03, 0.5]} radius={0.012} smoothness={4} position={[0, 0.015, 0]}>
        <meshStandardMaterial color="#e9c6bc" roughness={0.35} metalness={0.65} />
      </RoundedBox>
      <mesh position={[0, 0.0315, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.22, 0.46]} />
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
    </group>
  )
}
