import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { Gold } from '../Pastel'
import { C } from '../palette'
import { useLocale } from '../../hooks/useLocale'

const W = 0.72
const H = 0.3
const PX = 512

/** Paints one frame of the display: big time, blinking colon, seconds, and the date. */
function paint(ctx: CanvasRenderingContext2D, now: Date, locale: string) {
  const w = PX
  const h = Math.round((PX * H) / W)
  ctx.clearRect(0, 0, w, h)
  const bg = ctx.createLinearGradient(0, 0, 0, h)
  bg.addColorStop(0, '#3a2431')
  bg.addColorStop(1, '#2a1824')
  ctx.fillStyle = bg
  ctx.fillRect(0, 0, w, h)

  const intl = locale === 'ar' ? 'ar-SY-u-nu-latn' : 'en'
  const h24 = now.getHours()
  const hh = String(h24 % 12 === 0 ? 12 : h24 % 12)
  const mm = String(now.getMinutes()).padStart(2, '0')
  const ss = String(now.getSeconds()).padStart(2, '0')
  const colonOn = now.getSeconds() % 2 === 0
  const glow = '#ff9fb7'

  ctx.textBaseline = 'alphabetic'
  ctx.shadowColor = glow
  ctx.shadowBlur = 18
  ctx.fillStyle = '#ffc2d1'
  ctx.font = '700 118px "DM Sans", "Courier New", monospace'
  ctx.textAlign = 'right'
  ctx.fillText(hh, w * 0.4, h * 0.6)
  ctx.textAlign = 'left'
  ctx.fillText(mm, w * 0.48, h * 0.6)
  if (colonOn) {
    ctx.textAlign = 'center'
    ctx.fillText(':', w * 0.44, h * 0.56)
  }
  ctx.font = '600 34px "DM Sans", monospace'
  ctx.textAlign = 'left'
  ctx.fillText(ss, w * 0.84, h * 0.6)
  ctx.font = '600 26px "DM Sans", monospace'
  ctx.fillStyle = '#ff9fb7'
  ctx.fillText(h24 < 12 ? (locale === 'ar' ? 'ص' : 'AM') : locale === 'ar' ? 'م' : 'PM', w * 0.84, h * 0.34)

  ctx.shadowBlur = 8
  ctx.fillStyle = '#e8b4b8'
  ctx.font = '500 30px "Noto Sans Arabic", "DM Sans", sans-serif'
  ctx.textAlign = 'center'
  const date = new Intl.DateTimeFormat(intl, { weekday: 'long', day: 'numeric', month: 'long' }).format(now)
  ctx.fillText(date, w / 2, h * 0.88)
  ctx.shadowBlur = 0
}

/** A soft rose digital wall clock showing the real time. Local +z points out of the wall. */
export function DigitalClock() {
  const { locale } = useLocale()
  const last = useRef(-1)
  const { canvas, tex } = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = PX
    c.height = Math.round((PX * H) / W)
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return { canvas: c, tex: t }
  }, [])
  useEffect(() => () => tex.dispose(), [tex])
  useEffect(() => {
    last.current = -1 // repaint now (language changed)
  }, [locale])

  useFrame(() => {
    const now = new Date()
    const s = now.getSeconds() + now.getMinutes() * 60
    if (s === last.current) return
    last.current = s
    const ctx = canvas.getContext('2d')
    if (!ctx) return
    paint(ctx, now, locale)
    tex.needsUpdate = true
  })

  return (
    <group>
      {/* body */}
      <RoundedBox args={[W + 0.06, H + 0.06, 0.05]} radius={0.04} smoothness={4} position={[0, 0, 0.025]}>
        <meshStandardMaterial color={C.cream} roughness={0.45} />
      </RoundedBox>
      <mesh position={[0, 0, 0.052]}>
        <planeGeometry args={[W, H]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
      {/* smoked glass over the display */}
      <mesh position={[0, 0, 0.056]}>
        <planeGeometry args={[W, H]} />
        <meshPhysicalMaterial color="#ffffff" transparent opacity={0.08} roughness={0.05} clearcoat={1} clearcoatRoughness={0.04} depthWrite={false} />
      </mesh>
      {/* little gold feet + hanging nail */}
      <mesh position={[0, H / 2 + 0.05, 0.01]}>
        <sphereGeometry args={[0.012, 12, 12]} />
        <Gold />
      </mesh>
    </group>
  )
}
