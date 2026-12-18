import * as THREE from 'three'
import { C, FONT_BODY, FONT_DISPLAY, isLight } from './palette'

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void

/**
 * Draws onto a canvas and wraps it as a texture.
 * Draws again once web fonts have loaded, so text never stays in the fallback font.
 */
function makeTexture(w: number, h: number, draw: Draw, repeat?: [number, number]) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  const ctx = el.getContext('2d')
  if (!ctx) throw new Error('2D canvas is not supported')
  draw(ctx, w, h)

  const tex = new THREE.CanvasTexture(el)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  if (repeat) {
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(...repeat)
  }
  void document.fonts?.ready.then(() => {
    ctx.clearRect(0, 0, w, h)
    draw(ctx, w, h)
    tex.needsUpdate = true
  })
  return tex
}

function roundRect(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath()
  ctx.moveTo(x + r, y)
  ctx.arcTo(x + w, y, x + w, y + h, r)
  ctx.arcTo(x + w, y + h, x, y + h, r)
  ctx.arcTo(x, y + h, x, y, r)
  ctx.arcTo(x, y, x + w, y, r)
  ctx.closePath()
}

function arch(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number) {
  const r = w / 2
  ctx.beginPath()
  ctx.moveTo(x, y + h)
  ctx.lineTo(x, y + r)
  ctx.arc(x + r, y + r, r, Math.PI, 0)
  ctx.lineTo(x + w, y + h)
  ctx.closePath()
}

function heart(ctx: CanvasRenderingContext2D, cx: number, cy: number, size: number) {
  const k = size / 2
  ctx.beginPath()
  ctx.moveTo(cx, cy + 0.9 * k)
  ctx.bezierCurveTo(cx - 1.5 * k, cy - 0.1 * k, cx - 1.1 * k, cy - 1.0 * k, cx, cy - 0.45 * k)
  ctx.bezierCurveTo(cx + 1.1 * k, cy - 1.0 * k, cx + 1.5 * k, cy - 0.1 * k, cx, cy + 0.9 * k)
  ctx.closePath()
}

/** Light oak planks. */
export function makeFloorTexture(repeat: [number, number] = [4, 3]) {
  return makeTexture(
    256,
    256,
    (ctx) => {
      ctx.fillStyle = C.floor
      ctx.fillRect(0, 0, 256, 256)
      ctx.strokeStyle = C.floorLine
      ctx.lineWidth = 2
      for (let i = 0; i < 4; i++) {
        const y = i * 64
        ctx.beginPath()
        ctx.moveTo(0, y)
        ctx.lineTo(256, y)
        ctx.stroke()
        const x = i % 2 === 0 ? 70 : 190
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x, y + 64)
        ctx.stroke()
      }
    },
    repeat,
  )
}

