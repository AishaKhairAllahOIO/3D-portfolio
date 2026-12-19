import { Gold, Pastel } from '../Pastel'
import { C } from '../palette'

export function SideTable() {
  return (
    <group>
      <mesh position={[0, 0.02, 0]}>
        <cylinderGeometry args={[0.2, 0.22, 0.04, 32]} />
        <Gold />
      </mesh>
      <mesh position={[0, 0.3, 0]}>
        <cylinderGeometry args={[0.02, 0.02, 0.56, 16]} />
        <Gold />
      </mesh>
      <mesh position={[0, 0.6, 0]}>
        <cylinderGeometry args={[0.32, 0.32, 0.04, 40]} />
        <Pastel color={C.marble} roughness={0.25} />
      </mesh>
    </group>
  )
}
