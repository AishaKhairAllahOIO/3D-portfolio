import { useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { Gold } from '../Pastel'
import { PAINTINGS, makePaintingTexture, type PaintingKind } from '../paintings'
import { useLocale } from '../../hooks/useLocale'
import { usePortfolio } from '../../state/PortfolioContext'
import { repaintWhenFontsReady } from '../textTexture'

type Palette = keyof typeof PAINTINGS
type ProfileContent = { name: string; role: string }

function roundedTopRect(width: number, height: number, radius: number) {
  const halfWidth = width / 2
  const halfHeight = height / 2
  const r = Math.min(radius, halfWidth, halfHeight)
  const shape = new THREE.Shape()
  shape.moveTo(-halfWidth, -halfHeight)
  shape.lineTo(halfWidth, -halfHeight)
  shape.lineTo(halfWidth, halfHeight - r)
  shape.quadraticCurveTo(halfWidth, halfHeight, halfWidth - r, halfHeight)
  shape.lineTo(-halfWidth + r, halfHeight)
  shape.quadraticCurveTo(-halfWidth, halfHeight, -halfWidth, halfHeight - r)
  shape.closePath()
  return shape
}

function roundedTopHole(width: number, height: number, radius: number) {
  const halfWidth = width / 2
  const halfHeight = height / 2
  const r = Math.min(radius, halfWidth, halfHeight)
  const hole = new THREE.Path()
  hole.moveTo(-halfWidth, -halfHeight)
  hole.lineTo(-halfWidth, halfHeight - r)
  hole.quadraticCurveTo(-halfWidth, halfHeight, -halfWidth + r, halfHeight)
  hole.lineTo(halfWidth - r, halfHeight)
  hole.quadraticCurveTo(halfWidth, halfHeight, halfWidth, halfHeight - r)
  hole.lineTo(halfWidth, -halfHeight)
  hole.closePath()
  return hole
}

function roundedImageGeometry(width: number, height: number, radius: number) {
  const geometry = new THREE.ShapeGeometry(roundedTopRect(width, height, radius))
  const positions = geometry.getAttribute('position')
  const uvs = geometry.getAttribute('uv')
  for (let i = 0; i < positions.count; i++) {
    uvs.setXY(i, (positions.getX(i) + width / 2) / width, (positions.getY(i) + height / 2) / height)
  }
  uvs.needsUpdate = true
  return geometry
}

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
    const flowerX = width / 2
    const flowerY = height * 0.23
    const petalOrbit = width * 0.075
    ctx.strokeStyle = '#78936f'
    ctx.lineWidth = Math.max(5, width * 0.012)
    ctx.lineCap = 'round'
    ctx.beginPath()
    ctx.moveTo(flowerX, flowerY + width * 0.1)
    ctx.lineTo(flowerX, height * 0.39)
    ctx.stroke()
    ctx.fillStyle = '#93aa7b'
    ctx.beginPath()
    ctx.ellipse(flowerX - width * 0.035, height * 0.34, width * 0.045, height * 0.018, -0.45, 0, Math.PI * 2)
    ctx.ellipse(flowerX + width * 0.035, height * 0.37, width * 0.045, height * 0.018, 0.45, 0, Math.PI * 2)
    ctx.fill()
    for (let i = 0; i < 8; i++) {
      const angle = (i / 8) * Math.PI * 2
      ctx.save()
      ctx.translate(flowerX + Math.cos(angle) * petalOrbit, flowerY + Math.sin(angle) * petalOrbit)
      ctx.rotate(angle + Math.PI / 2)
      ctx.fillStyle = i % 2 === 0 ? '#e8a9b5' : '#f2c3c4'
      ctx.beginPath()
      ctx.ellipse(0, 0, width * 0.035, width * 0.065, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()
    }
    ctx.fillStyle = '#d6a64f'
    ctx.beginPath()
    ctx.arc(flowerX, flowerY, width * 0.035, 0, Math.PI * 2)
    ctx.fill()
    ctx.strokeStyle = '#c99f75'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.moveTo(width * 0.2, height * 0.69)
    ctx.lineTo(width * 0.8, height * 0.69)
    ctx.stroke()

    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.direction = /[؀-ۿ]/.test(name) ? 'rtl' : 'ltr'
    let nameSize = Math.round(width * 0.2)
    ctx.font = `700 ${nameSize}px "Tajawal", "DM Sans", system-ui, sans-serif`
    while (ctx.measureText(name).width > width * 0.84 && nameSize > 24) {
      nameSize -= 2
      ctx.font = `700 ${nameSize}px "Tajawal", "DM Sans", system-ui, sans-serif`
    }
    ctx.fillStyle = '#4a3540'
    ctx.fillText(name, width / 2, height * 0.48)

    ctx.direction = /[؀-ۿ]/.test(role) ? 'rtl' : 'ltr'
    let roleSize = Math.round(width * 0.1)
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
export function Glass({ w, h, radius = 0 }: { w: number; h: number; radius?: number }) {
  const geometry = useMemo(() => new THREE.ShapeGeometry(roundedTopRect(w, h, radius)), [w, h, radius])
  return (
    <mesh geometry={geometry} position={[0, 0, 0.03]}>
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
  const cornerRadius = Math.min(0.14, w / 2, h / 2)
  const frameGeometry = useMemo(() => {
    const shape = roundedTopRect(w, h, cornerRadius)
    shape.holes.push(roundedTopHole(w - frame * 2, h - frame * 2, cornerRadius - frame))
    return new THREE.ExtrudeGeometry(shape, { depth: 0.044, bevelEnabled: false })
  }, [w, h, frame, cornerRadius])
  const matGeometry = useMemo(
    () => new THREE.ShapeGeometry(roundedTopRect(w - frame * 2, h - frame * 2, cornerRadius - frame)),
    [w, h, frame, cornerRadius],
  )
  const backingGeometry = useMemo(
    () => new THREE.ShapeGeometry(roundedTopRect(aw + 0.008, ah + 0.008, cornerRadius - frame - mat)),
    [aw, ah, cornerRadius, frame, mat],
  )
  const imageGeometry = useMemo(
    () => roundedImageGeometry(aw, ah, cornerRadius - frame - mat),
    [aw, ah, cornerRadius, frame, mat],
  )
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
      <mesh geometry={frameGeometry}>
        <Gold />
      </mesh>
      {/* the mat, with a thin shadow line where the picture sits below it */}
      <mesh geometry={matGeometry} position={[0, 0, 0.006]}>
        <meshStandardMaterial color="#fffaf2" roughness={1} />
      </mesh>
      <mesh geometry={backingGeometry} position={[0, 0, 0.01]}>
        <meshBasicMaterial color="#d9c8bb" />
      </mesh>
      <mesh geometry={imageGeometry} position={[0, 0, 0.012]}>
        <meshStandardMaterial map={tex} roughness={0.85} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.22} />
      </mesh>
      <Glass w={w - frame * 2} h={h - frame * 2} radius={cornerRadius - frame} />
    </group>
  )
}

export function ProfileBoard({ w = 0.5, h = 0.65 }: { w?: number; h?: number }) {
  const { portfolio } = usePortfolio()
  const { t } = useLocale()
  return <ArtPrint w={w} h={h} profile={{ name: t(portfolio.profile.name), role: t(portfolio.profile.role) }} />
}
