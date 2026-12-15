import * as THREE from 'three'

export type PaintingKind = 'sunset' | 'abstract' | 'botanical'

export interface PaintingColors {
  sky: [string, string]
  sun: string
  hills: [string, string, string]
  accent: string
}

export const PAINTINGS: Record<'rose' | 'sage' | 'terracotta' | 'lilac', PaintingColors> = {
  rose: { sky: ['#fbe3dc', '#f4c4c8'], sun: '#fff1d6', hills: ['#e7a9ae', '#cf8393', '#a96a7c'], accent: '#c97787' },
  sage: { sky: ['#f6efe2', '#e2dfc7'], sun: '#fff6df', hills: ['#b9cdb3', '#8fae92', '#6a8d73'], accent: '#7ea183' },
  terracotta: { sky: ['#fbe9d6', '#f2c9a8'], sun: '#fff4dc', hills: ['#e8b08f', '#d48b66', '#a9654a'], accent: '#c97752' },
  lilac: { sky: ['#f3ecf6', '#d9cdea'], sun: '#fff6ee', hills: ['#cdbfe3', '#a898c9', '#7f6fa6'], accent: '#9486bd' },
}

/** Small seeded random numbers, so a painting looks the same on every visit. */
function rng(seed: number) {
  let s = seed >>> 0 || 1
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296)
}

function canvas(w: number, h: number) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  const ctx = el.getContext('2d')
  if (!ctx) throw new Error('2D canvas is not supported')
  return { el, ctx }
}

/** The weave of real canvas plus a touch of grain, drawn on top so flat colour never looks flat. */
function finish(ctx: CanvasRenderingContext2D, w: number, h: number, rand: () => number, weave = true) {
  if (weave) {
    ctx.globalAlpha = 0.06
    ctx.strokeStyle = '#6b5048'
    ctx.lineWidth = 1
    for (let x = 0; x < w; x += 3) {
      ctx.beginPath()
      ctx.moveTo(x, 0)
      ctx.lineTo(x, h)
      ctx.stroke()
    }
    for (let y = 0; y < h; y += 3) {
      ctx.beginPath()
      ctx.moveTo(0, y)
      ctx.lineTo(w, y)
      ctx.stroke()
    }
  }
  ctx.globalAlpha = 0.05
  for (let i = 0; i < 2500; i++) {
    ctx.fillStyle = rand() > 0.5 ? '#ffffff' : '#503030'
    ctx.fillRect(rand() * w, rand() * h, 1.6, 1.6)
  }
  ctx.globalAlpha = 1
  // a little darkening toward the edges, like light falling on a hung picture
  const g = ctx.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.max(w, h) * 0.75)
  g.addColorStop(0, 'rgba(0,0,0,0)')
  g.addColorStop(1, 'rgba(60,30,30,0.16)')
  ctx.fillStyle = g
  ctx.fillRect(0, 0, w, h)
}

/** Brush marks: many short, slightly transparent strokes that follow a direction. */
function strokes(ctx: CanvasRenderingContext2D, rand: () => number, area: [number, number, number, number], color: string, count: number, len: number, angle: number) {
  ctx.lineCap = 'round'
  for (let i = 0; i < count; i++) {
    const x = area[0] + rand() * area[2]
    const y = area[1] + rand() * area[3]
    const a = angle + (rand() - 0.5) * 0.5
    const l = len * (0.5 + rand())
    ctx.globalAlpha = 0.05 + rand() * 0.1
    ctx.strokeStyle = color
    ctx.lineWidth = 2 + rand() * 5
    ctx.beginPath()
    ctx.moveTo(x, y)
    ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l)
    ctx.stroke()
  }
  ctx.globalAlpha = 1
}

/** A painted landscape: a glowing sky, a low sun and three layers of hills. */
function sunset(ctx: CanvasRenderingContext2D, w: number, h: number, c: PaintingColors, rand: () => number) {
  const sky = ctx.createLinearGradient(0, 0, 0, h)
  sky.addColorStop(0, c.sky[0])
  sky.addColorStop(1, c.sky[1])
  ctx.fillStyle = sky
  ctx.fillRect(0, 0, w, h)
  const sx = w * (0.4 + rand() * 0.2)
  const sy = h * 0.5
  const glow = ctx.createRadialGradient(sx, sy, 0, sx, sy, w * 0.6)
  glow.addColorStop(0, c.sun)
  glow.addColorStop(0.25, c.sun + 'cc')
  glow.addColorStop(1, 'rgba(255,255,255,0)')
  ctx.fillStyle = glow
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = c.sun
  ctx.beginPath()
  ctx.arc(sx, sy, w * 0.11, 0, Math.PI * 2)
  ctx.fill()
  strokes(ctx, rand, [0, 0, w, h * 0.6], '#ffffff', 160, 70, 0)

  c.hills.forEach((col, i) => {
    const base = h * (0.58 + i * 0.13)
    ctx.fillStyle = col
    ctx.beginPath()
    ctx.moveTo(0, h)
    ctx.lineTo(0, base)
    const k = 3 + i
    for (let j = 0; j <= k; j++) {
      const x = (j / k) * w
      const y = base - Math.sin(j * 1.7 + i * 2 + rand()) * h * 0.06
      ctx.quadraticCurveTo(x - w / k / 2, y - h * 0.05 * (rand() + 0.3), x, y)
    }
    ctx.lineTo(w, h)
    ctx.closePath()
    ctx.fill()
    strokes(ctx, rand, [0, base - h * 0.08, w, h - base], i % 2 ? '#ffffff' : '#3a2530', 140, 46, Math.PI / 2.4)
  })
}

