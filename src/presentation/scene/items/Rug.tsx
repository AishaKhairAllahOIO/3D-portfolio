import { Fuzzy } from '../Pastel'
import { C } from '../palette'

/** Round shaggy rug made of three stacked discs, with a little fringe round the edge. */
export function Rug() {
  return (
    <group>
      {[
        { r: 1.7, y: 0.012, color: C.boucle },
        { r: 1.35, y: 0.026, color: C.blush },
        { r: 0.95, y: 0.04, color: C.boucle },
      ].map(({ r, y, color }) => (
        <mesh key={r} position={[0, y, 0]}>
          <cylinderGeometry args={[r, r, 0.028, 96]} />
          <Fuzzy color={color} bump={1.4} />
        </mesh>
      ))}
      <mesh position={[0, 0.012, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[1.7, 0.016, 8, 120]} />
        <Fuzzy color={C.cream} bump={1.4} />
      </mesh>
    </group>
  )
}
