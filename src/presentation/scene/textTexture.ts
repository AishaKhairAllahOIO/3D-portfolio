import * as THREE from 'three'

const FONT = '"Readex Pro Variable"'
const hasArabic = (s: string) => /[\u0600-\u06FF]/.test(s)


function wrap(ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const test = line ? `${line} ${word}` : word
    if (line && ctx.measureText(test).width > maxWidth) {
      lines.push(line)
      line = word
    } else line = test
  }
  if (line) lines.push(line)
  return lines
}

function canvasTexture(w: number, h: number, paint: (ctx: CanvasRenderingContext2D) => void) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  const ctx = el.getContext('2d')
  if (!ctx) throw new Error('2D canvas is not supported')
  paint(ctx)
  const tex = new THREE.CanvasTexture(el)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  return {
    texture: tex,
    
    repaint: () => {
      ctx.clearRect(0, 0, w, h)
      paint(ctx)
      tex.needsUpdate = true
    },
  }
}


export function makeNoteTexture(paper: string, message: string, author: string) {
  const S = 320
  return canvasTexture(S, S, (ctx) => {
    ctx.fillStyle = paper
    ctx.fillRect(0, 0, S, S)
    
    const g = ctx.createLinearGradient(0, 0, S, S)
    g.addColorStop(0, 'rgba(255,255,255,0.28)')
    g.addColorStop(1, 'rgba(0,0,0,0.06)')
    ctx.fillStyle = g
    ctx.fillRect(0, 0, S, S)
    
    ctx.fillStyle = 'rgba(0,0,0,0.08)'
    ctx.beginPath()
    ctx.moveTo(S, S)
    ctx.lineTo(S - 46, S)
    ctx.lineTo(S, S - 46)
    ctx.fill()

    const rtl = hasArabic(message)
    ctx.fillStyle = '#4a3540'
    ctx.direction = rtl ? 'rtl' : 'ltr'
    ctx.textAlign = rtl ? 'right' : 'left'
    ctx.textBaseline = 'top'
    const x = rtl ? S - 28 : 28
    let size = 34
    let lines: string[] = []
    
    for (; size >= 20; size -= 2) {
      ctx.font = `500 ${size}px ${FONT}`
      lines = wrap(ctx, message, S - 56)
      if (lines.length * size * 1.3 <= S - 110) break
    }
    lines.forEach((l, i) => ctx.fillText(l, x, 30 + i * size * 1.3))

    if (author) {
      const aRtl = hasArabic(author)
      ctx.direction = aRtl ? 'rtl' : 'ltr'
      ctx.textAlign = aRtl ? 'right' : 'left'
      ctx.font = `600 24px ${FONT}`
      ctx.globalAlpha = 0.75
      ctx.fillText(author, aRtl ? S - 28 : 28, S - 52)
      ctx.globalAlpha = 1
    }
  })
}


export function makeSignTexture(text: string, bg: string, ink: string) {
  const W = 1024
  const H = 160
  return canvasTexture(W, H, (ctx) => {
    ctx.fillStyle = bg
    ctx.fillRect(0, 0, W, H)
    ctx.fillStyle = ink
    ctx.direction = hasArabic(text) ? 'rtl' : 'ltr'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    let size = 96
    ctx.font = `500 ${size}px ${FONT}`
    while (ctx.measureText(text).width > W - 80 && size > 30) {
      size -= 4
      ctx.font = `500 ${size}px ${FONT}`
    }
    ctx.fillText(text, W / 2, H / 2 + 4)
  })
}


export function makeSlotTexture() {
  const S = 128
  return canvasTexture(S, S, (ctx) => {
    ctx.strokeStyle = 'rgba(160,110,110,0.55)'
    ctx.lineWidth = 4
    ctx.setLineDash([10, 9])
    ctx.beginPath()
    ctx.roundRect(8, 8, S - 16, S - 16, 14)
    ctx.stroke()
  })
}


export function repaintWhenFontsReady(repaint: () => void) {
  if (typeof document === 'undefined' || !document.fonts) return
  void Promise.all([
    document.fonts.load('600 1em "Sora Variable"'),
    document.fonts.load('400 1em "Readex Pro Variable"'),
    document.fonts.ready,
  ]).then(repaint)
}

export interface CalendarMark {
  day: number
  color: string
}


export function makeCalendarTexture(opts: { month: string; year: string; weekdays: readonly string[]; daysInMonth: number; firstWeekday: number; today: number | null; marks: readonly CalendarMark[] }) {
  const W = 768
  const H = 1000
  return canvasTexture(W, H, (ctx) => {
    ctx.fillStyle = '#fffaf4'
    ctx.fillRect(0, 0, W, H)
    
    ctx.fillStyle = '#e8b4b8'
    ctx.fillRect(0, 0, W, 210)
    ctx.fillStyle = '#ffffff'
    ctx.direction = hasArabic(opts.month) ? 'rtl' : 'ltr'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.font = `600 92px ${FONT}`
    ctx.fillText(opts.month, W / 2, 98)
    ctx.font = `500 48px ${FONT}`
    ctx.globalAlpha = 0.9
    ctx.fillText(opts.year, W / 2, 168)
    ctx.globalAlpha = 1

    const cols = 7
    const gx = 44
    const cw = (W - gx * 2) / cols
    ctx.direction = 'ltr'
    ctx.fillStyle = '#b5546b'
    ctx.font = `600 34px ${FONT}`
    opts.weekdays.forEach((d, i) => ctx.fillText(d, gx + cw * (i + 0.5), 262))

    const rowH = 118
    const top = 310
    const byDay = new Map<number, string[]>()
    for (const m of opts.marks) byDay.set(m.day, [...(byDay.get(m.day) ?? []), m.color])
    for (let day = 1; day <= opts.daysInMonth; day++) {
      const idx = opts.firstWeekday + day - 1
      const cx = gx + cw * ((idx % cols) + 0.5)
      const cy = top + Math.floor(idx / cols) * rowH + 40
      const marks = byDay.get(day)
      if (opts.today === day) {
        ctx.fillStyle = '#cf8393'
        ctx.beginPath()
        ctx.arc(cx, cy, 40, 0, Math.PI * 2)
        ctx.fill()
      } else if (marks) {
        ctx.fillStyle = marks[0] + '55'
        ctx.beginPath()
        ctx.arc(cx, cy, 40, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.fillStyle = opts.today === day ? '#ffffff' : '#4a3540'
      ctx.font = `${marks || opts.today === day ? 600 : 500} 44px ${FONT}`
      ctx.fillText(String(day), cx, cy + 2)
      if (marks) {
        marks.slice(0, 3).forEach((c, i) => {
          ctx.fillStyle = c
          ctx.beginPath()
          ctx.arc(cx + (i - (Math.min(marks.length, 3) - 1) / 2) * 16, cy + 44, 6.5, 0, Math.PI * 2)
          ctx.fill()
        })
      }
    }
  })
}
