import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import { Pastel } from '../Pastel'
import { C } from '../palette'
import { makeMagazineTexture } from '../textures'

/** A little stack of magazines. */
export function Magazines() {
  const cover = useMemo(() => makeMagazineTexture(C.blush), [])
  return (
    <group>
      {[
        { y: 0.02, color: C.sage, rot: 0.12 },
        { y: 0.06, color: C.sand, rot: -0.08 },
        { y: 0.1, color: C.blush, rot: 0.04 },
      ].map(({ y, color, rot }) => (
        <RoundedBox key={y} args={[0.58, 0.035, 0.78]} radius={0.008} position={[0, y, 0]} rotation={[0, rot, 0]}>
          <Pastel color={color} />
        </RoundedBox>
      ))}
      {/* cover of the top one */}
      <mesh position={[0, 0.1185, 0]} rotation={[-Math.PI / 2, 0, 0.04]}>
        <planeGeometry args={[0.54, 0.74]} />
        <meshStandardMaterial map={cover} roughness={0.7} />
      </mesh>
    </group>
  )
}
