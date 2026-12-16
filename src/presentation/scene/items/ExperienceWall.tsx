import { useEffect, useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { ExperienceItem } from '@/domain'
import { Fuzzy, Pastel } from '../Pastel'
import { repaintWhenFontsReady } from '../textTexture'
import { useLocale } from '../../hooks/useLocale'

const WALL = { w: 3.55, h: 2.5 } as const

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number) {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const candidate = line ? `${line} ${word}` : word
    if (line && ctx.measureText(candidate).width > width) {
      lines.push(line)
      line = word
    } else {
      line = candidate
    }
  }
  if (line) lines.push(line)
  return lines
}

function makeExperienceTexture(item: ExperienceItem, role: string, organization: string, description: string, rtl: boolean) {
  const width = 768
  const height = 220
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas is not supported')

  const paint = () => {
    ctx.fillStyle = '#fffaf4'
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = '#d4b5a2'
    ctx.fillRect(rtl ? width - 8 : 0, 0, 8, height)
    ctx.direction = rtl ? 'rtl' : 'ltr'
    ctx.textAlign = rtl ? 'right' : 'left'
    ctx.textBaseline = 'top'
    const x = rtl ? width - 28 : 28
    const dateWidth = 112
    const dateX = rtl ? 28 : width - dateWidth - 28
    ctx.fillStyle = '#f3e5e2'
    ctx.beginPath()
    ctx.roundRect(dateX, 16, dateWidth, 38, 18)
    ctx.fill()
    ctx.fillStyle = '#916d79'
    ctx.textAlign = 'center'
    ctx.font = '700 25px "DM Sans", "Tajawal", system-ui, sans-serif'
    ctx.fillText(item.period, dateX + dateWidth / 2, 21)
    ctx.textAlign = rtl ? 'right' : 'left'
    ctx.fillStyle = '#4a3540'
    let size = 38
    ctx.font = `700 ${size}px "Tajawal", "DM Sans", system-ui, sans-serif`
    while (ctx.measureText(role).width > width - dateWidth - 92 && size > 25) {
      size -= 2
      ctx.font = `700 ${size}px "Tajawal", "DM Sans", system-ui, sans-serif`
    }
    ctx.fillText(role, x, 20)
    ctx.fillStyle = '#8d7480'
    ctx.font = '600 28px "Tajawal", "DM Sans", system-ui, sans-serif'
    ctx.fillText(organization, x, 76)
    ctx.fillStyle = '#604d53'
    ctx.font = '400 23px "Tajawal", "DM Sans", system-ui, sans-serif'
    const lines = wrap(ctx, description, width - 64).slice(0, 2)
    lines.forEach((line, index) => ctx.fillText(line, x, 132 + index * 31))
  }

  paint()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return { texture, repaint: paint }
}

function makeExperienceTitleTexture(title: string, rtl: boolean) {
  const width = 1024
  const height = 160
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas is not supported')

  const paint = () => {
    ctx.fillStyle = '#fff7ef'
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = '#f0d7d4'
    ctx.fillRect(0, 0, 18, height)
    ctx.fillRect(width - 18, 0, 18, height)
    ctx.fillStyle = '#d4b5a2'
    ctx.beginPath()
    ctx.arc(72, height / 2, 18, 0, Math.PI * 2)
    ctx.arc(width - 72, height / 2, 18, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#916d79'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.direction = rtl ? 'rtl' : 'ltr'
    let size = 68
    ctx.font = `600 ${size}px "Tajawal", "DM Sans", system-ui, sans-serif`
    while (ctx.measureText(title).width > width - 220 && size > 42) {
      size -= 4
      ctx.font = `600 ${size}px "Tajawal", "DM Sans", system-ui, sans-serif`
    }
    ctx.fillText(title, width / 2, height / 2 - 4)
    ctx.strokeStyle = '#e6c6bd'
    ctx.lineWidth = 4
    ctx.beginPath()
    ctx.moveTo(width * 0.39, height - 23)
    ctx.lineTo(width * 0.61, height - 23)
    ctx.stroke()
  }

  paint()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return { texture, repaint: paint }
}

/** Two experience cards share the same soft linen style as the notes half of the wall. */
export function ExperienceWall({ experiences }: { experiences: readonly ExperienceItem[] }) {
  const { ui, t, locale } = useLocale()
  const sign = useMemo(() => makeExperienceTitleTexture(ui.sections.experience, locale === 'ar'), [ui.sections.experience, locale])
  const cards = useMemo(
    () => experiences.slice(0, 2).map((item) => ({
      item,
      ...makeExperienceTexture(item, t(item.role), t(item.organization), t(item.description), locale === 'ar'),
    })),
    [experiences, locale, t],
  )

  useEffect(() => {
    repaintWhenFontsReady(sign.repaint)
    return () => sign.texture.dispose()
  }, [sign])

  useEffect(() => {
    cards.forEach((card) => repaintWhenFontsReady(card.repaint))
    return () => cards.forEach((card) => card.texture.dispose())
  }, [cards])

  return (
    <group>
      <RoundedBox args={[WALL.w + 0.16, WALL.h + 0.16, 0.05]} radius={0.03} smoothness={4} position={[0, 0, 0.025]}>
        <Pastel color="#d3b49b" />
      </RoundedBox>
      <RoundedBox args={[WALL.w, WALL.h, 0.06]} radius={0.02} smoothness={4} position={[0, 0, 0.04]}>
        <Fuzzy color="#f3ddd0" bump={1.6} sheenColor="#fff2ea" emissive="#f3ddd0" emissiveIntensity={0.3} />
      </RoundedBox>
      <group position={[0, WALL.h / 2 + 0.16, 0.03]}>
        <RoundedBox args={[2.4, 0.3, 0.04]} radius={0.1} smoothness={4}>
          <Pastel color="#ead3ce" />
        </RoundedBox>
        <mesh position={[0, 0, 0.022]}>
          <planeGeometry args={[2.28, 0.22]} />
          <meshStandardMaterial map={sign.texture} roughness={0.9} emissive="#ffffff" emissiveMap={sign.texture} emissiveIntensity={0.5} />
        </mesh>
      </group>
      {cards.map(({ item, texture }, index) => {
        const y = index === 0 ? 0.5 : -0.5
        return (
          <group key={item.id} position={[0, y, 0.09]}>
            <RoundedBox args={[3.28, 0.9, 0.035]} radius={0.035} smoothness={4}>
              <Pastel color="#fffaf4" roughness={0.9} />
            </RoundedBox>
            <mesh position={[0, 0, 0.021]}>
              <planeGeometry args={[3.16, 0.82]} />
              <meshStandardMaterial map={texture} roughness={0.95} emissive="#ffffff" emissiveMap={texture} emissiveIntensity={0.35} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}
