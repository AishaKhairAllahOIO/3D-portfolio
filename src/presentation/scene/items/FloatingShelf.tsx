import { RoundedBox } from '@react-three/drei'
import { Gold, Pastel } from '../Pastel'
import { C } from '../palette'
import { Candle } from './Candle'

/** A little wall shelf with books, a candle and a ceramic vase. Local +z points out of the wall; origin at the top of the board. */
export function FloatingShelf({ width = 1.0 }: { width?: number }) {
  const books = [
    { w: 0.04, h: 0.2, c: C.sage },
    { w: 0.05, h: 0.24, c: C.rose },
    { w: 0.035, h: 0.19, c: C.sand },
    { w: 0.045, h: 0.22, c: C.lilac },
  ]
  let at = -width / 2 + 0.08
  return (
    <group>
      <RoundedBox args={[width, 0.035, 0.2]} radius={0.01} smoothness={3} position={[0, -0.0175, 0.1]}>
        <Pastel color={C.oak} roughness={0.7} />
      </RoundedBox>
      {[-width / 2 + 0.12, width / 2 - 0.12].map((x) => (
        <mesh key={x} position={[x, -0.07, 0.045]}>
          <boxGeometry args={[0.014, 0.08, 0.09]} />
          <Gold />
        </mesh>
      ))}
      {/* books standing, with one leaning */}
      {books.map((b, i) => {
        const x = at + b.w / 2
        at += b.w + 0.004
        return (
          <mesh key={i} position={[x, b.h / 2, 0.1]} rotation={[0, 0, i === 3 ? -0.18 : 0]}>
            <boxGeometry args={[b.w, b.h, 0.14]} />
            <Pastel color={b.c} />
          </mesh>
        )
      })}
      {/* ceramic vase with dried stems */}
      <group position={[0.12, 0, 0.1]}>
        <mesh position={[0, 0.07, 0]}>
          <sphereGeometry args={[0.07, 24, 18]} />
          <Pastel color={C.cream} roughness={0.45} />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.022, 0.03, 0.07, 16]} />
          <Pastel color={C.cream} roughness={0.45} />
        </mesh>
        {[-0.35, 0, 0.3].map((a, i) => (
          <mesh key={i} position={[Math.sin(a) * 0.08, 0.27, 0]} rotation={[0, 0, -a]}>
            <cylinderGeometry args={[0.003, 0.003, 0.22 + i * 0.03, 5]} />
            <Pastel color={C.sand} />
          </mesh>
        ))}
        {[-0.35, 0, 0.3].map((a, i) => (
          <mesh key={i} position={[Math.sin(a) * 0.17, 0.37 + i * 0.015, 0]}>
            <sphereGeometry args={[0.022, 10, 10]} />
            <Pastel color={C.terracotta} />
          </mesh>
        ))}
      </group>
      <group position={[width / 2 - 0.12, 0, 0.1]} scale={0.8}>
        <Candle />
      </group>
    </group>
  )
}
