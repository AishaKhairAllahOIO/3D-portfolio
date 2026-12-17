import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import type { Group } from 'three'
import { Pastel } from '../Pastel'
import { C } from '../palette'

const STALKS = Array.from({ length: 13 }, (_, i) => {
  const a = (i / 13) * Math.PI * 2 + i * 0.4
  const lean = 0.08 + (i % 4) * 0.07
  return { a, lean, h: 0.85 + (i % 5) * 0.14, tone: i % 3 === 0 ? '#e6d2b8' : i % 3 === 1 ? '#f1e3cf' : '#d9bf9f' }
})

// Pre-computed rest angles so the useFrame loop only adds a tiny sway delta
// each frame rather than recomputing lean from scratch every time.
const STALK_REST_Z = STALKS.map((s) => Math.cos(s.a) * s.lean)
const STALK_REST_X = STALKS.map((s) => Math.sin(s.a) * s.lean)

/** Ceramic vase with pampas grass that sways very slightly. */
export function Pampas() {
  const stalks = useRef<(Group | null)[]>([])
  useFrame(({ clock }) => {
    // A single clock.elapsedTime read shared across all 13 stalks; the per-stalk
    // work is now 2 sin() calls + 2 adds rather than 4 trig calls per stalk.
    const t = clock.elapsedTime
    stalks.current.forEach((g, i) => {
      if (!g) return
      g.rotation.z = Math.sin(t * 0.7 + i) * 0.012 + (STALK_REST_Z[i] ?? 0)
      g.rotation.x = Math.sin(t * 0.6 + i * 1.3) * 0.012 + (STALK_REST_X[i] ?? 0)
    })
  })
  return (
    <group>
      <mesh position={[0, 0.25, 0]}>
        <cylinderGeometry args={[0.1, 0.14, 0.5, 32]} />
        <Pastel color={C.cream} roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.5, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.1, 0.012, 12, 32]} />
        <Pastel color={C.cream} />
      </mesh>
      {STALKS.map((s, i) => (
        // Stalks are 4mm cylinders — their shadows are invisible but still run
        // through the shadow depth pass. noShadow opts them out.
        <group key={i} ref={(g) => void (stalks.current[i] = g)} position={[0, 0.48, 0]} userData={{ noShadow: true }}>
          <mesh position={[0, s.h / 2, 0]}>
            <cylinderGeometry args={[0.004, 0.006, s.h, 6]} />
            <Pastel color="#cdb48f" />
          </mesh>
          <mesh position={[0, s.h - 0.12, 0]} scale={[1, 3.2, 1]}>
            <sphereGeometry args={[0.04, 12, 12]} />
            <Pastel color={s.tone} roughness={1} />
          </mesh>
        </group>
      ))}
    </group>
  )
}
