import { useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { Lightbulb } from '@phosphor-icons/react'
import { MathUtils, type PointLight } from 'three'
import { Pressable } from '../Pressable'
import { lampGlow, useLightState } from '../useLightState'
import { IridescentLamp } from './Models'

/** A table lamp for the desk. Press it to switch it on or off; it shines warmer the darker the room is. */
export function DeskLamp() {
  const [on, setOn] = useState(true)
  const state = useLightState()
  const light = useRef<PointLight>(null)
  const glow = useRef(0)
  const [shown, setShown] = useState(0)
  useFrame((_, dt) => {
    const target = on ? 0.45 + 0.55 * Math.min(1, lampGlow(state.current)) : 0
    glow.current = MathUtils.damp(glow.current, target, 4, dt)
    if (light.current) light.current.intensity = glow.current * 1.1
    if (Math.abs(glow.current - shown) > 0.02) setShown(glow.current)
  })
  return (
    <Pressable action="deskLamp" icon={Lightbulb} onActivate={() => setOn((v) => !v)} tagOffset={[0, 0.7, 0]}>
      <IridescentLamp scale={0.9} glow={shown} />
      <pointLight ref={light} position={[-0.12, 0.36, 0.1]} color="#ffcf8f" distance={2.6} decay={2} intensity={0} />
    </Pressable>
  )
}
