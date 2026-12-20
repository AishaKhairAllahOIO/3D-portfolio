import * as THREE from 'three'
import { C, FONT_BODY, FONT_DISPLAY, isLight } from './palette'

type Draw = (ctx: CanvasRenderingContext2D, w: number, h: number) => void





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


export function makeLaptopScreenTexture() {
  return makeTexture(640, 400, (ctx) => {
    
    ctx.fillStyle = '#faf4f1'
    ctx.fillRect(0, 0, 640, 400)

    
    ctx.fillStyle = '#ffffff'
    ctx.fillRect(0, 0, 640, 52)
    
    ctx.fillStyle = '#f0d3d6'
    ctx.fillRect(0, 51, 640, 1)

    
    const dots = ['#ff6058', '#febc2e', '#28c840'] as const
    dots.forEach((color, i) => {
      ctx.fillStyle = color
      ctx.beginPath()
      ctx.arc(20 + i * 22, 26, 7, 0, Math.PI * 2)
      ctx.fill()
    })

    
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

    

    
    ctx.fillStyle = '#4a2b3a'
    ctx.font = `700 42px ${FONT_DISPLAY}`
    ctx.textBaseline = 'alphabetic'
    ctx.fillText('Selected work', 36, 118)
    
    const titleWidth = ctx.measureText('Selected work').width
    ctx.fillStyle = '#c45a78'
    ctx.fillRect(36 + titleWidth + 4, 80, 4, 38)

    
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

      
      ctx.fillStyle = 'rgba(160,90,100,0.08)'
      roundRect(ctx, x + 3, y + 5, w, h, 16)
      ctx.fill()

      
      ctx.fillStyle = bg
      roundRect(ctx, x, y, w, h, 16)
      ctx.fill()

      
      ctx.fillStyle = '#4a2b3a'
      ctx.font = `600 17px ${FONT_BODY}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillText(label, x + w / 2, y + h / 2)
    })
    ctx.textAlign = 'start'
    ctx.textBaseline = 'alphabetic'

    
    ctx.fillStyle = '#c45a78'
    roundRect(ctx, 36, 322, 164, 46, 23)
    ctx.fill()
    ctx.fillStyle = '#ffffff'
    ctx.font = `600 18px ${FONT_BODY}`
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.fillText('Open projects', 36 + 82, 345)
    ctx.textAlign = 'start'
    ctx.textBaseline = 'alphabetic'
  })
}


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
