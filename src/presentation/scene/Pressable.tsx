import { useEffect, useRef, useState, type ReactNode } from 'react'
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


export function Pressable({ action, icon: IconComp, onActivate, position, rotation, tagOffset = [0, 0.5, 0], children }: Props) {
  const [hovered, setHovered] = useState(false)
  const showTimer = useRef<number | undefined>(undefined)
  const hideTimer = useRef<number | undefined>(undefined)
  const { ui } = useLocale()
  const entered = useUiStore((s) => s.entered)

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
        onActivate()
      }}
    >
      {children}
      {entered && hovered && (
        <Html center position={tagOffset} zIndexRange={[20, 0]} style={{ pointerEvents: 'none' }}>
          <div className="scene-tag" aria-hidden="true">
            <IconComp size={16} weight="duotone" aria-hidden /> {ui.actions[action]}
          </div>
        </Html>
      )}
    </group>
  )
}
