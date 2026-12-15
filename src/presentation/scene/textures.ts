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

/** What the laptop shows: a calm portfolio page. */
export function makeLaptopScreenTexture() {
  return makeTexture(640, 400, (ctx) => {
    const g = ctx.createLinearGradient(0, 0, 640, 400)
    g.addColorStop(0, '#fbeee9')
    g.addColorStop(1, '#ecd0d2')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, 640, 400)

    // top bar
    ctx.fillStyle = 'rgba(255,255,255,0.75)'
    ctx.fillRect(0, 0, 640, 46)
    ctx.fillStyle = C.charcoal
    ctx.font = `600 24px ${FONT_DISPLAY}`
    ctx.fillText('Aisha Khairallah', 28, 31)
    ctx.fillStyle = C.roseDeep
    for (let i = 0; i < 3; i++) {
      roundRect(ctx, 440 + i * 62, 20, 44, 7, 3.5)
      ctx.fill()
    }

    // headline
    ctx.fillStyle = C.charcoal
    ctx.font = `600 38px ${FONT_DISPLAY}`
    ctx.fillText('Selected work', 36, 108)

    // three arch thumbnails
    ;[C.rose, C.sage, C.sand].forEach((c, i) => {
      const x = 40 + i * 196
      ctx.fillStyle = '#ffffff'
      roundRect(ctx, x - 6, 136, 172, 232, 18)
      ctx.fill()
      ctx.fillStyle = c
      arch(ctx, x + 12, 152, 124, 150)
      ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,0.55)'
      ctx.beginPath()
      ctx.arc(x + 74, 232, 22, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = '#e7cfd0'
      roundRect(ctx, x + 10, 318, 96, 10, 5)
      ctx.fill()
      roundRect(ctx, x + 10, 338, 64, 10, 5)
      ctx.fill()
    })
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
