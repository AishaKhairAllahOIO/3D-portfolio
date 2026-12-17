import { useEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import type { GuestNote } from '@/domain'
import { Fuzzy, Gold, Pastel } from '../Pastel'
import { ACCENT_HEX } from '../palette'
import { makeNoteTexture, makeSignTexture, makeSlotTexture, repaintWhenFontsReady } from '../textTexture'
import { useLocale } from '../../hooks/useLocale'
import { useNotesStore } from '../../state/notesStore'

const COLS = 3
const ROWS = 3
const PITCH_X = 0.96
const PITCH_Y = 0.76
const NOTE = 0.66
export const NOTES_CAPACITY = COLS * ROWS
export const NOTES_BOARD = { w: 3.55, h: 2.5 } as const

/** A steady "random" number in 0..1 from a note's id, so each note always hangs the same way. */
function seeded(id: string, salt: number) {
  let h = 2166136261 ^ salt
  for (let i = 0; i < id.length; i++) h = Math.imul(h ^ id.charCodeAt(i), 16777619)
  return ((h >>> 0) % 10000) / 10000
}

function StickyNote({ note, x, y, fresh }: { note: GuestNote; x: number; y: number; fresh: boolean }) {
  const ref = useRef<THREE.Group>(null)
  const age = useRef(0)
  const tilt = (seeded(note.id, 1) - 0.5) * 0.12
  const pin = seeded(note.id, 2) > 0.5
  // keyed by the note's content, not its object identity: background refreshes hand us
  // brand-new note objects for the same notes, and rebuilding textures would flash the wall
  const { texture, repaint } = useMemo(
    () => makeNoteTexture(ACCENT_HEX[note.accent], note.message, note.author),
    [note.accent, note.message, note.author],
  )
  useEffect(() => {
    repaintWhenFontsReady(repaint)
    return () => texture.dispose()
  }, [repaint, texture])

  useFrame((_, dt) => {
    const g = ref.current
    if (!g || !fresh || age.current >= 1) return
    // a new note lands on the board: it floats in from the room and settles
    age.current = Math.min(1, age.current + dt / 0.9)
    const e = 1 - Math.pow(1 - age.current, 3)
    g.position.z = 0.09 + (1 - e) * 0.9
    g.scale.setScalar(1 + (1 - e) * 0.5)
    g.rotation.z = tilt + (1 - e) * 0.5
  })

  return (
    <group ref={ref} position={[x, y, 0.09]} rotation={[0, 0, tilt]}>
      <mesh>
        <planeGeometry args={[NOTE, NOTE]} />
        <meshStandardMaterial map={texture} roughness={1} emissive="#ffffff" emissiveMap={texture} emissiveIntensity={0.55} />
      </mesh>
      {pin ? (
        <mesh position={[0, NOTE / 2 - 0.06, 0.02]}>
          <sphereGeometry args={[0.028, 16, 16]} />
          <Gold />
        </mesh>
      ) : (
        <mesh position={[0, NOTE / 2 - 0.01, 0.006]} rotation={[0, 0, (seeded(note.id, 3) - 0.5) * 0.4]}>
          <planeGeometry args={[0.2, 0.065]} />
          <meshStandardMaterial color="#fffaf2" transparent opacity={0.7} roughness={0.6} />
        </mesh>
      )}
    </group>
  )
}

/** The guest wall: a linen pinboard on the front wall. Local +z points into the room, origin at the centre of the board. */
export function NotesWall() {
  const notes = useNotesStore((s) => s.notes)
  const freshId = useNotesStore((s) => s.freshId)
  const { ui } = useLocale()
  const shown = notes.slice(0, NOTES_CAPACITY)
  const slot = (i: number) => ({
    x: ((i % COLS) - (COLS - 1) / 2) * PITCH_X,
    y: ((ROWS - 1) / 2 - Math.floor(i / COLS)) * PITCH_Y - 0.02,
  })

  const slotTex = useMemo(() => makeSlotTexture(), [])
  const sign = useMemo(() => makeSignTexture(ui.notes.wallTitle, '#fff8f4', '#956c76'), [ui.notes.wallTitle])
  useEffect(() => {
    repaintWhenFontsReady(sign.repaint)
    return () => sign.texture.dispose()
  }, [sign])

  return (
    <group>
      {/* frame and linen board */}
      <RoundedBox args={[NOTES_BOARD.w + 0.16, NOTES_BOARD.h + 0.16, 0.05]} radius={0.03} smoothness={4} position={[0, 0, 0.025]}>
        <Pastel color="#d3b49b" />
      </RoundedBox>
      <RoundedBox args={[NOTES_BOARD.w, NOTES_BOARD.h, 0.06]} radius={0.02} smoothness={4} position={[0, 0, 0.04]}>
        <Fuzzy color="#f3ddd0" bump={1.6} sheenColor="#fff2ea" emissive="#f3ddd0" emissiveIntensity={0.3} />
      </RoundedBox>

      {/* a sign above it */}
      <group position={[0, NOTES_BOARD.h / 2 + 0.14, 0.03]}>
        <RoundedBox args={[2.4, 0.3, 0.04]} radius={0.1} smoothness={4}>
          <Pastel color="#ead3ce" />
        </RoundedBox>
        <mesh position={[0, 0, 0.022]}>
          <planeGeometry args={[2.28, 0.22]} />
          <meshStandardMaterial map={sign.texture} roughness={0.9} emissive="#ffffff" emissiveMap={sign.texture} emissiveIntensity={0.5} />
        </mesh>
        {[-0.8, 0.8].map((x) => (
          <mesh key={x} position={[x, 0.2, -0.005]}>
            <cylinderGeometry args={[0.004, 0.004, 0.08, 6]} />
            <Pastel color="#c7a892" />
          </mesh>
        ))}
      </group>

      {/* empty spots, then the notes */}
      {Array.from({ length: NOTES_CAPACITY - shown.length }, (_, k) => {
        const p = slot(shown.length + k)
        return (
          <mesh key={`slot-${k}`} position={[p.x, p.y, 0.072]}>
            <planeGeometry args={[NOTE, NOTE]} />
            <meshBasicMaterial map={slotTex.texture} transparent opacity={0.8} depthWrite={false} />
          </mesh>
        )
      })}
      {shown.map((n, i) => {
        const p = slot(i)
        return <StickyNote key={n.id} note={n} x={p.x} y={p.y} fresh={n.id === freshId} />
      })}
    </group>
  )
}