/** What the laptop shows: a mini-browser with project thumbnails. */
export function makeLaptopScreenTexture() {
  return makeTexture(640, 400, (ctx) => {
    // ── background ───────────────────────────────────────────
    ctx.fillStyle = '#faf4f1'
    ctx.fillRect(0, 0, 640, 400)

    // ── browser chrome bar ───────────────────────────────────
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, 640, 52)
    // bottom border of chrome
    ctx.fillStyle = '#f0d3d6'
    ctx.fillRect(0, 51, 640, 1)

    // 3 traffic-light dots
    const dots = ['#ff6058', '#febc2e', '#28c840'] as const
    dots.forEach((color, i) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(20 + i * 22, 26, 7, 0, Math.PI * 2)
      ctx.fill()
    })

    // URL pill
    ctx.fillStyle = '#f5eaec'
    roundRect(ctx, 108, 13, 320, 26, 13)
    ctx.fill()
    ctx.fillStyle = '#9e7080'
    ctx.font = `500 14px ${FONT_BODY}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('aisha.dev/selected-work', 268, 26)
    ctx.textAlign = 'start'
    ctx.textBaseline = 'alphabetic'

    // ── page content ─────────────────────────────────────────

    // title + blinking caret (drawn as a static rect; it "blinks" on first render)
    ctx.fillStyle = '#4a2b3a'
    ctx.font = `700 42px ${FONT_DISPLAY}`
    ctx.textBaseline = 'alphabetic'
    ctx.fillText('Selected work', 36, 118)
    // caret
    const titleWidth = ctx.measureText('Selected work').width
    ctx.fillStyle = '#c45a78'
    ctx.fillRect(36 + titleWidth + 4, 80, 4, 38)

    // ── 3 project thumbnail cards ────────────────────────────
    const cards: Array<{ label: string; bg: string }> = [
      { label: 'School Management', bg: '#fce4e8' },
      { label: 'Kanbot', bg: '#e8e0f5' },
      { label: 'Sakan Go', bg: '#d9f0e3' },
    ]
    cards.forEach(({ label, bg }, i) => {
      const x = 36 + i * 196
      const y = 140
      const w = 172
      const h = 160

      // card shadow
      ctx.fillStyle = 'rgba(160,90,100,0.08)'
      roundRect(ctx, x + 3, y + 5, w, h, 16)
      ctx.fill()

      // card body
      ctx.fillStyle = bg
      roundRect(ctx, x, y, w, h, 16)
      ctx.fill()

      // project name
      ctx.fillStyle = '#4a2b3a'
      ctx.font = `600 17px ${FONT_BODY}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(label, x + w / 2, y + h / 2)
    })
    ctx.textAlign = 'start'
    ctx.textBaseline = 'alphabetic'

    // ── "Open projects" button ───────────────────────────────
    ctx.fillStyle = '#c45a78'
    roundRect(ctx, 36, 322, 164, 46, 23)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = `700 18px ${FONT_BODY}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('Open projects', 36 + 82, 345)
    ctx.textAlign = 'start'
    ctx.textBaseline = 'alphabetic'
  })
}

/** Lock screen of the phone. */
export function makePhoneScreenTexture() {
  return makeTexture(200, 400, (ctx, w, h) => {
    const g = ctx.createLinearGradient(0, 0, 0, h)
    g.addColorStop(0, '#f3d3d0')
    g.addColorStop(1, '#c9b5dc')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = '#fff'
    ctx.textAlign = 'center'
    ctx.font = `600 64px ${FONT_DISPLAY}`
    ctx.fillText('10:10', w / 2, 130)
    ctx.fillStyle = 'rgba(255,255,255,0.9)'
    heart(ctx, w / 2, 260, 70)
    ctx.fill()
  })
}

/** A magazine cover: serif masthead + an arch of colour. */
export function makeMagazineTexture(bg: string) {
  return makeTexture(220, 300, (ctx) => {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, 220, 300)
    ctx.fillStyle = C.charcoal
    ctx.textAlign = 'center'
    ctx.font = `700 38px ${FONT_DISPLAY}`
    ctx.fillText('ATELIER', 110, 62)
    ctx.fillStyle = 'rgba(255,255,255,0.7)'
    arch(ctx, 55, 88, 110, 150)
    ctx.fill()
    ctx.fillStyle = C.gold
    ctx.beginPath()
    ctx.arc(110, 178, 24, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = 'rgba(74,53,64,0.7)'
    roundRect(ctx, 50, 262, 120, 8, 4)
    ctx.fill()
  })
}

/** Spine of a skill book: gold bands and the skill name reading top to bottom. */
export function makeSpineTexture(name: string, bg: string) {
  return makeTexture(96, 512, (ctx, w, h) => {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, w, h)
    ctx.fillStyle = C.gold
    for (const y of [26, 38, h - 38, h - 26]) ctx.fillRect(10, y, w - 20, 4)
    ctx.save()
    ctx.translate(w / 2, h / 2)
    ctx.rotate(Math.PI / 2)
    ctx.fillStyle = isLight(bg) ? C.charcoal : '#ffffff'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    let size = 44
    ctx.font = `600 ${size}px ${FONT_BODY}`
    const maxWidth = h - 150
    while (ctx.measureText(name).width > maxWidth && size > 18) {
      size -= 2
      ctx.font = `600 ${size}px ${FONT_BODY}`
    }
    ctx.fillText(name, 0, 2)
    ctx.restore()
  })
}

/** The window, as sunlight lying on the floor: a bright arch with the window bars as soft shadows. */
export function makeSunPatchTexture() {
  return makeTexture(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h)
    ctx.filter = 'blur(5px)'
    ctx.fillStyle = 'rgba(255,236,196,0.95)'
    ctx.beginPath()
    ctx.moveTo(30, h - 30)
    ctx.lineTo(30, h * 0.42)
    ctx.arc(w / 2, h * 0.42, w / 2 - 30, Math.PI, 0)
    ctx.lineTo(w - 30, h - 30)
    ctx.closePath()
    ctx.fill()
    ctx.globalCompositeOperation = 'destination-out'
    ctx.fillStyle = 'rgba(0,0,0,1)'
    ctx.fillRect(30, h * 0.55, w - 60, 9)
    ctx.fillRect(w / 2 - 4, 30, 8, h - 60)
    ctx.globalCompositeOperation = 'source-over'
    ctx.filter = 'none'
  })
}
