import { useMemo } from 'react'
import { Fuzzy, Pastel } from '../Pastel'
import { C } from '../palette'

/** A macrame wall hanging: a wooden dowel, a woven panel and a long fringe. Local +z points out of the wall; origin at the top of the dowel. */
export function WallHanging() {
  const strands = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => {
        const t = i / 25
        const len = 0.28 + Math.abs(Math.sin(i * 1.7)) * 0.1 + (1 - Math.abs(t - 0.5) * 2) * 0.12
        return { x: (t - 0.5) * 0.66, len }
      }),
    [],
  )
  return (
    <group>
      {/* dowel and cords up to a nail */}
      <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0.04]}>
        <cylinderGeometry args={[0.014, 0.014, 0.96, 12]} />
        <Pastel color={C.oakDark} roughness={0.7} />
      </mesh>
      {[-0.48, 0.48].map((x) => (
        <mesh key={x} position={[x, 0, 0.04]}>
          <sphereGeometry args={[0.02, 12, 12]} />
          <Pastel color={C.oakDark} />
        </mesh>
      ))}
      <mesh position={[-0.24, 0.13, 0.04]} rotation={[0, 0, 0.5]}>
        <cylinderGeometry args={[0.003, 0.003, 0.3, 5]} />
        <Pastel color={C.cream} />
      </mesh>
      <mesh position={[0.24, 0.13, 0.04]} rotation={[0, 0, -0.5]}>
        <cylinderGeometry args={[0.003, 0.003, 0.3, 5]} />
        <Pastel color={C.cream} />
      </mesh>
      {/* woven panel with rope-like rows */}
      <group position={[0, -0.2, 0.04]}>
        <mesh>
          <boxGeometry args={[0.76, 0.34, 0.02]} />
          <Fuzzy color={C.boucle} bump={1.4} />
        </mesh>
        {[-0.12, -0.04, 0.04, 0.12].map((y) => (
          <mesh key={y} position={[0, y, 0.013]}>
            <boxGeometry args={[0.72, 0.03, 0.01]} />
            <Fuzzy color={y > 0 ? C.blush : C.cream} bump={1.4} />
          </mesh>
        ))}
        {[-0.22, 0, 0.22].map((x) => (
          <mesh key={x} position={[x, 0.0, 0.02]} rotation={[0, 0, Math.PI / 4]}>
            <boxGeometry args={[0.06, 0.06, 0.01]} />
            <Pastel color={C.sage} roughness={1} />
          </mesh>
        ))}
      </group>
      {/* fringe */}
      {strands.map((s, i) => (
        <mesh key={i} position={[s.x, -0.37 - s.len / 2, 0.045]}>
          <cylinderGeometry args={[0.0045, 0.0045, s.len, 5]} />
          <Pastel color={C.cream} roughness={1} />
        </mesh>
      ))}
      {[-0.2, 0, 0.2].map((x, i) => (
        <mesh key={x} position={[x, -0.37 - (0.2 + i * 0.05), 0.05]}>
          <sphereGeometry args={[0.022, 12, 12]} />
          <Pastel color={C.terracotta} />
        </mesh>
      ))}
    </group>
  )
}
