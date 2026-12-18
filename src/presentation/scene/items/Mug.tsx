import { useEffect, useRef, useState } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import type { Mesh, Group } from 'three'
import { Pastel } from '../Pastel'
import { C } from '../palette'
import { useLocale } from '../../hooks/useLocale'

const PUFFS = 5

const LABEL = {
  ar: { sip: '☕ تفضّل', hint: 'قهوة؟' },
  en: { sip: '☕ Sip!',  hint: 'Coffee?' },
} as const

/** Coffee mug — click to take a sip (mug lifts then settles, steam bursts). Hover shows a small label. */
export function Mug() {
  const puffs     = useRef<(Mesh | null)[]>([])
  const root      = useRef<Group>(null)
  const liftY     = useRef(0)           // current animated lift
  const liftTarget= useRef(0)           // 0 = resting, 1 = lifted
  const sipTime   = useRef<number[]>([]) // per-puff phase offsets during sip
  const steamBoost= useRef(0)           // 0..1 extra steam on sip
  const [hovered, setHovered] = useState(false)
  const [sipping, setSipping] = useState(false)
  const { locale } = useLocale()
  const copy = LABEL[locale]

  useEffect(() => {
    if (!hovered) return
    document.body.style.cursor = 'pointer'
    return () => { document.body.style.cursor = '' }
  }, [hovered])

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation()
    if (e.delta > 6) return
    liftTarget.current = 1
    steamBoost.current = 1
    setSipping(true)
    sipTime.current = puffs.current.map((_, i) => i / PUFFS)
    // drop back after 420 ms
    window.setTimeout(() => { liftTarget.current = 0 }, 420)
    window.setTimeout(() => { setSipping(false); steamBoost.current = 0 }, 1400)
  }

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const t  = clock.elapsedTime

    // smooth lift
    liftY.current = THREE.MathUtils.damp(liftY.current, liftTarget.current * 0.12, 14, dt)
    if (root.current) root.current.position.y = liftY.current

    puffs.current.forEach((p, i) => {
      if (!p) return
      const boost = steamBoost.current
      const speed = 0.25 + boost * 0.55
      // each puff has its own phase; during sip they start staggered
      const phase = sipping
        ? (sipTime.current[i] ?? 0) + t * speed
        : (t * speed + i / PUFFS) % 1
      const u = sipping ? (phase % 1) : phase % 1
      const size  = 0.5 + u
      const alpha = (0.35 + boost * 0.25) * (1 - u)
      p.position.set(Math.sin(u * 6 + i * 1.4) * 0.04, 0.2 + u * (0.35 + boost * 0.1), 0)
      p.scale.setScalar(size)
      ;(p.material as THREE.MeshBasicMaterial).opacity = Math.max(0, alpha)
    })
  })

  return (
    <group
      onPointerOver={(e: ThreeEvent<PointerEvent>) => { e.stopPropagation(); setHovered(true) }}
      onPointerOut={() => setHovered(false)}
      onClick={handleClick}
    >
      <group ref={root}>
        {/* mug body */}
        <mesh position={[0, 0.08, 0]}>
          <cylinderGeometry args={[0.095, 0.08, 0.16, 28]} />
          <Pastel color={C.cream} />
        </mesh>
        {/* colour band */}
        <mesh position={[0, 0.07, 0]}>
          <cylinderGeometry args={[0.097, 0.082, 0.04, 28]} />
          <Pastel color={C.rose} />
        </mesh>
        {/* coffee surface */}
        <mesh position={[0, 0.155, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[0.08, 28]} />
          <Pastel color="#a8745a" />
        </mesh>
        {/* handle */}
        <mesh position={[0.105, 0.085, 0]}>
          <torusGeometry args={[0.045, 0.014, 12, 24]} />
          <Pastel color={C.cream} />
        </mesh>
        {/* steam puffs */}
        {Array.from({ length: PUFFS }, (_, i) => (
          <mesh key={i} ref={(el) => void (puffs.current[i] = el)} userData={{ noShadow: true }}>
            <sphereGeometry args={[0.04, 10, 10]} />
            <meshBasicMaterial color="#ffffff" transparent opacity={0.3} depthWrite={false} />
          </mesh>
        ))}
      </group>

      {/* hover / sip label */}
      {(hovered || sipping) && (
        <Html center position={[0, 0.44, 0]} zIndexRange={[18, 0]} style={{ pointerEvents: 'none' }}>
          <div className="scene-tag" style={{ fontSize: 13, padding: '5px 11px' }}>
            {sipping ? copy.sip : copy.hint}
          </div>
        </Html>
      )}
    </group>
  )
}
