import { Pastel } from '../Pastel'
import { C } from '../palette'

const LEAVES = Array.from({ length: 9 }, (_, i) => {
  const a = (i / 9) * Math.PI * 2
  return { a, tilt: 0.35 + (i % 3) * 0.18, h: 0.16 + (i % 4) * 0.035, color: i % 2 ? C.leaf : C.leafDark }
})

/** Small potted plant. `scale` makes it bigger for the floor. */
export function Plant({ pot = C.terracotta, scale = 1 }: { pot?: string; scale?: number }) {
  return (
    <group scale={scale}>
      <mesh position={[0, 0.07, 0]}>
        <cylinderGeometry args={[0.1, 0.075, 0.14, 24]} />
        <Pastel color={pot} />
      </mesh>
      <mesh position={[0, 0.142, 0]}>
        <cylinderGeometry args={[0.105, 0.105, 0.016, 24]} />
        <Pastel color={C.cream} />
      </mesh>
      {LEAVES.map((l, i) => (
        <group key={i} position={[0, 0.15, 0]} rotation={[0, l.a, 0]}>
          <mesh position={[0.04, l.h * 0.6, 0]} rotation={[0, 0, -l.tilt]} scale={[0.5, 1, 0.22]}>
            <sphereGeometry args={[l.h * 0.55, 14, 14]} />
            <Pastel color={l.color} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
