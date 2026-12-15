import { RoundedBox } from '@react-three/drei'
import { Gold, Pastel } from '../Pastel'
import { C } from '../palette'

/** Oak desk with slim gold legs and a drawer unit. Centred at x = 0, top surface at y = 1. */
export function Desk() {
  const legs: [number, number][] = [
    [-1.75, -0.6],
    [-1.75, 0.6],
    [1.75, -0.6],
    [1.75, 0.6],
  ]
  return (
    <group position={[0, 0, -1.85]}>
      <RoundedBox args={[3.7, 0.08, 1.45]} radius={0.035} smoothness={4} position={[0, 0.96, 0]}>
        <Pastel color={C.oak} roughness={0.7} />
      </RoundedBox>
      {legs.map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 0.46, z]} rotation={[0, 0, x > 0 ? -0.04 : 0.04]}>
          <cylinderGeometry args={[0.018, 0.014, 0.92, 16]} />
          <Gold />
        </mesh>
      ))}
      {/* cross bars */}
      {[-1.75, 1.75].map((x) => (
        <mesh key={x} position={[x, 0.78, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.012, 0.012, 1.2, 12]} />
          <Gold />
        </mesh>
      ))}
      {/* drawer unit */}
      <RoundedBox args={[0.95, 0.8, 1.25]} radius={0.04} smoothness={4} position={[1.2, 0.5, 0]}>
        <Pastel color={C.cream} />
      </RoundedBox>
      {[0.68, 0.32].map((y) => (
        <group key={y} position={[1.2, y, 0.64]}>
          <RoundedBox args={[0.82, 0.3, 0.02]} radius={0.015} smoothness={3}>
            <Pastel color={C.blush} />
          </RoundedBox>
          <mesh position={[0, 0.05, 0.02]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.01, 0.01, 0.22, 12]} />
            <Gold />
          </mesh>
        </group>
      ))}
    </group>
  )
}
