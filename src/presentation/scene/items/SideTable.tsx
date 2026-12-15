import { Gold, Pastel } from '../Pastel'
import { C } from '../palette'

/** Round marble side table with a gold stem, a little stack of books. */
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
      {[
        { y: 0.645, w: 0.26, color: C.sage },
        { y: 0.675, w: 0.23, color: C.blush },
        { y: 0.705, w: 0.2, color: C.lilac },
      ].map(({ y, w, color }, i) => (
        <mesh key={y} position={[-0.1, y, 0.02]} rotation={[0, 0.3 - i * 0.4, 0]}>
          <boxGeometry args={[w, 0.03, 0.18]} />
          <Pastel color={color} />
        </mesh>
      ))}
    </group>
  )
}
