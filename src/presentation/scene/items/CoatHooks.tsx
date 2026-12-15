import { RoundedBox } from '@react-three/drei'
import { Fuzzy, Gold, Pastel } from '../Pastel'
import { C } from '../palette'

/** A wooden hook rail with a tote bag and a scarf. Local +z points out of the wall; origin at the middle of the rail. */
export function CoatHooks() {
  const hooks = [-0.25, 0, 0.25]
  return (
    <group>
      <RoundedBox args={[0.8, 0.12, 0.03]} radius={0.015} smoothness={3}>
        <Pastel color={C.oak} roughness={0.7} />
      </RoundedBox>
      {hooks.map((x) => (
        <group key={x} position={[x, 0, 0.015]}>
          <mesh position={[0, 0, 0.03]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.008, 0.008, 0.06, 10]} />
            <Gold />
          </mesh>
          <mesh position={[0, 0, 0.065]}>
            <sphereGeometry args={[0.018, 14, 14]} />
            <Gold />
          </mesh>
        </group>
      ))}
      {/* tote bag on the left hook */}
      <group position={[-0.25, -0.05, 0.075]}>
        <mesh position={[0, 0.03, 0]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.07, 0.007, 8, 24, Math.PI]} />
          <Pastel color={C.sand} />
        </mesh>
        <RoundedBox args={[0.3, 0.34, 0.09]} radius={0.03} smoothness={4} position={[0, -0.27, 0.0]}>
          <Fuzzy color={C.cream} bump={0.8} />
        </RoundedBox>
        <mesh position={[0, -0.26, 0.047]}>
          <circleGeometry args={[0.055, 24]} />
          <Pastel color={C.rose} />
        </mesh>
      </group>
      {/* scarf on the middle hook */}
      <group position={[0, -0.04, 0.075]} rotation={[0, 0, 0.02]}>
        <RoundedBox args={[0.1, 0.55, 0.035]} radius={0.015} smoothness={3} position={[0, -0.27, 0]}>
          <Fuzzy color={C.rose} bump={1.2} />
        </RoundedBox>
        <RoundedBox args={[0.1, 0.4, 0.03]} radius={0.015} smoothness={3} position={[0.04, -0.2, 0.025]} rotation={[0, 0, -0.08]}>
          <Fuzzy color={C.roseDeep} bump={1.2} />
        </RoundedBox>
      </group>
      {/* a little key on the right hook */}
      <group position={[0.25, -0.05, 0.075]}>
        <mesh position={[0, -0.06, 0]}>
          <torusGeometry args={[0.025, 0.004, 8, 20]} />
          <Gold />
        </mesh>
        <mesh position={[0, -0.14, 0]}>
          <boxGeometry args={[0.012, 0.1, 0.004]} />
          <Gold />
        </mesh>
      </group>
    </group>
  )
}
