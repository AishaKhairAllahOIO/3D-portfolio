import { useEffect, useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { Skill, SkillGroup } from '@/domain'
import { Gold, Pastel } from '../Pastel'
import { BOOK_COLORS, C } from '../palette'
import { archShape } from '../shapes'
import { makeSpineTexture } from '../textures'
import { Plant } from './Plant'

/** Where the shelves live: an arch-shaped niche in the back wall. */
export const Niche = { width: 3.9, bottom: 1.15, height: 2.75 } as const
const ARCH_R = Niche.width / 2
const ARCH_CENTER_Y = Niche.bottom + Niche.height - ARCH_R
const ROW_Y = [1.86, 2.22, 2.58, 2.94, 3.3]
const DEPTH = 0.22

const bookWidth = (s: Skill) => 0.07 + s.level * 0.013
const bookHeight = (s: Skill) => 0.25 + s.level * 0.024
/** Books may grow to fill a short shelf, but never taller than the gap between shelves. */
const MAX_BOOK_H = 0.32

/** How wide can a row be at this height before it hits the curve of the arch? */
function rowWidth(boardY: number): number {
  const top = boardY + 0.4
  const dy = top - ARCH_CENTER_Y
  if (dy <= 0) return Niche.width - 0.3
  return 2 * Math.sqrt(Math.max(ARCH_R * ARCH_R - dy * dy, 0)) - 0.2
}

function Book({ skill, color, x, w, h, tilt = 0 }: { skill: Skill; color: string; x: number; w: number; h: number; tilt?: number }) {
  const spine = useMemo(() => makeSpineTexture(skill.name, color), [skill.name, color])
  // Free the GPU texture when this book unmounts or the skill/color changes.
  useEffect(() => () => spine.dispose(), [spine])
  // box faces: +x, -x, +y, -y, +z (the spine, facing the room), -z
  return (
    <group position={[x, 0.02 + h / 2, 0]} rotation={[0, 0, tilt]}>
      <mesh>
        <boxGeometry args={[w, h, DEPTH]} />
        <meshStandardMaterial attach="material-0" color={color} roughness={0.8} />
        <meshStandardMaterial attach="material-1" color={color} roughness={0.8} />
        <meshStandardMaterial attach="material-2" color={C.cream} roughness={0.9} />
        <meshStandardMaterial attach="material-3" color={C.cream} roughness={0.9} />
        <meshStandardMaterial attach="material-4" map={spine} roughness={0.75} />
        <meshStandardMaterial attach="material-5" color={color} roughness={0.8} />
      </mesh>
    </group>
  )
}

/** Something pretty at the end of a row, different for each row. */
function RowDecor({ row, x }: { row: number; x: number }) {
  switch (row % 4) {
    case 0:
      return (
        <group position={[x, 0.02, 0]}>
          <Plant pot={C.cream} scale={0.9} />
        </group>
      )
    case 1:
      return (
        <group position={[x, 0.02, 0]}>
          <mesh position={[0, 0.09, 0]}>
            <sphereGeometry args={[0.09, 24, 24]} />
            <Gold />
          </mesh>
          <mesh position={[0, 0.01, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 0.02, 20]} />
            <Pastel color={C.cream} />
          </mesh>
        </group>
      )
    case 2:
      return (
        <group position={[x, 0.02, 0]}>
          <mesh position={[0, 0.09, 0]}>
            <cylinderGeometry args={[0.07, 0.055, 0.18, 24]} />
            <Pastel color={C.blush} />
          </mesh>
          <mesh position={[0.02, 0.24, 0]} rotation={[0, 0, 0.2]}>
            <cylinderGeometry args={[0.006, 0.006, 0.24, 8]} />
            <Pastel color={C.leafDark} />
          </mesh>
          <mesh position={[0.045, 0.37, 0]}>
            <sphereGeometry args={[0.04, 14, 14]} />
            <Pastel color={C.rose} />
          </mesh>
        </group>
      )
    default:
      return (
        <group position={[x, 0.02, 0]}>
          <mesh position={[0, 0.06, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.12, 24]} />
            <Pastel color={C.sage} />
          </mesh>
          <mesh position={[0, 0.125, 0]}>
            <cylinderGeometry args={[0.057, 0.057, 0.014, 24]} />
            <Gold />
          </mesh>
        </group>
      )
  }
}

/** One shelf: oak board, gold brackets, and a balanced row of books. */
function Shelf({ skills, row, firstColorIndex }: { skills: readonly Skill[]; row: number; firstColorIndex: number }) {
  const y = ROW_Y[row] ?? ROW_Y[ROW_Y.length - 1] ?? 2
  const available = rowWidth(y)
  const gap = 0.008
  const decorWidth = 0.24
  const natural = skills.reduce((sum, s) => sum + bookWidth(s) + gap, 0) + decorWidth
  const fit = available / natural
  const grow = Math.min(Math.max(fit, 0.4), 2.1)
  const hGrow = fit > 1 ? 1 + (grow - 1) * 0.28 : 1
  const total = natural * (fit < 1 ? fit : 1) + (fit > 1 ? (natural - decorWidth) * (grow - 1) : 0)
  const boardW = Math.min(available, Math.max(total + 0.35, 1.3))
  let cursor = -total / 2

  return (
    <group position={[0, y, 0]}>
      <RoundedBox args={[boardW, 0.04, DEPTH + 0.06]} radius={0.015} smoothness={3}>
        <Pastel color={C.oak} roughness={0.7} />
      </RoundedBox>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (boardW / 2 - 0.14), -0.05, -0.04]}>
          <boxGeometry args={[0.012, 0.07, 0.16]} />
          <Gold />
        </mesh>
      ))}
      {skills.map((s, i) => {
        const w = bookWidth(s) * (fit < 1 ? fit : grow)
        const h = Math.min(bookHeight(s) * hGrow, MAX_BOOK_H)
        const x = cursor + w / 2
        cursor += w + gap * (fit < 1 ? fit : 1)
        return <Book key={s.id} skill={s} color={BOOK_COLORS[(firstColorIndex + i) % BOOK_COLORS.length] ?? C.rose} x={x} w={w} h={h} tilt={i === skills.length - 1 && row % 2 === 1 ? 0.1 : 0} />
      })}
      <RowDecor row={row} x={cursor + decorWidth * 0.5} />
    </group>
  )
}

