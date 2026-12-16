import { useEffect, useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { ExperienceItem } from '@/domain'
import { Fuzzy, Gold, Pastel } from '../Pastel'
import { makeSignTexture, repaintWhenFontsReady } from '../textTexture'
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
  const height = 190
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas is not supported')

  const paint = () => {
    ctx.fillStyle = '#fffaf4'
    ctx.fillRect(0, 0, width, height)
    ctx.fillStyle = '#d9b477'
    ctx.fillRect(rtl ? width - 8 : 0, 0, 8, height)
    ctx.direction = rtl ? 'rtl' : 'ltr'
    ctx.textAlign = rtl ? 'right' : 'left'
    ctx.textBaseline = 'top'
    const x = rtl ? width - 28 : 28
    ctx.fillStyle = '#b5546b'
    ctx.font = '700 25px "DM Sans", "Tajawal", system-ui, sans-serif'
    ctx.fillText(item.period, rtl ? 115 : width - 115, 18)
    ctx.fillStyle = '#4a3540'
    let size = 38
    ctx.font = `700 ${size}px "Tajawal", "DM Sans", system-ui, sans-serif`
    while (ctx.measureText(role).width > width - 170 && size > 25) {
      size -= 2
      ctx.font = `700 ${size}px "Tajawal", "DM Sans", system-ui, sans-serif`
    }
    ctx.fillText(role, x, 18)
    ctx.fillStyle = '#8d7480'
    ctx.font = '600 27px "Tajawal", "DM Sans", system-ui, sans-serif'
    ctx.fillText(organization, x, 66)
    ctx.fillStyle = '#604d53'
    ctx.font = '400 22px "Tajawal", "DM Sans", system-ui, sans-serif'
    const lines = wrap(ctx, description, width - 56).slice(0, 2)
    lines.forEach((line, index) => ctx.fillText(line, x, 112 + index * 29))
  }

  paint()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return { texture, repaint: paint }
}

/** Two experience cards share the same gold-framed linen style as the notes half of the wall. */
export function ExperienceWall({ experiences }: { experiences: readonly ExperienceItem[] }) {
  const { ui, t, locale } = useLocale()
  const sign = useMemo(() => makeSignTexture(ui.sections.experience, '#fbf1e8', '#b5546b'), [ui.sections.experience])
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
        <Gold />
      </RoundedBox>
      <RoundedBox args={[WALL.w, WALL.h, 0.06]} radius={0.02} smoothness={4} position={[0, 0, 0.04]}>
        <Fuzzy color="#f3ddd0" bump={1.6} sheenColor="#fff2ea" emissive="#f3ddd0" emissiveIntensity={0.3} />
      </RoundedBox>
      <group position={[0, WALL.h / 2 + 0.34, 0.03]}>
        <RoundedBox args={[2.8, 0.4, 0.04]} radius={0.04} smoothness={4}>
          <Gold />
        </RoundedBox>
        <mesh position={[0, 0, 0.022]}>
          <planeGeometry args={[2.68, 0.3]} />
          <meshStandardMaterial map={sign.texture} roughness={0.9} emissive="#ffffff" emissiveMap={sign.texture} emissiveIntensity={0.5} />
        </mesh>
      </group>
      {cards.map(({ item, texture }, index) => {
        const y = index === 0 ? 0.48 : -0.48
        return (
          <group key={item.id} position={[0, y, 0.09]}>
            <RoundedBox args={[3.28, 0.82, 0.035]} radius={0.035} smoothness={4}>
              <Pastel color="#fffaf4" roughness={0.9} />
            </RoundedBox>
            <mesh position={[0, 0, 0.021]}>
              <planeGeometry args={[3.16, 0.72]} />
              <meshStandardMaterial map={texture} roughness={0.95} emissive="#ffffff" emissiveMap={texture} emissiveIntensity={0.35} />
            </mesh>
          </group>
        )
      })}
    </group>
  )
}
