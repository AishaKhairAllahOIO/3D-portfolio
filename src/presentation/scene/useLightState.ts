import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { useUiStore } from '../state/uiStore'

export interface LightState {
  /** 0 day .. 1 night */
  night: number
  /** 1 = blind fully up, 0 = fully down */
  blind: number
  /** 1 = lamps on */
  lamps: number
  /** How much sunlight (or moonlight) actually reaches the room, 0..1 */
  daylight: number
  /** 1 - daylight */
  darkness: number
}

/** How strongly a lamp should glow right now: on/off, and brighter the darker the room is. */
export const lampGlow = (s: LightState) => s.lamps * (0.12 + 1.75 * s.darkness)

/**
 * Everything that decides how bright the room is, as numbers that glide towards their targets.
 * Returned as a ref so reading it every frame never re-renders anything.
 */
export function useLightState(speed = 1.6) {
  const ref = useRef<LightState>(
    (() => {
      const { theme, blindOpen, lamps } = useUiStore.getState()
      const night = theme === 'night' ? 1 : 0
      const blind = blindOpen ? 1 : 0
      const daylight = (1 - night) * blind
      return { night, blind, lamps: lamps ? 1 : 0, daylight, darkness: 1 - daylight }
    })(),
  )
  useFrame((_, rawDt) => {
    // a restored tab hands us a huge dt; clamping it keeps the lights from jumping
    const dt = Math.min(rawDt, 0.05)
    const { theme, blindOpen, lamps } = useUiStore.getState()
    const s = ref.current
    s.night = MathUtils.damp(s.night, theme === 'night' ? 1 : 0, speed, dt)
    s.blind = MathUtils.damp(s.blind, blindOpen ? 1 : 0, speed * 1.4, dt)
    s.lamps = MathUtils.damp(s.lamps, lamps ? 1 : 0, speed * 1.8, dt)
    s.daylight = (1 - s.night) * s.blind
    s.darkness = 1 - s.daylight
  })
  return ref
}
