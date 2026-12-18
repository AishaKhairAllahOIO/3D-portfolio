import { useEffect, useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { SkillGroup } from '@/domain'
import { Gold, Pastel } from '../Pastel'
import { C } from '../palette'
import { archShape } from '../shapes'
import { makeSpineTexture } from '../textures'
import { bookColor, useSkillsStore } from '../../state/skillsStore'

/** Where the shelves live: an arch-shaped niche in the back wall. */
export const Niche = { width: 3.9, bottom: 1.15, height: 2.75 } as const
const ARCH_R      = Niche.width / 2
const ARCH_CENTER_Y = Niche.bottom + Niche.height - ARCH_R
const ROW_Y  = [1.86, 2.22, 2.58, 2.94, 3.3]
const DEPTH  = 0.22

const bW = (level: number) => 0.072 + level * 0.014
const bH = (level: number) => 0.26  + level * 0.025
const MAX_H = 0.33

function rowWidth(boardY: number): number {
  const dy = boardY + 0.4 - ARCH_CENTER_Y
  if (dy <= 0) return Niche.width - 0.3
  return 2 * Math.sqrt(Math.max(ARCH_R * ARCH_R - dy * dy, 0)) - 0.2
}

// ─── Single book mesh ────────────────────────────────────────────────────────

function Book({ name, color, x, w, h, tilt = 0 }: {
  name: string; color: string; x: number; w: number; h: number; tilt?: number
}) {
  const spine = useMemo(() => makeSpineTexture(name, color), [name, color])
  useEffect(() => () => spine.dispose(), [spine])
  return (
    <group position={[x, 0.02 + h / 2, 0]} rotation={[0, 0, tilt]}>
      <mesh>
        <boxGeometry args={[w, h, DEPTH]} />
        <meshStandardMaterial attach="material-0" color={color} roughness={0.8} />
        <meshStandardMaterial attach="material-1" color={color} roughness={0.8} />
        <meshStandardMaterial attach="material-2" color={C.cream} roughness={0.95} />
        <meshStandardMaterial attach="material-3" color={C.cream} roughness={0.95} />
        <meshStandardMaterial attach="material-4" map={spine} roughness={0.72} />
        <meshStandardMaterial attach="material-5" color={color} roughness={0.8} />
      </mesh>
    </group>
  )
}

// ─── One shelf row ────────────────────────────────────────────────────────────

interface ShelfEntry { name: string; color: string; level: number }

function Shelf({ items, row }: { items: ShelfEntry[]; row: number }) {
  const y         = ROW_Y[row] ?? ROW_Y[ROW_Y.length - 1] ?? 2
  const available = rowWidth(y)
  const gap       = 0.009
  const natural   = items.reduce((s, it) => s + bW(it.level) + gap, 0)
  const fit       = available / natural
  const grow      = Math.min(Math.max(fit, 0.6), 1.9)
  const hGrow     = fit > 1 ? 1 + (grow - 1) * 0.22 : 1
  const total     = natural * (fit < 1 ? fit : grow) - gap * (fit > 1 ? grow - 1 : 0)
  const boardW    = Math.min(available, Math.max(total + 0.28, 1.2))
  const tiltDir   = row % 2 === 0 ? 1 : -1
  let cursor      = -total / 2

  return (
    <group position={[0, y, 0]}>
      <RoundedBox args={[boardW, 0.038, DEPTH + 0.06]} radius={0.014} smoothness={3}>
        <Pastel color={C.oak} roughness={0.68} />
      </RoundedBox>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (boardW / 2 - 0.13), -0.048, -0.04]}>
          <boxGeometry args={[0.011, 0.065, 0.14]} />
          <Gold />
        </mesh>
      ))}
      {items.map((it, i) => {
        const w    = bW(it.level) * (fit < 1 ? fit : grow)
        const h    = Math.min(bH(it.level) * hGrow, MAX_H)
        const x    = cursor + w / 2
        cursor    += w + gap * (fit < 1 ? fit : 1)
        const tilt = i === items.length - 1 && items.length > 3 ? tiltDir * 0.09 : 0
        return <Book key={it.name} name={it.name} color={it.color} x={x} w={w} h={h} tilt={tilt} />
      })}
    </group>
  )
}

// ─── BookShelf ────────────────────────────────────────────────────────────────

/** The skills as books on arched shelves.
 *  `groups` is passed only to initialise the store on first mount. */
export function BookShelf({ groups }: { groups: readonly SkillGroup[] }) {
  const init    = useSkillsStore((s) => s.init)
  const entries = useSkillsStore((s) => s.entries)

  // Initialise the store on first mount — idempotent
  useEffect(() => { init(groups) }, [init, groups])

  const archGeometry = useMemo(
    () => new THREE.ShapeGeometry(archShape(Niche.width, Niche.height), 48),
    [],
  )

  // Map flat ordered entries to shelf rows (no category splitting)
  const perShelf = Math.ceil(entries.length / ROW_Y.length)
  const rows: ShelfEntry[][] = ROW_Y.map((_, row) =>
    entries
      .slice(row * perShelf, (row + 1) * perShelf)
      .map((e) => ({ name: e.skill.name, color: bookColor(e.colorIndex), level: e.skill.level })),
  )

  return (
    <group>
      <mesh geometry={archGeometry} position={[0, Niche.bottom, 0.014]} userData={{ keepShadows: true }} renderOrder={2}>
        <meshStandardMaterial color={C.wallDeep} roughness={1} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      <mesh geometry={archGeometry} position={[0, Niche.bottom, 0.007]} scale={[1.035, 1.02, 1]} userData={{ keepShadows: true }} renderOrder={1}>
        <meshStandardMaterial color={C.panel} roughness={1} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} />
      </mesh>
      <group position={[0, 0, 0.12]}>
        {rows.map((items, row) => (
          <Shelf key={row} items={items} row={row} />
        ))}
      </group>
    </group>
  )
}
