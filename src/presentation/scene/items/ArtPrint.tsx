import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { Gold } from '../Pastel'
import { PAINTINGS, makePaintingTexture, type PaintingKind } from '../paintings'
import { useLocale } from '../../hooks/useLocale'
import { usePortfolio } from '../../state/PortfolioContext'
import { repaintWhenFontsReady } from '../textTexture'

type Palette = keyof typeof PAINTINGS
type ProfileContent = { name: string; role: string }

function makeProfileTexture({ name, role }: ProfileContent, aspect: number) {
  const height = 800
  const width = Math.round(height * aspect)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas is not supported')

  const paint = () => {
    const paper = ctx.createLinearGradient(0, 0, width, height)
    paper.addColorStop(0, '#fff8ee')
    paper.addColorStop(1, '#ead8c7')
    ctx.fillStyle = paper
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = '#e8b4b8'
    ctx.globalAlpha = 0.45
    ctx.beginPath()
    ctx.arc(width / 2, height * 0.24, width * 0.22, 0, Math.PI * 2)
    ctx.fill()
    ctx.globalAlpha = 1
    ctx.strokeStyle = '#c99f75'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(width * 0.2, height * 0.69)
    ctx.lineTo(width * 0.8, height * 0.69)
    ctx.stroke()

    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.direction = /[؀-ۿ]/.test(name) ? 'rtl' : 'ltr'
    let nameSize = Math.round(width * 0.12)
    ctx.font = `700 ${nameSize}px "Tajawal", "DM Sans", system-ui, sans-serif`
    while (ctx.measureText(name).width > width * 0.84 && nameSize > 24) {
      nameSize -= 2
      ctx.font = `700 ${nameSize}px "Tajawal", "DM Sans", system-ui, sans-serif`
    }
    ctx.fillStyle = '#4a3540'
    ctx.fillText(name, width / 2, height * 0.48)

    ctx.direction = /[؀-ۿ]/.test(role) ? 'rtl' : 'ltr'
    let roleSize = Math.round(width * 0.07)
    ctx.font = `500 ${roleSize}px "Tajawal", "DM Sans", system-ui, sans-serif`
    while (ctx.measureText(role).width > width * 0.84 && roleSize > 18) {
      roleSize -= 2
      ctx.font = `500 ${roleSize}px "Tajawal", "DM Sans", system-ui, sans-serif`
    }
    ctx.fillStyle = '#8d5968'
    ctx.fillText(role, width / 2, height * 0.78)
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  const repaint = () => {
    ctx.clearRect(0, 0, width, height)
    paint()
    texture.needsUpdate = true
  }
  repaint()
  return { texture, repaint }
}

/** Glass in front of a picture: nearly clear, but it catches the light a little. */
export function Glass({ w, h }: { w: number; h: number }) {
  return (
    <mesh position={[0, 0, 0.03]}>
      <planeGeometry args={[w, h]} />
      <meshPhysicalMaterial color="#ffffff" transparent opacity={0.1} roughness={0.04} metalness={0} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={1.4} depthWrite={false} />
    </mesh>
  )
}

/**
 * A framed picture, built like a real one: a gold frame with depth, a white mat, a painted canvas
 * and glass in front. Local +z points out of the wall; origin at the middle of the picture.
 */
export function ArtPrint({ w = 0.5, h = 0.65, kind = 'sunset', palette = 'rose', seed = 1, profile }: { w?: number; h?: number; kind?: PaintingKind; palette?: Palette; seed?: number; profile?: ProfileContent }) {
  const frame = 0.028
  const mat = 0.05
  const aw = w - (frame + mat) * 2
  const ah = h - (frame + mat) * 2
  const profileTexture = useMemo(() => profile ? makeProfileTexture(profile, aw / ah) : null, [profile?.name, profile?.role, aw, ah])
  const paintingTexture = useMemo(() => profile ? null : makePaintingTexture(kind, PAINTINGS[palette], aw / ah, seed), [profile?.name, profile?.role, kind, palette, aw, ah, seed])
  const tex = profileTexture?.texture ?? paintingTexture
  if (!tex) throw new Error('Art print texture could not be created')
  useEffect(() => {
    if (profileTexture) repaintWhenFontsReady(profileTexture.repaint)
    return () => tex.dispose()
  }, [profileTexture, tex])
  return (
    <group>
      {[
        [0, h / 2 - frame / 2, w, frame],
        [0, -h / 2 + frame / 2, w, frame],
        [-w / 2 + frame / 2, 0, frame, h],
        [w / 2 - frame / 2, 0, frame, h],
      ].map(([x, y, bw, bh], i) => (
        <mesh key={i} position={[x, y, 0.022]}>
          <boxGeometry args={[bw, bh, 0.044]} />
          <Gold />
        </mesh>
      ))}
      {/* the mat, with a thin shadow line where the picture sits below it */}
      <mesh position={[0, 0, 0.006]}>
        <planeGeometry args={[w - frame * 2, h - frame * 2]} />
        <meshStandardMaterial color="#fffaf2" roughness={1} />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[aw + 0.008, ah + 0.008]} />
        <meshBasicMaterial color="#d9c8bb" />
      </mesh>
      <mesh position={[0, 0, 0.012]}>
        <planeGeometry args={[aw, ah]} />
        <meshStandardMaterial map={tex} roughness={0.85} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.22} />
      </mesh>
      <Glass w={w - frame * 2} h={h - frame * 2} />
    </group>
  )
}

export function ProfileBoard({ w = 0.5, h = 0.65 }: { w?: number; h?: number }) {
  const { portfolio } = usePortfolio()
  const { t } = useLocale()
  return <ArtPrint w={w} h={h} profile={{ name: t(portfolio.profile.name), role: t(portfolio.profile.role) }} />
}
