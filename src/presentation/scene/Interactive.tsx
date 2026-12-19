import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { ThreeEvent } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import type { ContentSectionId } from '@/domain'
import { useUiStore } from '../state/uiStore'
import { useLocale } from '../hooks/useLocale'
import { SECTION_ICONS } from '../ui/icons'

interface Props {
  section: ContentSectionId
  position?: [number, number, number]
  rotation?: [number, number, number]
  
  focusCamera?: boolean
  
  tagOffset?: [number, number, number]
  children: ReactNode
}


export function Interactive({ section, position, rotation, focusCamera = true, tagOffset = [0, 0.5, 0], children }: Props) {
  const [hovered, setHovered] = useState(false)
  const showTimer = useRef<number | undefined>(undefined)
  const hideTimer = useRef<number | undefined>(undefined)
  const select = useUiStore((s) => s.select)
  const current = useUiStore((s) => s.section)
  const entered = useUiStore((s) => s.entered)
  const { ui } = useLocale()
  const Icon = SECTION_ICONS[section]

  useEffect(() => {
    if (!hovered) return
    document.body.style.cursor = 'pointer'
    return () => {
      document.body.style.cursor = ''
    }
  }, [hovered])

  useEffect(() => () => {
    window.clearTimeout(showTimer.current)
    window.clearTimeout(hideTimer.current)
  }, [])

  const enter = () => {
    if (showTimer.current !== undefined) return
    window.clearTimeout(hideTimer.current)
    showTimer.current = window.setTimeout(() => {
      showTimer.current = undefined
      setHovered(true)
    }, 70)
  }

  const leave = () => {
    window.clearTimeout(showTimer.current)
    showTimer.current = undefined
    window.clearTimeout(hideTimer.current)
    hideTimer.current = window.setTimeout(() => setHovered(false), 140)
  }

  return (
    <group
      position={position}
      rotation={rotation}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        enter()
      }}
      onPointerMove={() => {
        if (!hovered && showTimer.current === undefined) enter()
        window.clearTimeout(hideTimer.current)
      }}
      onPointerOut={() => leave()}
      onClick={(e) => {
        e.stopPropagation()
        if (e.delta > 6) return 
        
        select(current === section ? 'home' : section, focusCamera)
      }}
    >
      {children}
      {entered && hovered && current !== section && (
        <Html center position={tagOffset} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className="scene-tag" aria-hidden="true">
            <Icon size={16} weight="duotone" aria-hidden /> {ui.sections[section]}
          </div>
        </Html>
      )}
    </group>
  )
}
