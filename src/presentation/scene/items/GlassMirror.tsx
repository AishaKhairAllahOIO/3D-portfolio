import { useEffect, useMemo, type ReactNode } from 'react'
import { MeshReflectorMaterial } from '@react-three/drei'
import * as THREE from 'three'

// Planar reflections cost a full extra scene render per mirror per frame.
// On tiled mobile GPUs (Mali, Adreno) this is too expensive, so we fall back
// to a plain tinted surface that still reads as glass.
const IS_MOBILE = typeof window !== 'undefined' && window.innerWidth < 820

/** Two soft diagonal streaks of light, the way a window reflects on polished glass. */
function useSheenTexture(rawUv: { w: number; h: number } | null) {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 256
    c.height = 256
    const ctx = c.getContext('2d')
    if (ctx) {
      ctx.clearRect(0, 0, 256, 256)
      ctx.translate(128, 128)
      ctx.rotate(-0.62)
      const streak = (x: number, w: number, a: number) => {
        const g = ctx.createLinearGradient(x - w, 0, x + w, 0)
        g.addColorStop(0, 'rgba(255,255,255,0)')
        g.addColorStop(0.5, `rgba(255,255,255,${a})`)
        g.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.fillStyle = g
        ctx.fillRect(x - w, -300, w * 2, 600)
      }
      streak(-30, 34, 0.5)
      streak(34, 12, 0.32)
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    // shape geometries carry raw x/y as UVs: map the pane back to 0..1
    if (rawUv) {
      t.repeat.set(1 / rawUv.w, 1 / rawUv.h)
      t.offset.set(0.5, 0)
    }
    return t
  }, [rawUv])
  useEffect(() => () => tex.dispose(), [tex])
  return tex
}

/**
 * A real mirror: it reflects the room (a planar reflection), has a faint cool tint like glass,
 * and shows streaks of light on top. `children` is the geometry of the glass pane, facing +z.
 *
 * On mobile the planar reflection is replaced with a cheap tinted surface — each
 * MeshReflectorMaterial triggers a full scene re-render, and two mirrors means 3×
 * renders per frame which tanks framerates on tiled GPUs.
 */
export function GlassMirror({ geometry, w, h, rawUv = false, resolution = 256 }: { geometry: THREE.BufferGeometry; w: number; h: number; rawUv?: boolean; resolution?: number }): ReactNode {
  const raw = useMemo(() => (rawUv ? { w, h } : null), [rawUv, w, h])
  const sheen = useSheenTexture(raw)
  return (
    <group>
      <mesh geometry={geometry}>
        {IS_MOBILE ? (
          // Cheap stand-in: looks like glass without the reflection render pass
          <meshStandardMaterial
            color="#dbe6ea"
            roughness={0.12}
            metalness={0.55}
            transparent
            opacity={0.82}
            depthWrite={false}
          />
        ) : (
          <MeshReflectorMaterial
            mirror={0.92}
            resolution={resolution}
            blur={[0, 0]}
            mixBlur={0}
            mixStrength={1.15}
            roughness={0.12}
            metalness={0.2}
            color="#dbe6ea"
            depthScale={0}
          />
        )}
      </mesh>
      {/* sheen across the pane */}
      <mesh geometry={geometry} position={[0, 0, 0.004]}>
        <meshBasicMaterial map={sheen} transparent opacity={0.55} blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}
