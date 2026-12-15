import { useEffect, useMemo } from 'react'
import { Gold } from '../Pastel'
import { PAINTINGS, makePaintingTexture, type PaintingKind } from '../paintings'

type Palette = keyof typeof PAINTINGS

/** Glass in front of a picture: nearly clear, but it catches the light a little. */
export function Glass({ w, h }: { w: number; h: number }) {
  return (
    <mesh position={[0, 0, 0.03]}>
      <planeGeometry args={[w, h]} />
      <meshPhysicalMaterial color="#ffffff" transparent opacity={0.1} roughness={0.04} metalness={0} clearcoat={1} clearcoatRoughness={0.05} envMapIntensity={1.4} depthWrite={false} />
    </mesh>
  )
}

/**
 * A framed picture, built like a real one: a gold frame with depth, a white mat, a painted canvas
 * and glass in front. Local +z points out of the wall; origin at the middle of the picture.
 */
export function ArtPrint({ w = 0.5, h = 0.65, kind = 'sunset', palette = 'rose', seed = 1 }: { w?: number; h?: number; kind?: PaintingKind; palette?: Palette; seed?: number }) {
  const frame = 0.028
  const mat = 0.05
  const aw = w - (frame + mat) * 2
  const ah = h - (frame + mat) * 2
  const tex = useMemo(() => makePaintingTexture(kind, PAINTINGS[palette], aw / ah, seed), [kind, palette, aw, ah, seed])
  useEffect(() => () => tex.dispose(), [tex])
  return (
    <group>
      {[
        [0, h / 2 - frame / 2, w, frame],
        [0, -h / 2 + frame / 2, w, frame],
        [-w / 2 + frame / 2, 0, frame, h],
        [w / 2 - frame / 2, 0, frame, h],
      ].map(([x, y, bw, bh], i) => (
        <mesh key={i} position={[x, y, 0.022]}>
          <boxGeometry args={[bw, bh, 0.044]} />
          <Gold />
        </mesh>
      ))}
      {/* the mat, with a thin shadow line where the picture sits below it */}
      <mesh position={[0, 0, 0.006]}>
        <planeGeometry args={[w - frame * 2, h - frame * 2]} />
        <meshStandardMaterial color="#fffaf2" roughness={1} />
      </mesh>
      <mesh position={[0, 0, 0.01]}>
        <planeGeometry args={[aw + 0.008, ah + 0.008]} />
        <meshBasicMaterial color="#d9c8bb" />
      </mesh>
      <mesh position={[0, 0, 0.012]}>
        <planeGeometry args={[aw, ah]} />
        <meshStandardMaterial map={tex} roughness={0.85} emissive="#ffffff" emissiveMap={tex} emissiveIntensity={0.22} />
      </mesh>
      <Glass w={w - frame * 2} h={h - frame * 2} />
    </group>
  )
}
