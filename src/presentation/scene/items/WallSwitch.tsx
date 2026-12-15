import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { Lightbulb, LightbulbFilament } from '@phosphor-icons/react'
import { MathUtils, type Group, type Mesh, type MeshBasicMaterial } from 'three'
import { Pastel } from '../Pastel'
import { C } from '../palette'
import { Pressable } from '../Pressable'
import { playClick } from '../sound'
import { useUiStore } from '../../state/uiStore'

/** A gentle spring: eases to its target and overshoots just a little, like a well made rocker. */
function useSpring(stiffness = 150, damping = 15) {
  const s = useRef({ x: 0, v: 0 })
  return (target: number, dt: number) => {
    const st = s.current
    const step = Math.min(dt, 1 / 30)
    st.v += ((target - st.x) * stiffness - st.v * damping) * step
    st.x += st.v * step
    return st.x
  }
}

/**
 * A soft-touch wall switch: a rounded plate, a rocker that rolls with a little give,
 * a small light that shows which way it is. Press it and the room lamps go on or off (day and night follow the clock).
 */
export function WallSwitch() {
  const lampsOn = useUiStore((s) => s.lamps)
  const toggle = useUiStore((s) => s.toggleLamps)
  const off = !lampsOn
  const rocker = useRef<Group>(null)
  const plate = useRef<Group>(null)
  const dot = useRef<MeshBasicMaterial>(null)
  const halo = useRef<Mesh>(null)
  const [hot, setHot] = useState(false)
  const press = useRef(0)
  const roll = useSpring()
  const sink = useSpring(220, 20)

  useFrame((_, dt) => {
    if (rocker.current) rocker.current.rotation.x = roll(off ? 0.26 : -0.26, dt)
    // the whole plate dips a hair when pressed
    press.current = MathUtils.damp(press.current, 0, 9, dt)
    if (plate.current) plate.current.position.z = -sink(press.current * 0.012, dt)
    if (dot.current) dot.current.color.set(off ? '#b7a9a3' : '#ffd9a0')
    if (halo.current) halo.current.scale.setScalar(MathUtils.damp(halo.current.scale.x, hot ? 1.3 : 1, 8, dt))
  })

  return (
    <Pressable
      action="light"
      icon={off ? LightbulbFilament : Lightbulb}
      onActivate={() => {
        press.current = 1
        playClick(off)
        toggle()
      }}
      tagOffset={[0, 0.3, 0.15]}
    >
      <group
        ref={plate}
        onPointerOver={() => setHot(true)}
        onPointerOut={() => setHot(false)}
      >
        {/* soft shadow ring on the wall */}
        <mesh ref={halo} position={[0, 0, -0.004]}>
          <circleGeometry args={[0.2, 32]} />
          <meshBasicMaterial color="#c98f98" transparent opacity={0.1} depthWrite={false} />
        </mesh>
        <RoundedBox args={[0.19, 0.29, 0.02]} radius={0.04} smoothness={5} position={[0, 0, 0.008]}>
          <Pastel color={C.trim} roughness={0.5} />
        </RoundedBox>
        <RoundedBox args={[0.14, 0.23, 0.012]} radius={0.03} smoothness={5} position={[0, 0, 0.02]}>
          <Pastel color="#f3e8e0" roughness={0.6} />
        </RoundedBox>
        <group ref={rocker} position={[0, 0, 0.03]}>
          <RoundedBox args={[0.085, 0.15, 0.022]} radius={0.022} smoothness={5}>
            <Pastel color={C.white} roughness={0.4} />
          </RoundedBox>
          {/* a thin groove across the middle of the rocker */}
          <mesh position={[0, 0, 0.0115]}>
            <boxGeometry args={[0.05, 0.004, 0.001]} />
            <Pastel color="#e3d3c8" />
          </mesh>
        </group>
        {/* the tiny indicator light */}
        <mesh position={[0, 0.115, 0.027]}>
          <circleGeometry args={[0.007, 16]} />
          <meshBasicMaterial ref={dot} color="#ffd9a0" toneMapped={false} />
        </mesh>
      </group>
    </Pressable>
  )
}

/** Plain socket cover. */
export function Outlet() {
  return (
    <group>
      <mesh>
        <boxGeometry args={[0.12, 0.12, 0.014]} />
        <Pastel color={C.trim} roughness={0.5} />
      </mesh>
      {[-0.025, 0.025].map((y) => (
        <mesh key={y} position={[0, y, 0.008]}>
          <circleGeometry args={[0.014, 12]} />
          <meshBasicMaterial color="#9a8478" />
        </mesh>
      ))}
    </group>
  )
}
