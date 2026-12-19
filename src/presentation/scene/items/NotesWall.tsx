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
      {}
      <RoundedBox args={[NOTES_BOARD.w + 0.16, NOTES_BOARD.h + 0.16, 0.05]} radius={0.03} smoothness={4} position={[0, 0, 0.025]}>
        <Pastel color="#d3b49b" />
      </RoundedBox>
      <RoundedBox args={[NOTES_BOARD.w, NOTES_BOARD.h, 0.06]} radius={0.02} smoothness={4} position={[0, 0, 0.04]}>
        <Fuzzy color="#f3ddd0" bump={1.6} sheenColor="#fff2ea" emissive="#f3ddd0" emissiveIntensity={0.3} />
      </RoundedBox>

      {}
      <group position={[-NOTES_BOARD.w / 2 + 0.7, -NOTES_BOARD.h / 2 + 0.16, 0.075]} rotation={[0, 0, -0.08]}>
        <mesh>
          <planeGeometry args={[1.18, 0.22]} />
          <meshStandardMaterial map={sign.texture} transparent roughness={0.9} emissive="#ffffff" emissiveMap={sign.texture} emissiveIntensity={0.35} />
        </mesh>
      </group>

      {}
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
