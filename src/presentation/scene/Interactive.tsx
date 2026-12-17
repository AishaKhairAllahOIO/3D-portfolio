import { useEffect, useState, type ReactNode } from 'react'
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
  /** Whether selecting this section should also move the camera to its preset view. */
  focusCamera?: boolean
  /** Where the floating name tag sits, relative to the group. */
  tagOffset?: [number, number, number]
  children: ReactNode
}

/** Makes a group clickable with a hover tag and optional camera focus. */
export function Interactive({ section, position, rotation, focusCamera = true, tagOffset = [0, 0.5, 0], children }: Props) {
  const [hovered, setHovered] = useState(false)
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

  return (
    <group
      position={position}
      rotation={rotation}
      onPointerOver={(e: ThreeEvent<PointerEvent>) => {
        e.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(e) => {
        e.stopPropagation()
        if (e.delta > 6) return // it was a drag, not a click
        // pressing the object of the section that is already open puts it away again (the laptop closes)
        select(current === section ? 'home' : section, focusCamera)
      }}
    >
      {children}
      {entered && hovered && current !== section && (
        <Html center position={tagOffset} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className="scene-tag" style={{ opacity: hovered ? 1 : 0, transition: 'opacity 0.1s' }}>
            <Icon size={16} weight="duotone" aria-hidden /> {ui.sections[section]}
          </div>
        </Html>
      )}
    </group>
  )
}
