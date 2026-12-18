import { RoundedBox } from '@react-three/drei'
import { Gold, Pastel } from '../Pastel'
import { C } from '../palette'
import { ArtPrint } from './ArtPrint'

const TOP = 1 // the desk surface

/**
 * Only what a real desk needs: a desk mat under the laptop, a coaster under the mug and a framed photo.
 * World coordinates; the desk top is y = 1.
 */
export function DeskExtras() {
  return (
    <group>
      {/* desk mat with a stitched border */}
      <group position={[0, TOP + 0.003, -1.82]}>
        <RoundedBox args={[1.4, 0.006, 0.78]} radius={0.003} smoothness={3}>
          <Pastel color="#e2b5b6" roughness={0.95} />
        </RoundedBox>
        <RoundedBox args={[1.34, 0.0075, 0.72]} radius={0.003} smoothness={3}>
          <Pastel color="#f0cfcb" roughness={0.95} />
        </RoundedBox>
      </group>

      {/* coaster under the mug */}
      <group position={[-1.5, TOP + 0.004, -2.2]}>
        <mesh>
          <cylinderGeometry args={[0.075, 0.075, 0.008, 32]} />
          <Pastel color={C.cream} roughness={0.9} />
        </mesh>
        <mesh position={[0, 0.0045, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.065, 0.0025, 6, 40]} />
          <Gold />
        </mesh>
      </group>

      {/* a framed photo standing at the back */}
      <group position={[-1.05, TOP + 0.1, -2.36]} rotation={[-0.2, 0.12, 0]}>
        <ArtPrint w={0.17} h={0.2} kind="sunset" palette="rose" seed={21} />
        <mesh position={[0, -0.03, -0.03]} rotation={[0.45, 0, 0]}>
          <boxGeometry args={[0.012, 0.15, 0.006]} />
          <Gold />
        </mesh>
      </group>

    </group>
  )
}
