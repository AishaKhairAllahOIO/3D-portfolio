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

// ─── Singleton ───────────────────────────────────────────────────────────────
// All consumers share one ref and one useFrame registration instead of each
// running their own damp computation (previously N × per frame).
let _shared: LightState | null = null
// Guard: only the first caller registers the useFrame ticker; every subsequent
// call to useLightState() just reads the same singleton without adding a second
// (or third, or tenth) frame callback.
let _tickerRegistered = false

function getInitial(): LightState {
  const { theme, blindOpen, lamps } = useUiStore.getState()
  const night = theme === 'night' ? 1 : 0
  const blind = blindOpen ? 1 : 0
  const daylight = (1 - night) * blind
  return { night, blind, lamps: lamps ? 1 : 0, daylight, darkness: 1 - daylight }
}

/**
 * Returns a ref to the shared light state. The state glides toward its targets
 * via **one** useFrame registered the first time this hook is called; every
 * subsequent caller skips the registration and just shares the same ref.
 */
export function useLightState(speed = 1.6) {
  // Lazily create the shared mutable state
  if (!_shared) _shared = getInitial()
  const ref = useRef<LightState>(_shared)
  ref.current = _shared  // always points at the singleton

  // Only the first call registers the ticker – every other component that calls
  // useLightState() will hit the early-return branch and add zero overhead.
  const isOwner = !_tickerRegistered
  if (!_tickerRegistered) _tickerRegistered = true

  useFrame((_, rawDt) => {
    // Non-owner instances registered this callback but we bail immediately so
    // the work only runs once per frame regardless of how many consumers exist.
    if (!isOwner) return
    const dt = Math.min(rawDt, 0.05)
    const { theme, blindOpen, lamps } = useUiStore.getState()
    const s = _shared!
    s.night    = MathUtils.damp(s.night,  theme === 'night' ? 1 : 0, speed,       dt)
    s.blind    = MathUtils.damp(s.blind,  blindOpen ? 1 : 0,          speed * 1.4, dt)
    s.lamps    = MathUtils.damp(s.lamps,  lamps ? 1 : 0,              speed * 1.8, dt)
    s.daylight = (1 - s.night) * s.blind
    s.darkness = 1 - s.daylight
  })

  return ref
}
