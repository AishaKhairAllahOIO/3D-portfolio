import { useEffect, useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { ExperienceItem } from '@/domain'
import { Fuzzy, Pastel } from '../Pastel'
import { repaintWhenFontsReady } from '../textTexture'
import { useLocale } from '../../hooks/useLocale'
import { usePortfolio } from '../../state/PortfolioContext'

const WALL = { w: 3.55, h: 2.5 } as const

function wrapCanvasText(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const words = text.trim().split(/\s+/)
  const lines: string[] = []
  let line = ''
  for (const word of words) {
    const test = line ? `${line} ${word}` : word
    if (line && ctx.measureText(test).width > maxWidth) {
      lines.push(line)
      line = word
    } else {
      line = test
    }
  }
  if (line) lines.push(line)
  return lines
}

function drawCenteredLines(ctx: CanvasRenderingContext2D, lines: string[], x: number, startY: number, lineHeight: number) {
  lines.forEach((line, index) => ctx.fillText(line, x, startY + index * lineHeight))
}

function makeExperienceWallTexture(item: ExperienceItem, name: string, role: string, organization: string, rtl: boolean) {
  const width = 1600
  const height = 1120
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas is not supported')

  const paint = () => {
    ctx.clearRect(0, 0, width, height)
    ctx.fillStyle = '#f4e4e0'
    ctx.fillRect(0, 0, width, height)

    ctx.fillStyle = '#704b78'
    ctx.fillRect(300, 0, 60, 150)
    ctx.fillStyle = '#b48b57'
    ctx.beginPath()
    ctx.roundRect(284, 132, 92, 48, 14)
    ctx.fill()

    ctx.fillStyle = '#fffdfb'
    ctx.beginPath()
    ctx.roundRect(80, 170, 520, 790, 28)
    ctx.fill()
    ctx.fillStyle = '#38243a'
    ctx.fillRect(80, 170, 520, 180)
    ctx.fillStyle = '#fffaf8'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.direction = rtl ? 'rtl' : 'ltr'
    ctx.font = `600 38px "Readex Pro Variable"`
    drawCenteredLines(ctx, wrapCanvasText(ctx, organization, 440), 340, 245, 44)

    ctx.fillStyle = '#f2bbc5'
    ctx.beginPath()
    ctx.arc(340, 520, 116, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = '#39253a'
    ctx.font = `600 76px "Sora Variable"`
    ctx.fillText('AK', 340, 520)
    ctx.font = `600 38px "Sora Variable"`
    ctx.fillText(name, 340, 700, 440)
    ctx.font = `500 27px "Readex Pro Variable"`
    drawCenteredLines(ctx, wrapCanvasText(ctx, role, 430), 340, 744, 34)
    ctx.strokeStyle = '#e6b9c1'
    ctx.lineWidth = 4
    ctx.setLineDash([12, 12])
    ctx.beginPath()
    ctx.moveTo(150, 825)
    ctx.lineTo(530, 825)
    ctx.stroke()
    ctx.setLineDash([])
    ctx.fillStyle = '#514252'
    ctx.font = `500 25px "Readex Pro Variable"`
    const period = rtl
      ? item.period.replace('Sep', 'سبتمبر').replace('Dec', 'ديسمبر')
      : item.period
    ctx.fillText(period, 340, 890)

    ctx.textAlign = rtl ? 'right' : 'left'
    ctx.fillStyle = '#38243a'
    ctx.font = `600 78px "Sora Variable"`
    ctx.fillText(rtl ? 'الخبرة' : 'Experience', rtl ? 1500 : 700, 150)
    ctx.font = `600 120px "Sora Variable"`
    ctx.fillText(`${item.hours}`, rtl ? 1480 : 700, 300)
    ctx.font = `500 54px "Readex Pro Variable"`
    ctx.fillText(rtl ? 'ساعة' : 'hours', rtl ? 1280 : 980, 300)
    ctx.fillStyle = '#493a4b'
    ctx.font = `500 25px "Readex Pro Variable"`
    const description = rtl
      ? 'من التدريب العملي على تطوير الواجهات الأمامية. كل مربع يمثل ساعة واحدة.'
      : 'of practical Frontend Development training. Each square is one hour.'
    ctx.fillText(description, rtl ? 1500 : 700, 390, 800)

    const colors = ['#875780', '#a25b8c', '#b76599', '#d47d9b', '#e695a5', '#efadb5']
    const gap = 12
    const cell = 44
    for (let index = 0; index < item.hours; index += 1) {
      const column = index % 20
      const row = Math.floor(index / 20)
      ctx.fillStyle = colors[row] ?? colors[colors.length - 1]
      ctx.beginPath()
      ctx.roundRect(700 + column * (cell + gap), 460 + row * (cell + gap), cell, cell, 7)
      ctx.fill()
    }
    ctx.fillStyle = '#493a4b'
    ctx.font = `500 25px "Readex Pro Variable"`
    ctx.textAlign = rtl ? 'right' : 'left'
    ctx.fillText(
      rtl
        ? 'أُنجز التدريب بالشراكة مع صندوق عبد العزيز الغرير لتعليم اللاجئين.'
        : 'Completed in partnership with the Abdul Aziz Al Ghurair Refugee Education Fund.',
      rtl ? 1500 : 700,
      900,
      820,
    )
  }

  paint()
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return { texture, repaint: paint }
}

/** Two experience cards share the same soft linen style as the notes half of the wall. */
export function ExperienceWall({ experiences }: { experiences: readonly ExperienceItem[] }) {
  const { t, locale } = useLocale()
  const { portfolio } = usePortfolio()
  const item = experiences[0]
  const design = useMemo(
    () => item
      ? makeExperienceWallTexture(item, t(portfolio.profile.name), t(item.role), t(item.organization), locale === 'ar')
      : null,
    [item, locale, portfolio.profile.name, t],
  )

  useEffect(() => {
    if (!design) return
    repaintWhenFontsReady(design.repaint)
    return () => design.texture.dispose()
  }, [design])

  if (!design) return null

  return (
    <group>
      <RoundedBox args={[WALL.w + 0.16, WALL.h + 0.16, 0.05]} radius={0.03} smoothness={4} position={[0, 0, 0.025]}>
        <Pastel color="#d8aeb1" />
      </RoundedBox>
      <RoundedBox args={[WALL.w, WALL.h, 0.06]} radius={0.02} smoothness={4} position={[0, 0, 0.04]}>
        <Fuzzy color="#f4e4e0" bump={1.2} sheenColor="#fff2ea" emissive="#f4e4e0" emissiveIntensity={0.25} />
      </RoundedBox>
      <mesh position={[0, 0, 0.072]}>
        <planeGeometry args={[WALL.w - 0.08, WALL.h - 0.08]} />
        <meshStandardMaterial map={design.texture} roughness={0.92} emissive="#ffffff" emissiveMap={design.texture} emissiveIntensity={0.32} />
      </mesh>
    </group>
  )
}
