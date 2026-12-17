import { useEffect, useState, type ReactNode } from 'react'
import { Html } from '@react-three/drei'
import type { Icon } from '@phosphor-icons/react'
import type { ThreeEvent } from '@react-three/fiber'
import { useLocale } from '../hooks/useLocale'
import { useUiStore } from '../state/uiStore'
import type { ActionId } from '../ui/strings'

interface Props {
  action: ActionId
  icon: Icon
  onActivate: () => void
  position?: [number, number, number]
  rotation?: [number, number, number]
  tagOffset?: [number, number, number]
  children: ReactNode
}

/** Makes a group pressable: pointer cursor + a floating name tag. What happens on click is up to you. */
export function Pressable({ action, icon: IconComp, onActivate, position, rotation, tagOffset = [0, 0.5, 0], children }: Props) {
  const [hovered, setHovered] = useState(false)
  const { ui } = useLocale()
  const entered = useUiStore((s) => s.entered)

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
        onActivate()
      }}
    >
      {children}
      {entered && hovered && (
        <Html center position={tagOffset} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className="scene-tag" style={{ opacity: hovered ? 1 : 0, transition: 'opacity 0.1s' }}>
            <IconComp size={16} weight="duotone" aria-hidden /> {ui.actions[action]}
          </div>
        </Html>
      )}
    </group>
  )
}
