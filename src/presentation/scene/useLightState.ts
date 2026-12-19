import { useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { MathUtils } from 'three'
import { useUiStore } from '../state/uiStore'

export interface LightState {
  
  night: number
  
  blind: number
  
  lamps: number
  
  daylight: number
  
  darkness: number
}


export const lampGlow = (s: LightState) => s.lamps * (0.12 + 1.75 * s.darkness)




let _shared: LightState | null = null

function makeInitial(): LightState {
  const { theme, blindOpen, lamps } = useUiStore.getState()
  const night = theme === 'night' ? 1 : 0
  const blind = blindOpen ? 1 : 0
  const daylight = (1 - night) * blind
  return { night, blind, lamps: lamps ? 1 : 0, daylight, darkness: 1 - daylight }
}



let _liveCount = 0





export function useLightState(speed = 1.6) {
  if (!_shared) _shared = makeInitial()

  const ref = useRef<LightState>(_shared)
  ref.current = _shared   

  
  const isOwnerRef = useRef<boolean | null>(null)
  if (isOwnerRef.current === null) {
    _liveCount += 1
    isOwnerRef.current = _liveCount === 1
  }

  
  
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


if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    _shared = null
    _liveCount = 0
  })
}
