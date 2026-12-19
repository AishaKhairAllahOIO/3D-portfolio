import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { repaintWhenFontsReady } from '../textTexture'

const QUOTES = [
  `وكُلُّ سعيٍ سَيَجزي الله ساعيه،
هيهاتَ يذهب سعيُ المُحسنينَ هباء.`,
  `إذا شام الفتى برق المعالي
فأهون فائت طيبُ الرُّقاد`,
  `مهما طالَ الزّمان.. وأبعَدَتنا المَسافات
يبقَى فِينا الحَنِين.. خيطًا يلفُّ قُلوبنا!`,
  `لعَمرك إن حاوَلت مجدًا تنالُه
ما قِيمةُ الإنسان إن لم يُحاول!`,
]

const FONT = '"Readex Pro Variable"'

function makePageTexture(quote: string, isLeft: boolean): THREE.Texture {
  const W = 512
  const H = 640
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!

  const paint = () => {
    const grad = ctx.createLinearGradient(0, 0, W, H)
    grad.addColorStop(0, '#fdf6ee')
    grad.addColorStop(1, '#f5ead8')
    ctx.fillStyle = grad
    ctx.fillRect(0, 0, W, H)

    ctx.strokeStyle = 'rgba(180,140,120,0.18)'
    ctx.lineWidth = 1
    for (let y = 80; y < H - 40; y += 38) {
      ctx.beginPath()
      ctx.moveTo(28, y)
      ctx.lineTo(W - 28, y)
      ctx.stroke()
    }

    if (isLeft) {
      const sh = ctx.createLinearGradient(0, 0, 20, 0)
      sh.addColorStop(0, 'rgba(80,40,20,0.25)')
      sh.addColorStop(1, 'rgba(80,40,20,0)')
      ctx.fillStyle = sh
      ctx.fillRect(0, 0, 20, H)
    } else {
      const sh = ctx.createLinearGradient(W - 20, 0, W, 0)
      sh.addColorStop(0, 'rgba(80,40,20,0)')
      sh.addColorStop(1, 'rgba(80,40,20,0.25)')
      ctx.fillStyle = sh
      ctx.fillRect(W - 20, 0, 20, H)
    }

    if (!isLeft) {
      ctx.fillStyle = '#c08060'
      ctx.font = `600 36px ${FONT}`
      ctx.textAlign = 'center'
      ctx.fillText('❦', W / 2, 50)

      ctx.fillStyle = '#3d2416'
      ctx.direction = 'rtl'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'top'
      const lines = quote.split('\n')
      const lineH = 60
      const startY = (H - lines.length * lineH) / 2 - 10
      lines.forEach((line, i) => {
        let size = 36
        ctx.font = `500 ${size}px ${FONT}`
        while (ctx.measureText(line).width > W - 64 && size > 20) {
          size -= 2
          ctx.font = `500 ${size}px ${FONT}`
        }
        ctx.fillText(line, W / 2, startY + i * lineH)
      })
    } else {
      ctx.save()
      ctx.globalAlpha = 0.07
      ctx.font = `600 180px ${FONT}`
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ctx.fillStyle = '#c08060'
      ctx.fillText('اقتباسات', W / 2, H / 2)
      ctx.restore()
      ctx.fillStyle = 'rgba(140,90,60,0.4)'
      ctx.font = `400 22px ${FONT}`
      ctx.textAlign = 'center'
      ctx.fillText('اقتباسات', W / 2, H - 44)
    }
  }

  paint()
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 8
  const repaint = () => {
    ctx.clearRect(0, 0, W, H)
    paint()
    tex.needsUpdate = true
  }
  repaintWhenFontsReady(repaint)
  return tex
}

function makeCoverTexture(): THREE.Texture {
  const W = 512
  const H = 640
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')!
  const grad = ctx.createLinearGradient(0, 0, W, H)
  grad.addColorStop(0, '#6b2737')
  grad.addColorStop(1, '#4a1520')
  ctx.fillStyle = grad
  ctx.fillRect(0, 0, W, H)
  ctx.strokeStyle = 'rgba(210,170,90,0.7)'
  ctx.lineWidth = 6
  ctx.strokeRect(16, 16, W - 32, H - 32)
  ctx.lineWidth = 2
  ctx.strokeRect(26, 26, W - 52, H - 52)
  ctx.fillStyle = '#e8c87a'
  ctx.textAlign = 'center'
  ctx.direction = 'rtl'
  ctx.font = `600 54px ${FONT}`
  ctx.fillText('اقتباسات', W / 2, H / 2 - 20)
  ctx.font = `400 28px ${FONT}`
  ctx.globalAlpha = 0.7
  ctx.fillText('✦ ✦ ✦', W / 2, H / 2 + 36)
  ctx.globalAlpha = 1
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  repaintWhenFontsReady(() => { tex.needsUpdate = true })
  return tex
}

