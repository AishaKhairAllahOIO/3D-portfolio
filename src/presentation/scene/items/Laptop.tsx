import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { C } from '../palette'
import { makeLaptopScreenTexture } from '../textures'
import { useUiStore } from '../../state/uiStore'

const U = 0.0715 // one key unit
const ALU = '#ecd3ca'
const CLOSED = Math.PI / 2
const OPEN = -0.3
const BODY = 0.042 // thickness of the base
const KEY_TOP = BODY + 0.006 // keys stand 6 mm proud of the deck
const HINGE_Y = KEY_TOP + 0.009 // a closed lid rests right on the keys

/** What is printed on each key, row by row (matches ROWS). */
const LEGENDS: string[][] = [
  ['esc', 'F1', 'F2', 'F3', 'F4', 'F5', 'F6', 'F7', 'F8', 'F9', 'F10', 'F11', 'F12', '\u25CF'],
  ['`', '1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '=', 'delete'],
  ['tab', 'Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P', '[', ']', '\\'],
  ['caps', 'A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L', ';', "'", 'return'],
  ['shift', 'Z', 'X', 'C', 'V', 'B', 'N', 'M', ',', '.', '/', 'shift'],
  ['fn', 'ctrl', 'alt', '', 'alt', 'cmd', '<', 'v', '>'],
]

/** Widths of the keys, in units, row by row. Each row is as wide as the keyboard. */
const ROWS: number[][] = [
  [1.5, ...Array<number>(13).fill(1)],
  [...Array<number>(13).fill(1), 1.5],
  [1.5, ...Array<number>(12).fill(1), 1],
  [1.75, ...Array<number>(11).fill(1), 1.75],
  [2.25, ...Array<number>(10).fill(1), 2.25],
  [1.25, 1.25, 1.25, 5.5, 1.25, 1.25, 0.9, 0.9, 0.9],
]

/** A real keyboard layout (function row, number row, space bar, arrows) as one instanced mesh. */
function Keys() {
  const ref = useRef<THREE.InstancedMesh>(null)
  const count = ROWS.reduce((n, r) => n + r.length, 0)
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const m = new THREE.Matrix4()
    const color = new THREE.Color()
    const pos = new THREE.Vector3()
    const scl = new THREE.Vector3()
    const q = new THREE.Quaternion()
    let i = 0
    ROWS.forEach((row, r) => {
      const total = row.reduce((a, b) => a + b, 0)
      let x = (-total * U) / 2
      row.forEach((w, c) => {
        const width = w * U - 0.006
        const depth = r === 0 ? 0.04 : r === 5 && c >= 6 ? 0.034 : 0.062
        pos.set(x + (w * U) / 2, BODY + 0.003, -0.27 + r * 0.071 + (r === 0 ? -0.012 : 0))
        scl.set(width, 0.006, depth)
        m.compose(pos, q, scl)
        mesh.setMatrixAt(i, m)
        const accent = (r === 3 && c === row.length - 1) || (r === 0 && c === 0)
        mesh.setColorAt(i, color.set(accent ? C.rose : (r + c) % 7 === 0 ? C.blush : C.cream))
        x += w * U
        i++
      })
    })
    mesh.instanceMatrix.needsUpdate = true
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true
  }, [])
  return (
    <>
      <instancedMesh ref={ref} args={[undefined, undefined, count]}>
        <boxGeometry args={[1, 1, 1]} />
        <meshStandardMaterial roughness={0.45} />
      </instancedMesh>
      <KeyLegends />
    </>
  )
}

const KB = { x: 1.06, z: 0.44, cz: -0.0925 } // the printed area, in metres
const PXM = 1600 // legend texture pixels per metre

/** One transparent sheet with every key's letter, laid just above the key tops. */
function KeyLegends() {
  const tex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = Math.round(KB.x * PXM)
    c.height = Math.round(KB.z * PXM)
    const ctx = c.getContext('2d')
    if (ctx) {
      ctx.fillStyle = '#8a6672'
      ctx.textAlign = 'center'
      ctx.textBaseline = 'middle'
      ROWS.forEach((row, r) => {
        const total = row.reduce((a, b) => a + b, 0)
        let x = (-total * U) / 2
        row.forEach((w, i) => {
          const label = LEGENDS[r]?.[i] ?? ''
          const cx = (x + (w * U) / 2 + KB.x / 2) * PXM
          const cz = (-0.27 + r * 0.071 + (r === 0 ? -0.012 : 0) - (KB.cz - KB.z / 2)) * PXM
          ctx.font = `${label.length > 2 ? 17 : 24}px "DM Sans", Arial, sans-serif`
          ctx.fillText(label, cx, cz)
          x += w * U
        })
      })
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = 8
    return t
  }, [])
  useEffect(() => () => tex.dispose(), [tex])
  return (
    <mesh position={[0, KEY_TOP + 0.0004, KB.cz]} rotation={[-Math.PI / 2, 0, 0]}>
      <planeGeometry args={[KB.x, KB.z]} />
      <meshBasicMaterial map={tex} transparent depthWrite={false} polygonOffset polygonOffsetFactor={-2} />
    </mesh>
  )
}

