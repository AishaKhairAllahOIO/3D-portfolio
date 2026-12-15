import { useEffect, useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { Gold, Pastel } from '../Pastel'
import { C } from '../palette'

const PAGE = { w: 0.44, h: 0.035, d: 0.66 }

/** Ruled paper with a margin, a few lines of handwriting and a little doodle. */
function usePageTexture(side: 'left' | 'right') {
  const tex = useMemo(() => {
    const W = 512
    const H = 768
    const c = document.createElement('canvas')
    c.width = W
    c.height = H
    const ctx = c.getContext('2d')
    if (ctx) {
      ctx.fillStyle = '#fffcf7'
      ctx.fillRect(0, 0, W, H)
      // ruled lines
      ctx.strokeStyle = '#d9e4ea'
      ctx.lineWidth = 2
      for (let y = 110; y < H - 40; y += 36) {
        ctx.beginPath()
        ctx.moveTo(24, y)
        ctx.lineTo(W - 24, y)
        ctx.stroke()
      }
      // margin
      ctx.strokeStyle = '#f0b8c0'
      ctx.beginPath()
      const mx = side === 'left' ? W - 70 : 70
      ctx.moveTo(mx, 0)
      ctx.lineTo(mx, H)
      ctx.stroke()
      // handwriting: wobbly strokes
      ctx.strokeStyle = '#6b5560'
      ctx.lineWidth = 3
      ctx.lineCap = 'round'
      const seed = side === 'left' ? 3 : 8
      const rows = side === 'left' ? 9 : 5
      for (let r = 0; r < rows; r++) {
        const y = 104 + r * 36
        let x = side === 'left' ? 40 : 96
        const end = (side === 'left' ? 390 : 440) - ((r * seed * 37) % 120)
        ctx.beginPath()
        ctx.moveTo(x, y)
        while (x < end) {
          x += 9 + ((x * seed) % 7)
          ctx.quadraticCurveTo(x - 4, y - 10 - ((x * 3) % 6), x, y - ((x * seed) % 5))
        }
        ctx.stroke()
      }
      if (side === 'right') {
        // a heart doodle and a star
        ctx.strokeStyle = '#d97b92'
        ctx.lineWidth = 4
        ctx.beginPath()
        ctx.moveTo(256, 520)
        ctx.bezierCurveTo(200, 470, 160, 540, 256, 600)
        ctx.bezierCurveTo(352, 540, 312, 470, 256, 520)
        ctx.stroke()
        ctx.strokeStyle = '#d6aa6a'
        ctx.beginPath()
        for (let i = 0; i < 5; i++) {
          const a = (i * 4 * Math.PI) / 5 - Math.PI / 2
          ctx.lineTo(400 + Math.cos(a) * 28, 640 + Math.sin(a) * 28)
        }
        ctx.closePath()
        ctx.stroke()
      }
      // a soft shadow where the page curls into the spine
      const g = ctx.createLinearGradient(side === 'left' ? W : 0, 0, side === 'left' ? W - 90 : 90, 0)
      g.addColorStop(0, 'rgba(120,90,90,0.28)')
      g.addColorStop(1, 'rgba(120,90,90,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, W, H)
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [side])
  useEffect(() => () => tex.dispose(), [tex])
  return tex
}

/** One half of the open book: a block of paper whose top dips towards the spine. */
function PageBlock({ side }: { side: 'left' | 'right' }) {
  const map = usePageTexture(side)
  const geo = useMemo(() => {
    const g = new THREE.BoxGeometry(PAGE.w, PAGE.h, PAGE.d, 20, 1, 1)
    const p = g.attributes.position
    if (!p) return g
    for (let i = 0; i < p.count; i++) {
      if (p.getY(i) > 0) {
        // 0 at the outer edge, 1 at the spine
        const u = side === 'left' ? (p.getX(i) + PAGE.w / 2) / PAGE.w : 1 - (p.getX(i) + PAGE.w / 2) / PAGE.w
        p.setY(i, p.getY(i) - 0.016 * u * u * u)
      }
    }
    g.computeVertexNormals()
    return g
  }, [side])
  return (
    <mesh geometry={geo}>
      {/* box faces: +x, -x, +y (the page), -y, +z, -z */}
      <meshStandardMaterial attach="material-0" color="#f3ece2" roughness={0.9} />
      <meshStandardMaterial attach="material-1" color="#f3ece2" roughness={0.9} />
      <meshStandardMaterial attach="material-2" map={map} roughness={0.85} />
      <meshStandardMaterial attach="material-3" color="#f3ece2" roughness={0.9} />
      <meshStandardMaterial attach="material-4" color="#efe5d8" roughness={0.9} />
      <meshStandardMaterial attach="material-5" color="#efe5d8" roughness={0.9} />
    </mesh>
  )
}

/** A hardback notebook lying open: curved ruled pages with handwriting, a ribbon, a washi strip and a hexagonal pencil. */
export function Notebook() {
  return (
    <group rotation={[0, 0.18, 0]}>
      {/* hard cover, a little bigger than the pages */}
      <RoundedBox args={[1.0, 0.024, 0.74]} radius={0.01} smoothness={3} position={[0, 0.012, 0]}>
        <meshStandardMaterial color={C.roseDeep} roughness={0.7} />
      </RoundedBox>
      <group position={[-PAGE.w / 2 - 0.005, 0.024 + PAGE.h / 2, 0]}>
        <PageBlock side="left" />
      </group>
      <group position={[PAGE.w / 2 + 0.005, 0.024 + PAGE.h / 2, 0]}>
        <PageBlock side="right" />
      </group>
      {/* spine gutter */}
      <mesh position={[0, 0.03, 0]}>
        <boxGeometry args={[0.012, 0.02, 0.66]} />
        <meshStandardMaterial color="#e6d9cb" roughness={1} />
      </mesh>
      {/* ribbon bookmark with a gold end */}
      <mesh position={[0.02, 0.05, 0.38]} rotation={[0.08, 0, 0]}>
        <boxGeometry args={[0.018, 0.003, 0.2]} />
        <Pastel color={C.rose} roughness={0.5} />
      </mesh>
      <mesh position={[0.02, 0.047, 0.485]}>
        <boxGeometry args={[0.018, 0.004, 0.012]} />
        <Gold />
      </mesh>
      {/* washi tape strip on the right page */}
      <mesh position={[0.3, 0.0765, -0.27]} rotation={[-Math.PI / 2, 0, 0.35]}>
        <planeGeometry args={[0.13, 0.028]} />
        <meshStandardMaterial color={C.lilac} roughness={0.7} transparent opacity={0.9} />
      </mesh>
      {/* hexagonal pencil with a sharpened tip and an eraser */}
      <group position={[0.08, 0.092, 0.12]} rotation={[0, 0.9, Math.PI / 2]}>
        <mesh>
          <cylinderGeometry args={[0.014, 0.014, 0.46, 6]} />
          <Pastel color={C.gold} roughness={0.5} />
        </mesh>
        <mesh position={[0, -0.255, 0]}>
          <coneGeometry args={[0.014, 0.05, 6]} />
          <Pastel color="#e8cfae" />
        </mesh>
        <mesh position={[0, -0.285, 0]}>
          <coneGeometry args={[0.005, 0.012, 6]} />
          <Pastel color={C.charcoal} />
        </mesh>
        <mesh position={[0, 0.245, 0]}>
          <cylinderGeometry args={[0.0145, 0.0145, 0.028, 12]} />
          <Gold />
        </mesh>
        <mesh position={[0, 0.268, 0]}>
          <cylinderGeometry args={[0.0135, 0.0135, 0.022, 12]} />
          <Pastel color={C.rose} roughness={0.9} />
        </mesh>
      </group>
    </group>
  )
}