const BW = 0.13
const BD = 0.19
const BT = 0.010
const FLIP_DURATION = 0.65
const PAGE_INTERVAL = 9.0

export function QuoteBook() {
  const [quoteIdx, setQuoteIdx] = useState(0)
  const [flipping, setFlipping] = useState(false)
  const nextIdx = useRef(1)
  const coverTex = useMemo(() => makeCoverTexture(), [])
  const rightTex = useRef<THREE.Texture>(makePageTexture(QUOTES[0]!, false))
  const leftTex = useRef<THREE.Texture>(makePageTexture(QUOTES[0]!, true))
  const flipTex = useRef<THREE.Texture>(makePageTexture(QUOTES[1]!, false))
  const flipGroupRef = useRef<THREE.Group>(null)
  const flipProgress = useRef(0)
  const timer = useRef(0)
  const rightMeshRef = useRef<THREE.Mesh>(null)

  useEffect(() => {
    const next = (quoteIdx + 1) % QUOTES.length
    nextIdx.current = next
    flipTex.current.dispose()
    flipTex.current = makePageTexture(QUOTES[next]!, false)
  }, [quoteIdx])

  useFrame((_, dt) => {
    timer.current += dt
    if (!flipping && timer.current >= PAGE_INTERVAL) {
      timer.current = 0
      flipProgress.current = 0
      setFlipping(true)
    }
    if (flipping && flipGroupRef.current) {
      flipProgress.current = Math.min(1, flipProgress.current + dt / FLIP_DURATION)
      const p = flipProgress.current
      const t = p < 0.5 ? 2 * p * p : 1 - Math.pow(-2 * p + 2, 2) / 2
      flipGroupRef.current.rotation.z = t * Math.PI
      if (flipProgress.current >= 1) {
        const next = nextIdx.current
        rightTex.current.dispose()
        rightTex.current = makePageTexture(QUOTES[next]!, false)
        if (rightMeshRef.current) {
          const material = rightMeshRef.current.material as THREE.MeshStandardMaterial
          material.map = rightTex.current
          material.needsUpdate = true
        }
        setQuoteIdx(next)
        setFlipping(false)
        flipProgress.current = 0
        if (flipGroupRef.current) flipGroupRef.current.rotation.z = 0
      }
    }
  })

  const pageRot: [number, number, number] = [-Math.PI / 2, 0, 0]

  return (
    <group>
      <mesh position={[0, BT / 2, 0]}>
        <boxGeometry args={[BW * 2, BT, BD * 2]} />
        <meshStandardMaterial color="#f0e4d4" roughness={0.9} />
      </mesh>
      <mesh position={[0, 0.001, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[BW * 2, BD * 2]} />
        <meshStandardMaterial map={coverTex} roughness={0.7} />
      </mesh>
      <mesh position={[0, BT / 2 + 0.001, 0]}>
        <boxGeometry args={[0.006, BT + 0.004, BD * 2]} />
        <meshStandardMaterial color="#3d1018" roughness={0.7} />
      </mesh>
      <mesh position={[-BW / 2, BT + 0.001, 0]} rotation={pageRot}>
        <planeGeometry args={[BW, BD * 2]} />
        <meshStandardMaterial map={leftTex.current} roughness={0.8} />
      </mesh>
      {!flipping && (
        <mesh ref={rightMeshRef} position={[BW / 2, BT + 0.001, 0]} rotation={pageRot}>
          <planeGeometry args={[BW, BD * 2]} />
          <meshStandardMaterial map={rightTex.current} roughness={0.8} />
        </mesh>
      )}
      {flipping && (
        <group ref={flipGroupRef} position={[0, BT + 0.002, 0]}>
          <mesh position={[BW / 2, 0, 0]} rotation={pageRot}>
            <planeGeometry args={[BW, BD * 2]} />
            <meshStandardMaterial map={rightTex.current} roughness={0.8} />
          </mesh>
          <mesh position={[BW / 2, 0, 0]} rotation={[-Math.PI / 2, Math.PI, 0]}>
            <planeGeometry args={[BW, BD * 2]} />
            <meshStandardMaterial map={flipTex.current} roughness={0.8} />
          </mesh>
        </group>
      )}
    </group>
  )
}
