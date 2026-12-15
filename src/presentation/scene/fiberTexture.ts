import { useMemo } from 'react'
import * as THREE from 'three'

let shared: THREE.CanvasTexture | null = null

/** A greyscale texture of tiny fibres, drawn once and shared by every fuzzy material. */
export function useFiberTexture(): THREE.CanvasTexture {
  return useMemo(() => {
    if (shared) return shared
    const size = 256
    const el = document.createElement('canvas')
    el.width = el.height = size
    const ctx = el.getContext('2d')
    if (!ctx) throw new Error('2D canvas is not supported')
    ctx.fillStyle = '#808080'
    ctx.fillRect(0, 0, size, size)
    // a seeded pseudo random, so the texture is the same on every visit
    let seed = 7
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    for (let i = 0; i < 2600; i++) {
      const x = rnd() * size
      const y = rnd() * size
      const a = rnd() * Math.PI * 2
      const l = 4 + rnd() * 9
      ctx.strokeStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.35)' : 'rgba(0,0,0,0.35)'
      ctx.lineWidth = 0.8 + rnd() * 0.8
      ctx.beginPath()
      ctx.moveTo(x, y)
      ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l)
      ctx.stroke()
    }
    const tex = new THREE.CanvasTexture(el)
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping
    tex.repeat.set(3, 3)
    shared = tex
    return tex
  }, [])
}

let hair: THREE.CanvasTexture | null = null
let shellAlpha: THREE.CanvasTexture | null = null
let eye: THREE.CanvasTexture | null = null

function paint(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void, srgb = true) {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  const ctx = el.getContext('2d')
  if (!ctx) throw new Error('2D canvas is not supported')
  draw(ctx)
  const t = new THREE.CanvasTexture(el)
  if (srgb) t.colorSpace = THREE.SRGBColorSpace
  return t
}

/** Neutral-grey colour variation of individual hairs. Tinted by the material colour, so any fur colour can use it. */
export function useHairTexture(): THREE.CanvasTexture {
  return useMemo(() => {
    if (hair) return hair
    let seed = 11
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    hair = paint(512, 512, (ctx) => {
      ctx.fillStyle = '#dcdcdc'
      ctx.fillRect(0, 0, 512, 512)
      for (let i = 0; i < 9000; i++) {
        const x = rnd() * 512
        const y = rnd() * 512
        const a = Math.PI / 2 + (rnd() - 0.5) * 0.7
        const l = 8 + rnd() * 16
        const v = rnd()
        ctx.strokeStyle = v > 0.55 ? `rgba(255,255,255,${0.25 + rnd() * 0.3})` : `rgba(90,90,90,${0.12 + rnd() * 0.25})`
        ctx.lineWidth = 0.7 + rnd() * 0.9
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l)
        ctx.stroke()
      }
    })
    hair.wrapS = hair.wrapT = THREE.RepeatWrapping
    hair.repeat.set(2, 2)
    return hair
  }, [])
}

/** Many small opaque specks on black: the outer "shells" of fur use it to cut a fuzzy, hairy outline. */
export function useShellAlpha(): THREE.CanvasTexture {
  return useMemo(() => {
    if (shellAlpha) return shellAlpha
    let seed = 5
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    shellAlpha = paint(
      256,
      256,
      (ctx) => {
        ctx.fillStyle = '#000'
        ctx.fillRect(0, 0, 256, 256)
        for (let i = 0; i < 2400; i++) {
          ctx.fillStyle = `rgba(255,255,255,${0.5 + rnd() * 0.5})`
          ctx.beginPath()
          ctx.arc(rnd() * 256, rnd() * 256, 0.8 + rnd() * 1.4, 0, Math.PI * 2)
          ctx.fill()
        }
      },
      false,
    )
    shellAlpha.wrapS = shellAlpha.wrapT = THREE.RepeatWrapping
    shellAlpha.repeat.set(4, 4)
    return shellAlpha
  }, [])
}

/** A cat's eye wrapped round a sphere: pale rim, amber-green iris, a vertical pupil and a glint. The centre faces +z. */
export function useCatEyeTexture(): THREE.CanvasTexture {
  return useMemo(() => {
    if (eye) return eye
    eye = paint(512, 256, (ctx) => {
      ctx.fillStyle = '#f3ecdc'
      ctx.fillRect(0, 0, 512, 256)
      const cx = 256
      const cy = 128
      const g = ctx.createRadialGradient(cx, cy, 6, cx, cy, 76)
      g.addColorStop(0, '#f0d36a')
      g.addColorStop(0.55, '#b7b043')
      g.addColorStop(0.9, '#5f7f3b')
      g.addColorStop(1, '#2d4526')
      ctx.fillStyle = g
      ctx.beginPath()
      ctx.arc(cx, cy, 76, 0, Math.PI * 2)
      ctx.fill()
      // fine lines in the iris
      ctx.strokeStyle = 'rgba(60,70,20,0.35)'
      ctx.lineWidth = 1.5
      for (let i = 0; i < 40; i++) {
        const a = (i / 40) * Math.PI * 2
        ctx.beginPath()
        ctx.moveTo(cx + Math.cos(a) * 20, cy + Math.sin(a) * 20)
        ctx.lineTo(cx + Math.cos(a) * 72, cy + Math.sin(a) * 72)
        ctx.stroke()
      }
      ctx.fillStyle = '#120c0c'
      ctx.beginPath()
      ctx.ellipse(cx, cy, 15, 58, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,0.95)'
      ctx.beginPath()
      ctx.arc(cx - 22, cy - 26, 11, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,0.5)'
      ctx.beginPath()
      ctx.arc(cx + 24, cy + 28, 5, 0, Math.PI * 2)
      ctx.fill()
    })
    eye.offset.set(0.25, 0)
    eye.wrapS = THREE.RepeatWrapping
    return eye
  }, [])
}