/** The skills, as books on arched shelves. Local origin: wall surface, centred on x. */
export function BookShelf({ groups }: { groups: readonly SkillGroup[] }) {
  const archGeometry = useMemo(() => new THREE.ShapeGeometry(archShape(Niche.width, Niche.height), 48), [])
  const skills = groups.flatMap((group) => group.skills)
  const perShelf = Math.ceil(skills.length / ROW_Y.length)
  return (
    <group>
      {/* the arched niche painted on the wall */}
      {/* offsets are big enough, plus polygonOffset, so these never fight with the wall at the same depth */}
      <mesh geometry={archGeometry} position={[0, Niche.bottom, 0.014]} userData={{ keepShadows: true }} renderOrder={2}>
        <meshStandardMaterial color={C.wallDeep} roughness={1} polygonOffset polygonOffsetFactor={-2} polygonOffsetUnits={-2} />
      </mesh>
      <mesh geometry={archGeometry} position={[0, Niche.bottom, 0.007]} scale={[1.035, 1.02, 1]} userData={{ keepShadows: true }} renderOrder={1}>
        <meshStandardMaterial color={C.panel} roughness={1} polygonOffset polygonOffsetFactor={-1} polygonOffsetUnits={-1} />
      </mesh>
      <group position={[0, 0, 0.12]}>
        {ROW_Y.map((_, row) => {
          const first = row * perShelf
          const shelfSkills = skills.slice(first, first + perShelf)
          return <Shelf key={row} skills={shelfSkills} row={row} firstColorIndex={first} />
        })}
      </group>
    </group>
  )
}