/**
 * The laptop: aluminium body, real keyboard layout, trackpad, bezel with a camera.
 * The lid opens when the projects section is open and closes again when you look elsewhere.
 * Its screen faces +z (towards the visitor).
 */
export function Laptop() {
  const screen = useMemo(makeLaptopScreenTexture, [])
  const section = useUiStore((s) => s.section)
  const lid = useRef<THREE.Group>(null)
  const glow = useRef<THREE.MeshBasicMaterial>(null)
  useFrame((_, dt) => {
    const g = lid.current
    if (!g) return
    const target = section === 'projects' ? OPEN : CLOSED
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, target, 3.2, dt)
    // the screen only lights up once the lid is mostly open
    const k = THREE.MathUtils.clamp(1 - (g.rotation.x - OPEN) / 1.0, 0, 1)
    if (glow.current) glow.current.color.setScalar(k * k)
  })
  return (
    <group>
      {/* body: a chamfered aluminium slab, with ports on the sides */}
      <RoundedBox args={[1.15, BODY, 0.78]} radius={0.016} smoothness={4} position={[0, BODY / 2, 0]}>
        <meshStandardMaterial color={ALU} roughness={0.34} metalness={0.55} />
      </RoundedBox>
      {[-0.1, -0.2, 0.0].map((z, i) => (
        <mesh key={z} position={[i === 2 ? 0.577 : -0.577, BODY / 2, z]}>
          <boxGeometry args={[0.006, 0.009, i === 2 ? 0.012 : 0.034]} />
          <meshStandardMaterial color="#2a2226" roughness={0.6} />
        </mesh>
      ))}
      {/* deck: a darker keyboard well */}
      <mesh position={[0, BODY + 0.0006, -0.0925]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[1.08, 0.46]} />
        <meshStandardMaterial color="#6d5560" roughness={0.8} />
      </mesh>
      <Keys />
      {/* glass trackpad */}
      <RoundedBox args={[0.4, 0.003, 0.23]} radius={0.01} smoothness={3} position={[0, BODY + 0.0015, 0.27]}>
        <meshPhysicalMaterial color="#e3c3ba" roughness={0.12} metalness={0.4} clearcoat={0.8} />
      </RoundedBox>
      {/* hinge */}
      <mesh position={[0, HINGE_Y, -0.385]} rotation={[0, 0, Math.PI / 2]}>
        <cylinderGeometry args={[0.01, 0.01, 1.0, 12]} />
        <meshStandardMaterial color="#b89a90" roughness={0.3} metalness={0.9} />
      </mesh>
      {/* lid, hinged on the back edge */}
      <group ref={lid} position={[0, HINGE_Y, -0.385]} rotation={[CLOSED, 0, 0]}>
        <RoundedBox args={[1.15, 0.75, 0.016]} radius={0.012} smoothness={4} position={[0, 0.375, 0]}>
          <meshStandardMaterial color={ALU} roughness={0.34} metalness={0.55} />
        </RoundedBox>
        {/* glowing heart on the back of the lid */}
        <mesh position={[0, 0.4, -0.0085]} rotation={[0, Math.PI, 0]}>
          <circleGeometry args={[0.05, 24]} />
          <meshStandardMaterial color="#fff2ec" emissive="#ffd7cc" emissiveIntensity={0.6} />
        </mesh>
        {/* bezel and screen */}
        <mesh position={[0, 0.375, 0.0085]}>
          <planeGeometry args={[1.11, 0.71]} />
          <meshStandardMaterial color="#17131a" roughness={0.3} />
        </mesh>
        <mesh position={[0, 0.375, 0.0091]}>
          <planeGeometry args={[1.04, 0.65]} />
          <meshBasicMaterial ref={glow} map={screen} toneMapped={false} color="#000" />
        </mesh>
        <mesh position={[0, 0.72, 0.0093]}>
          <circleGeometry args={[0.008, 12]} />
          <meshBasicMaterial color="#2c2c34" />
        </mesh>
      </group>
    </group>
  )
}
