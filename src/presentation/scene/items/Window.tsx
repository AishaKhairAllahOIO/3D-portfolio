import { useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { Pastel } from '../Pastel'
import { C } from '../palette'
import { archFrameShape, archShape, extrudeSettings } from '../shapes'
import { useLightState } from '../useLightState'
import { Gold } from '../Pastel'

const DAY_SKY = new THREE.Color('#d8ecf5')
const NIGHT_SKY = new THREE.Color('#2a2360')
const W = 1.25
const H = 1.9
/** Height of the point where the arch starts to curve. */
const SHOULDER = H - W / 2

/** Arched window with sheer curtains. The sky fades between day and night. Local +z points into the room. */
export function Window() {
  const state = useLightState()
  const fabric = useRef<THREE.Group>(null)
  const sky = useRef<THREE.MeshBasicMaterial>(null)
  const sun = useRef<THREE.Mesh>(null)
  const moon = useRef<THREE.Mesh>(null)
  const starMats = useRef<(THREE.MeshBasicMaterial | null)[]>([])

  const glass = useMemo(() => new THREE.ShapeGeometry(archShape(W - 0.1, H - 0.05), 48), [])
  const frame = useMemo(() => new THREE.ExtrudeGeometry(archFrameShape(W, H, 0.06), extrudeSettings(0.05, 0.25)), [])
  const starPoints = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        x: (((i * 37) % 100) / 100 - 0.5) * 0.9,
        y: 0.3 + (((i * 61) % 100) / 100) * 1.3,
      })),
    [],
  )

  useFrame(() => {
    const { night: n, blind } = state.current
    // the blind rolls down from the shoulder of the arch
    fabric.current?.scale.setScalar(1)
    fabric.current?.scale.set(1, Math.max(0.04, 1 - blind), 1)
    sky.current?.color.lerpColors(DAY_SKY, NIGHT_SKY, n)
    sun.current?.scale.setScalar(Math.max(0.001, 1 - n))
    moon.current?.scale.setScalar(Math.max(0.001, n))
    // every star fades with the night, not just the first one
    for (const m of starMats.current) if (m) m.opacity = n
  })

  return (
    <group>
      {/* sky */}
      <mesh geometry={glass} position={[0, 0.04, 0.01]}>
        <meshBasicMaterial ref={sky} color={DAY_SKY} toneMapped={false} />
      </mesh>
      <mesh ref={sun} position={[0.2, 1.1, 0.02]}>
        <circleGeometry args={[0.16, 32]} />
        <meshBasicMaterial color="#fff0b8" toneMapped={false} />
      </mesh>
      <mesh ref={moon} position={[0.2, 1.1, 0.02]}>
        <circleGeometry args={[0.14, 32]} />
        <meshBasicMaterial color="#fff6dc" toneMapped={false} />
      </mesh>
      {starPoints.map((s, i) => (
        <mesh key={i} position={[s.x, s.y, 0.02]}>
          <circleGeometry args={[0.012 + (i % 3) * 0.006, 8]} />
          <meshBasicMaterial ref={(m) => { starMats.current[i] = m }} color="#ffffff" transparent opacity={0} toneMapped={false} />
        </mesh>
      ))}

      {/* frame and a single cross bar */}
      <mesh geometry={frame}>
        <Pastel color={C.trim} />
      </mesh>
      <mesh position={[0, 0.7, 0.03]}>
        <boxGeometry args={[W - 0.1, 0.035, 0.04]} />
        <Pastel color={C.trim} />
      </mesh>
      <mesh position={[0, 0.95, 0.03]}>
        <boxGeometry args={[0.035, H - 0.1, 0.04]} />
        <Pastel color={C.trim} />
      </mesh>

      {/* sill with a small plant */}
      <mesh position={[0, -0.02, 0.1]}>
        <boxGeometry args={[1.5, 0.05, 0.24]} />
        <Pastel color={C.trim} />
      </mesh>

      {/* roller blind: hangs from a roller at the shoulder of the arch */}
      <group position={[0, SHOULDER, 0.09]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.035, 0.035, W - 0.06, 20]} />
          <Pastel color={C.cream} />
        </mesh>
        <group ref={fabric}>
          <mesh position={[0, -SHOULDER / 2, 0.012]}>
            <boxGeometry args={[W - 0.08, SHOULDER, 0.012]} />
            <meshStandardMaterial color="#fbf1e8" roughness={1} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[0, -SHOULDER + 0.02, 0.02]}>
            <boxGeometry args={[W - 0.06, 0.04, 0.03]} />
            <Gold />
          </mesh>
        </group>
      </group>

      {/* sheer curtains + gold rod */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.85, 0.95, 0.14]}>
          {Array.from({ length: 6 }, (_, i) => (
            <mesh key={i} position={[(i - 2.5) * 0.07, 0, (i % 2) * 0.03]}>
              <boxGeometry args={[0.07, 2.05, 0.02]} />
              <meshStandardMaterial color="#fff7f0" transparent opacity={0.7} roughness={1} depthWrite={false} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 2.0, 0.16]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.014, 0.014, 2.3, 12]} />
        <Gold />
      </mesh>
      {[-1.15, 1.15].map((x) => (
        <mesh key={x} position={[x, 2.0, 0.16]}>
          <sphereGeometry args={[0.03, 12, 12]} />
          <Gold />
        </mesh>
      ))}
    </group>
  )
}
