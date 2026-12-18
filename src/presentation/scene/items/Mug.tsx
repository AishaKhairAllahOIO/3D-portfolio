import { useEffect, useRef, useState } from 'react'
import { useFrame, type ThreeEvent } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import type { Mesh, Group } from 'three'
import { Pastel } from '../Pastel'
import { C } from '../palette'
import { useLocale } from '../../hooks/useLocale'

const PUFFS = 5

// Mug geometry constants (must match the meshes below)
const MUG_BOTTOM  = 0.025   // y of the inside floor of the mug
const MUG_TOP     = 0.152   // y of the mug rim (just below the outer top)
const LIQUID_MAX  = MUG_TOP - MUG_BOTTOM  // full travel range = 0.127

const LABEL = {
  ar: { sip: 'تفضّل', hint: 'قهوة؟' },
  en: { sip: 'Sip!',  hint: 'Coffee?' },
} as const

/** Coffee mug — click to take a sip: liquid visibly rises then drains, steam bursts. */
export function Mug() {
  const puffs      = useRef<(Mesh | null)[]>([])
  const root       = useRef<Group>(null)
  const surfaceRef = useRef<Mesh>(null)   // the flat disc that shows the liquid top
  const liftY      = useRef(0)
  const liftTarget = useRef(0)
  const sipTime    = useRef<number[]>([])
  const steamBoost = useRef(0)
  // 0 = empty, 1 = full — starts at a comfortable mid level
  const fillLevel  = useRef(0.45)
  const fillTarget = useRef(0.45)
  const [hovered, setHovered] = useState(false)
  const [sipping, setSipping]  = useState(false)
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

    // fill to the top, then drain after the sip
    fillTarget.current = 1
    liftTarget.current = 1
    steamBoost.current = 1
    setSipping(true)
    sipTime.current = puffs.current.map((_, i) => i / PUFFS)

    window.setTimeout(() => { liftTarget.current = 0 }, 420)
    window.setTimeout(() => { fillTarget.current = 0.25 }, 650)   // drained
    window.setTimeout(() => { setSipping(false); steamBoost.current = 0 }, 1400)
  }

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const t  = clock.elapsedTime

    // smooth lift of the whole mug
    liftY.current = THREE.MathUtils.damp(liftY.current, liftTarget.current * 0.12, 14, dt)
    if (root.current) root.current.position.y = liftY.current

    // smooth fill level → move the surface disc up/down
    fillLevel.current = THREE.MathUtils.damp(fillLevel.current, fillTarget.current, 9, dt)
    if (surfaceRef.current) {
      surfaceRef.current.position.y = MUG_BOTTOM + fillLevel.current * LIQUID_MAX
    }

    // steam puffs
    puffs.current.forEach((p, i) => {
      if (!p) return
      const boost = steamBoost.current
      const speed = 0.25 + boost * 0.55
      const phase = sipping
        ? (sipTime.current[i] ?? 0) + t * speed
        : (t * speed + i / PUFFS) % 1
      const u = phase % 1
      p.position.set(Math.sin(u * 6 + i * 1.4) * 0.04, 0.2 + u * (0.35 + boost * 0.1), 0)
      p.scale.setScalar(0.5 + u)
      ;(p.material as THREE.MeshBasicMaterial).opacity = Math.max(0, (0.35 + boost * 0.25) * (1 - u))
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

        {/* liquid surface disc — moves up/down with fillLevel */}
        <mesh
          ref={surfaceRef}
          position={[0, MUG_BOTTOM + 0.45 * LIQUID_MAX, 0]}
          rotation={[-Math.PI / 2, 0, 0]}
        >
          <circleGeometry args={[0.077, 28]} />
          <meshStandardMaterial color="#a8745a" roughness={0.7} />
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