/** Soft modern shapes: an arch, a sun and a ground line, like a boho print. */
function abstract(ctx: CanvasRenderingContext2D, w: number, h: number, c: PaintingColors, rand: () => number) {
  ctx.fillStyle = '#fbf2e8'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = c.hills[0]
  ctx.beginPath()
  ctx.moveTo(w * 0.18, h * 0.86)
  ctx.lineTo(w * 0.18, h * 0.42)
  ctx.arc(w * 0.5, h * 0.42, w * 0.32, Math.PI, 0)
  ctx.lineTo(w * 0.82, h * 0.86)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = c.hills[1]
  ctx.beginPath()
  ctx.arc(w * 0.5, h * 0.46, w * 0.2, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = c.sun
  ctx.beginPath()
  ctx.arc(w * 0.5, h * 0.46, w * 0.1, 0, Math.PI * 2)
  ctx.fill()
  ctx.fillStyle = c.hills[2]
  ctx.beginPath()
  ctx.ellipse(w * 0.5, h * 0.88, w * 0.34, h * 0.07, 0, Math.PI, 0)
  ctx.fill()
  strokes(ctx, rand, [w * 0.15, h * 0.1, w * 0.7, h * 0.8], '#ffffff', 90, 40, 0.3)
}

/** A pressed-flower botanical on warm paper: curved stem, veined leaves and a blossom. */
function botanical(ctx: CanvasRenderingContext2D, w: number, h: number, c: PaintingColors, rand: () => number) {
  ctx.fillStyle = '#fbf3e8'
  ctx.fillRect(0, 0, w, h)
  const cx = w / 2
  ctx.strokeStyle = '#6f8f6f'
  ctx.lineWidth = 5
  ctx.lineCap = 'round'
  const top = h * 0.3
  ctx.beginPath()
  ctx.moveTo(cx, h * 0.92)
  ctx.bezierCurveTo(cx - w * 0.08, h * 0.7, cx + w * 0.07, h * 0.5, cx, top)
  ctx.stroke()
  const leaf = (x: number, y: number, a: number, s: number) => {
    ctx.save()
    ctx.translate(x, y)
    ctx.rotate(a)
    const g = ctx.createLinearGradient(0, 0, s, 0)
    g.addColorStop(0, '#6f9a78')
    g.addColorStop(1, '#a9c9a0')
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.bezierCurveTo(s * 0.3, -s * 0.28, s * 0.75, -s * 0.22, s, 0)
    ctx.bezierCurveTo(s * 0.75, s * 0.22, s * 0.3, s * 0.28, 0, 0)
    ctx.fill()
    ctx.strokeStyle = 'rgba(40,80,50,0.45)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(0, 0)
    ctx.lineTo(s * 0.92, 0)
    ctx.stroke()
    ctx.restore()
  }
  for (let i = 0; i < 5; i++) {
    const t = 0.15 + i * 0.16
    const y = h * (0.9 - t * 0.9)
    const side = i % 2 ? 1 : -1
    leaf(cx + side * 4, y, side > 0 ? -0.5 - rand() * 0.3 : Math.PI + 0.5 + rand() * 0.3, w * (0.2 + (1 - t) * 0.12))
  }
  // blossom
  const petals = 9
  for (let i = 0; i < petals; i++) {
    ctx.save()
    ctx.translate(cx, top)
    ctx.rotate((i / petals) * Math.PI * 2)
    const g = ctx.createLinearGradient(0, 0, 0, -w * 0.2)
    g.addColorStop(0, c.accent)
    g.addColorStop(1, c.sky[1])
    ctx.fillStyle = g
    ctx.beginPath()
    ctx.ellipse(0, -w * 0.11, w * 0.055, w * 0.11, 0, 0, Math.PI * 2)
    ctx.fill()
    ctx.restore()
  }
  ctx.fillStyle = '#e6b25c'
  ctx.beginPath()
  ctx.arc(cx, top, w * 0.04, 0, Math.PI * 2)
  ctx.fill()
}

/** Paints a picture onto a canvas texture. The aspect is the picture's width / height. */
export function makePaintingTexture(kind: PaintingKind, colors: PaintingColors, aspect: number, seed = 1) {
  const h = 640
  const w = Math.round(h * aspect)
  const { el, ctx } = canvas(w, h)
  const rand = rng(seed * 9973)
  if (kind === 'sunset') sunset(ctx, w, h, colors, rand)
  else if (kind === 'abstract') abstract(ctx, w, h, colors, rand)
  else botanical(ctx, w, h, colors, rand)
  finish(ctx, w, h, rand, kind !== 'botanical')
  const tex = new THREE.CanvasTexture(el)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return tex
}
