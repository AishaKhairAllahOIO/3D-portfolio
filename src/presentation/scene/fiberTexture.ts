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

function paint(w: number, h: number, draw: (ctx: CanvasRenderingContext2D) => void): THREE.CanvasTexture {
  const el = document.createElement('canvas')
  el.width = w
  el.height = h
  const ctx = el.getContext('2d')
  if (!ctx) throw new Error('2D canvas is not supported')
  draw(ctx)
  const texture = new THREE.CanvasTexture(el)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/** Neutral-grey colour variation of individual hairs. Tinted by the material colour, so any fur colour can use it. */
export function useHairTexture(): THREE.CanvasTexture {
  return useMemo(() => {
    if (hair) return hair
    let seed = 11
    const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647)
    const texture = paint(512, 512, (ctx) => {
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
    texture.wrapS = texture.wrapT = THREE.RepeatWrapping
    texture.repeat.set(2, 2)
    hair = texture
    return texture
  }, [])
}
