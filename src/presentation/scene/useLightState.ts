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
// One mutable object that all consumers share via ref.
// We use a WeakRef-safe module variable so HMR can reset it cleanly.
let _shared: LightState | null = null

function makeInitial(): LightState {
  const { theme, blindOpen, lamps } = useUiStore.getState()
  const night = theme === 'night' ? 1 : 0
  const blind = blindOpen ? 1 : 0
  const daylight = (1 - night) * blind
  return { night, blind, lamps: lamps ? 1 : 0, daylight, darkness: 1 - daylight }
}

// How many hook instances are alive right now — incremented on mount,
// decremented on unmount. The FIRST instance (mountOrder === 1) owns the ticker.
let _liveCount = 0

/**
 * Returns a ref to the shared animated light state.
 * Only the first mounted instance runs the damp loop; the rest are read-only.
 */
export function useLightState(speed = 1.6) {
  if (!_shared) _shared = makeInitial()

  const ref = useRef<LightState>(_shared)
  ref.current = _shared   // keep pointing at the singleton

  // Stable "am I the ticker owner?" flag for this instance.
  const isOwnerRef = useRef<boolean | null>(null)
  if (isOwnerRef.current === null) {
    _liveCount += 1
    isOwnerRef.current = _liveCount === 1
  }

  // Every instance registers useFrame but only the owner does real work.
  // This means even after HMR, whichever instance mounts first becomes owner.
  useFrame((_, rawDt) => {
    if (!isOwnerRef.current) return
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

// HMR hot-reload boundary: reset module state when this module is re-evaluated.
if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    _shared = null
    _liveCount = 0
  })
}
