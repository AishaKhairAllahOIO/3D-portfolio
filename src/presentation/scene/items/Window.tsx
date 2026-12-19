import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { Pastel } from '../Pastel'
import { C } from '../palette'
import { archFrameShape, archShape, extrudeSettings } from '../shapes'
import { useLightState } from '../useLightState'
import { Gold } from '../Pastel'
import { useUiStore } from '../../state/uiStore'
import { useLocale } from '../../hooks/useLocale'
import { useState } from 'react'
import type { ThreeEvent } from '@react-three/fiber'

const DAY_SKY = new THREE.Color('#d8ecf5')
const NIGHT_SKY = new THREE.Color('#2a2360')
const W = 1.25
const H = 1.9
/** Height of the point where the arch starts to curve. */
const SHOULDER = H - W / 2

const BLIND_LABEL = {
  ar: { open: 'افتح الجلالة', close: 'أسكر الجلالة' },
  en: { open: 'Open blind',   close: 'Close blind'  },
} as const

/** Arched window with sheer curtains and a clickable roller blind. */
export function Window() {
  const state        = useLightState()
  const blindOpen    = useUiStore((s) => s.blindOpen)
  const toggleBlind  = useUiStore((s) => s.toggleBlind)
  const { locale }   = useLocale()
  const copy         = BLIND_LABEL[locale]
  const [hovered, setHovered] = useState(false)
  const showTimer = useRef<number | undefined>(undefined)
  const hideTimer = useRef<number | undefined>(undefined)

  useEffect(() => () => {
    window.clearTimeout(showTimer.current)
    window.clearTimeout(hideTimer.current)
  }, [])

  const enterBlind = () => {
    if (showTimer.current !== undefined) return
    window.clearTimeout(hideTimer.current)
    showTimer.current = window.setTimeout(() => {
      showTimer.current = undefined
      setHovered(true)
    }, 70)
  }

  const leaveBlind = () => {
    window.clearTimeout(showTimer.current)
    showTimer.current = undefined
    window.clearTimeout(hideTimer.current)
    hideTimer.current = window.setTimeout(() => setHovered(false), 140)
  }

  const fabric  = useRef<THREE.Group>(null)
  const sky     = useRef<THREE.MeshBasicMaterial>(null)
  const sun     = useRef<THREE.Mesh>(null)
  const moon    = useRef<THREE.Mesh>(null)
  const starMats= useRef<(THREE.MeshBasicMaterial | null)[]>([])

  const glass = useMemo(() => new THREE.ShapeGeometry(archShape(W - 0.1, H - 0.05), 48), [])
  const frame = useMemo(() => new THREE.ExtrudeGeometry(archFrameShape(W, H, 0.06), extrudeSettings(0.05, 0.25)), [])
  const starPoints = useMemo(
    () =>
      Array.from({ length: 16 }, (_, i) => ({
        x: (((i * 37) % 100) / 100 - 0.5) * 0.9,
        y: 0.3 + (((i * 61) % 100) / 100) * 1.3,
      })),
    [],
  )

  useFrame(() => {
    const { night: n, blind } = state.current
    fabric.current?.scale.set(1, Math.max(0.04, 1 - blind), 1)
    sky.current?.color.lerpColors(DAY_SKY, NIGHT_SKY, n)
    sun.current?.scale.setScalar(Math.max(0.001, 1 - n))
    moon.current?.scale.setScalar(Math.max(0.001, n))
    for (const m of starMats.current) if (m) m.opacity = n
  })

  const handleBlindClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (e.delta > 6) return
    toggleBlind()
  }

  return (
    <group>
      {/* sky */}
      <mesh geometry={glass} position={[0, 0.04, 0.01]}>
        <meshBasicMaterial ref={sky} color={DAY_SKY} toneMapped={false} />
      </mesh>
      <mesh ref={sun} position={[0.2, 1.1, 0.02]}>
        <circleGeometry args={[0.16, 32]} />
        <meshBasicMaterial color="#fff0b8" toneMapped={false} />
      </mesh>
      <mesh ref={moon} position={[0.2, 1.1, 0.02]}>
        <circleGeometry args={[0.14, 32]} />
        <meshBasicMaterial color="#fff6dc" toneMapped={false} />
      </mesh>
      {starPoints.map((s, i) => (
        <mesh key={i} position={[s.x, s.y, 0.02]}>
          <circleGeometry args={[0.012 + (i % 3) * 0.006, 8]} />
          <meshBasicMaterial ref={(m) => { starMats.current[i] = m }} color="#ffffff" transparent opacity={0} toneMapped={false} />
        </mesh>
      ))}

      {/* frame and cross bars */}
      <mesh geometry={frame}>
        <Pastel color={C.trim} />
      </mesh>
      <mesh position={[0, 0.7, 0.03]}>
        <boxGeometry args={[W - 0.1, 0.035, 0.04]} />
        <Pastel color={C.trim} />
      </mesh>
      <mesh position={[0, 0.95, 0.03]}>
        <boxGeometry args={[0.035, H - 0.1, 0.04]} />
        <Pastel color={C.trim} />
      </mesh>

      {/* sill */}
      <mesh position={[0, -0.02, 0.1]}>
        <boxGeometry args={[1.5, 0.05, 0.24]} />
        <Pastel color={C.trim} />
      </mesh>

      {/* roller blind — clickable */}
      <group position={[0, SHOULDER, 0.09]}>
        {/* roller tube */}
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.035, 0.035, W - 0.06, 20]} />
          <Pastel color={C.cream} />
        </mesh>
        {/* fabric + pull-bar — the interactive part */}
        <group
          ref={fabric}
          onPointerOver={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); enterBlind() }}
          onPointerMove={() => {
            if (!hovered && showTimer.current === undefined) enterBlind()
            window.clearTimeout(hideTimer.current)
          }}
          onPointerOut={leaveBlind}
          onClick={handleBlindClick}
        >
          <mesh position={[0, -SHOULDER / 2, 0.012]}>
            <boxGeometry args={[W - 0.08, SHOULDER, 0.012]} />
            <meshStandardMaterial
              color={hovered ? '#ede2d4' : '#fbf1e8'}
              roughness={1}
              side={THREE.DoubleSide}
            />
          </mesh>
          {/* pull bar */}
          <mesh position={[0, -SHOULDER + 0.02, 0.02]}>
            <boxGeometry args={[W - 0.06, 0.04, 0.03]} />
            <Gold />
          </mesh>
          {/* pull cord knob */}
          <mesh position={[0, -SHOULDER + 0.055, 0.025]}>
            <sphereGeometry args={[0.018, 10, 10]} />
            <Gold />
          </mesh>
          {/* tooltip */}
          {hovered && (
            <Html
              center
              position={[0, -SHOULDER / 2 - 0.1, 0.08]}
              zIndexRange={[18, 0]}
              style={{ pointerEvents: 'none' }}
            >
              <div className="scene-tag" style={{ fontSize: 13, padding: '5px 11px', cursor: 'pointer' }}>
                {blindOpen ? copy.close : copy.open}
              </div>
            </Html>
          )}
        </group>
      </group>

      {/* sheer curtains + gold rod */}
      {[-1, 1].map((side) => (
        <group key={side} position={[side * 0.85, 0.95, 0.14]}>
          {Array.from({ length: 6 }, (_, i) => (
            <mesh key={i} position={[(i - 2.5) * 0.07, 0, (i % 2) * 0.03]}>
              <boxGeometry args={[0.07, 2.05, 0.02]} />
              <meshStandardMaterial color="#fff7f0" transparent opacity={0.7} roughness={1} depthWrite={false} />
            </mesh>
          ))}
        </group>
      ))}
      <mesh position={[0, 2.0, 0.16]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.014, 0.014, 2.3, 12]} />
        <Gold />
      </mesh>
      {[-1.15, 1.15].map((x) => (
        <mesh key={x} position={[x, 2.0, 0.16]}>
          <sphereGeometry args={[0.03, 12, 12]} />
          <Gold />
        </mesh>
      ))}
    </group>
  )
}
