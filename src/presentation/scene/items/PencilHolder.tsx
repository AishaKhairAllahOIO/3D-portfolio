import { Pastel } from '../Pastel'
import { C } from '../palette'

const PENCILS = [
  { color: C.roseDeep, x: -0.03, z: 0.01, rx: 0.2, rz: -0.2, h: 0.2 },
  { color: C.gold, x: 0.03, z: -0.02, rx: -0.15, rz: 0.15, h: 0.22 },
  { color: C.sage, x: 0, z: 0.03, rx: 0.3, rz: 0.05, h: 0.19 },
  { color: C.terracotta, x: 0.01, z: -0.03, rx: -0.3, rz: -0.1, h: 0.21 },
]

export function PencilHolder() {
  return (
    <group>
      <mesh position={[0, 0.07, 0]}>
        <cylinderGeometry args={[0.065, 0.06, 0.14, 24]} />
        <Pastel color={C.terracotta} />
      </mesh>
      {PENCILS.map((p, i) => (
        <mesh key={i} position={[p.x, 0.17, p.z]} rotation={[p.rx, 0, p.rz]}>
          <cylinderGeometry args={[0.009, 0.009, p.h, 8]} />
          <Pastel color={p.color} />
        </mesh>
      ))}
    </group>
  )
}
