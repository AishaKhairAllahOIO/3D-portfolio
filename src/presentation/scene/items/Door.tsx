import { useEffect, useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Door as DoorIcon } from '@phosphor-icons/react'
import * as THREE from 'three'
import { Gold, Pastel } from '../Pastel'
import { C } from '../palette'
import { Pressable } from '../Pressable'
import { archShape, extrudeSettings } from '../shapes'
import { HALL } from '../layout'
import { DoorNote, NamePlate } from './EntranceSigns'
import { useUiStore } from '../../state/uiStore'
import { repaintWhenFontsReady } from '../textTexture'

export const DOOR = { width: 1.05, height: 2.35 } as const

/** The outline of the doorway, so the wall can have a hole of the same shape. Centred on x = 0. */
export const doorwayPoints = (w = DOOR.width, h = DOOR.height) => archShape(w, h).getPoints(24)

/**
 * The little corridor outside: warm, lit, with a plant and a print. The visitor waits here before coming in
 * and walks back out into it. Local +z points into the room; the corridor runs along -z.
 */
function Hallway() {
  const { depth, width, height } = HALL
  const w = width / 2
  const mid = (0.1 - depth) / 2
  const len = depth + 0.1
  return (
    <group position={[0, 0, -0.1]}>
      <mesh position={[0, 0.002, mid]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, len]} />
        <meshStandardMaterial color="#ead3b8" roughness={0.75} />
      </mesh>
      <mesh position={[0, height, mid]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[width, len]} />
        <meshBasicMaterial color="#fff3e4" toneMapped={false} />
      </mesh>
      <mesh position={[0, height / 2, -depth]} userData={{ noShadow: true }}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial color="#f7dccd" roughness={1} />
      </mesh>
      {[-w, w].map((x) => (
        <group key={x} position={[x, 0, mid]} rotation={[0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
          <mesh position={[0, height / 2, 0]} userData={{ noShadow: true }}>
            <planeGeometry args={[len, height]} />
            <meshStandardMaterial color="#f9dccb" roughness={1} emissive="#f9dccb" emissiveIntensity={0.25} />
          </mesh>
          <mesh position={[0, 0.05, 0.012]}>
            <boxGeometry args={[len, 0.1, 0.02]} />
            <Pastel color={C.trim} />
          </mesh>
        </group>
      ))}
      <pointLight position={[0, height - 0.4, mid]} color="#ffe2b8" intensity={1.3} distance={5} decay={2} />
    </group>
  )
}

/**
 * Front door: an arched leaf hinged on its left edge that swings into the room.
 * Behind it a bright little hallway shows through. Local origin: floor, centre of the doorway, wall surface z = 0.
 */
export function Door() {
  const open = useUiStore((s) => s.doorOpen)
  const entered = useUiStore((s) => s.entered)
  const transit = useUiStore((s) => s.transit)
  const showEntranceCards = !entered && transit === 'none'
  const setEntranceHover = useUiStore((s) => s.setEntranceHover)
  const enter = useUiStore((s) => s.enter)
  const leave = useUiStore((s) => s.leave)
  const leaf = useRef<THREE.Group>(null)
  const angle = useRef(0)
  const lever = useRef<THREE.Group>(null)
  const lever2 = useRef<THREE.Group>(null)
  const doorway = useRef<THREE.PointLight>(null)

  const leafGeo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(archShape(DOOR.width - 0.04, DOOR.height - 0.02), extrudeSettings(0.04, 0.3))
    g.translate(DOOR.width / 2 - 0.02, 0, 0) // hinge on the left edge
    return g
  }, [])

  useFrame((_, dt) => {
    angle.current = THREE.MathUtils.damp(angle.current, open ? 1 : 0, 4.8, dt)
    // a little overshoot feel: ease-out
    const a = angle.current
    if (leaf.current) leaf.current.rotation.y = -1.75 * a
    // the lever dips as the door starts to move, then springs back
    const dip = Math.sin(Math.min(a * 7, 1) * Math.PI) * (open ? 0.55 : 0.4)
    if (lever.current) lever.current.rotation.z = -dip
    if (lever2.current) lever2.current.rotation.z = -dip
    // the hallway light through the open door fades with the leaf instead of popping
    if (doorway.current) doorway.current.intensity = THREE.MathUtils.damp(doorway.current.intensity, open ? 1.6 : 0, 4.8, dt)
  })

  const doorLeaf = (
    <group ref={leaf} position={[-DOOR.width / 2 + 0.02, 0.01, 0.0]}>
      <mesh geometry={leafGeo} userData={{ noShadow: true }}>
        <meshPhysicalMaterial color={C.sage} roughness={0.5} clearcoat={0.3} clearcoatRoughness={0.45} />
      </mesh>
      {[0.28, 1.15, 2.0].map((y) => (
        <group key={y} position={[-0.004, y, 0.02]}>
          <mesh>
            <cylinderGeometry args={[0.014, 0.014, 0.13, 14]} />
            <Gold />
          </mesh>
          <mesh position={[0, 0.0, 0.0]}>
            <cylinderGeometry args={[0.0165, 0.0165, 0.012, 14]} />
            <Gold />
          </mesh>
        </group>
      ))}
      <Handle x={DOOR.width - 0.15} y={1.02} z={0.058} side={1} leverRef={lever} />
      <Handle x={DOOR.width - 0.15} y={1.02} z={-0.018} side={-1} leverRef={lever2} />
    </group>
  )

  return (
    <group>
      {/* frame around the opening */}
      <mesh position={[0, 0, 0.005]}>
        <extrudeGeometry args={[ringShape(), extrudeSettings(0.03, 0.3)]} />
        <Pastel color={C.trim} />
      </mesh>

      <Hallway />

      {/* the leaf */}
      {entered && transit === 'none'
        ? <Pressable action="door" icon={DoorIcon} onActivate={leave} tagOffset={[0, DOOR.height + 0.25, 0.1]}>{doorLeaf}</Pressable>
        : doorLeaf}
      <group position={[0, 0, -0.07]}><DoorVine /></group>
      <WallLamp />
      <FlowerPot position={[0.82, 0, -0.34]} />
      <NamePlate visible={showEntranceCards} />
      <DoorNote visible={showEntranceCards} onHover={setEntranceHover} onOpen={enter} />
      <pointLight ref={doorway} position={[0.48, 1.35, 0.34]} color="#ffca86" intensity={0} distance={3.5} decay={2} />

      {/* doormat outside the threshold */}
      <Doormat />
      <PawPrints />
    </group>
  )
}

// ── Doormat with "Welcome" canvas texture ───────────────────────────────────

function makeDoomatTexture() {
  const W = 512
  const H = 290
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const ctx = canvas.getContext('2d')
  if (!ctx) return new THREE.CanvasTexture(canvas)

  const paint = () => {
    // mat base — warm sand
    const bg = ctx.createLinearGradient(0, 0, W, H)
    bg.addColorStop(0, '#d9c09a')
    bg.addColorStop(1, '#c8a87a')
    ctx.fillStyle = bg
    ctx.roundRect(0, 0, W, H, 18)
    ctx.fill()

    // subtle woven lines
    ctx.strokeStyle = 'rgba(255,240,210,0.18)'
    ctx.lineWidth = 2
    for (let y = 14; y < H; y += 18) {
      ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke()
    }

    // rose border stripe top + bottom
    ctx.fillStyle = '#e8b4b8'
    ctx.fillRect(0, 0, W, 16)
    ctx.fillRect(0, H - 16, W, 16)

    // rose border stripe left + right
    ctx.fillRect(0, 0, 16, H)
    ctx.fillRect(W - 16, 0, 16, H)

    // inner thin accent line
    ctx.strokeStyle = 'rgba(232,180,184,0.5)'
    ctx.lineWidth = 2
    ctx.strokeRect(24, 24, W - 48, H - 48)

    // "Welcome" text
    ctx.fillStyle = '#4A2B3A'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.direction = 'ltr'
    ctx.font = '700 86px "Fraunces","Cormorant Garamond",Georgia,serif'
    // soft shadow
    ctx.shadowColor = 'rgba(74,43,58,0.18)'
    ctx.shadowBlur = 6
    ctx.shadowOffsetY = 3
    ctx.fillText('Welcome', W / 2, H / 2)
    ctx.shadowColor = 'transparent'

    // small rose petal dot accents on each side of the text
    const tw = ctx.measureText('Welcome').width
    ;[-(tw / 2 + 22), tw / 2 + 22].forEach((dx) => {
      ctx.fillStyle = '#e8b4b8'
      ctx.beginPath()
      ctx.arc(W / 2 + dx, H / 2, 7, 0, Math.PI * 2)
      ctx.fill()
    })
  }

  paint()
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  tex.anisotropy = 4
  repaintWhenFontsReady(() => { paint(); tex.needsUpdate = true })
  return tex
}

function Doormat() {
  const texture = useMemo(makeDoomatTexture, [])
  useEffect(() => () => texture.dispose(), [texture])
  return (
    <group position={[0, 0.012, -0.58]}>
      {/* mat body */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 0]}>
        <planeGeometry args={[0.95, 0.55]} />
        <meshStandardMaterial map={texture} roughness={0.95} />
      </mesh>
      {/* slight thickness slab under */}
      <mesh>
        <boxGeometry args={[0.95, 0.022, 0.55]} />
        <meshStandardMaterial color={C.sand} roughness={1} />
      </mesh>
    </group>
  )
}

// ── Paw print decals ─────────────────────────────────────────────────────────

function makePawTexture() {
  const S = 64
  const canvas = document.createElement('canvas')
  canvas.width = S; canvas.height = S
  const ctx = canvas.getContext('2d')
  if (!ctx) return new THREE.CanvasTexture(canvas)
  ctx.clearRect(0, 0, S, S)
  // main pad — large oval
  ctx.fillStyle = '#e8b4b8'
  ctx.beginPath()
  ctx.ellipse(32, 38, 12, 14, 0, 0, Math.PI * 2)
  ctx.fill()
  // four toe pads
  const toes: Array<[number, number]> = [[16, 18], [27, 12], [37, 12], [48, 18]]
  toes.forEach(([tx, ty]) => {
    ctx.beginPath()
    ctx.ellipse(tx, ty, 6, 7, 0, 0, Math.PI * 2)
    ctx.fill()
  })
  const tex = new THREE.CanvasTexture(canvas)
  tex.colorSpace = THREE.SRGBColorSpace
  return tex
}

/** Paw-print decals on the hallway floor, fading in one by one. */
function PawPrints() {
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const texture = useMemo(makePawTexture, [])
  useEffect(() => () => texture.dispose(), [texture])

  // 6 prints: alternating left/right, leading from doorstep toward the mat
  // positions in Door-local space (door is at [ROOM.x1, 0, DOOR_Z] rotated -π/2)
  const prints: Array<{ x: number; z: number; angle: number; delay: number }> = [
    { x: -0.18, z: -0.72, angle:  0.18, delay: 0.3 },
    { x:  0.18, z: -0.92, angle: -0.14, delay: 0.6 },
    { x: -0.16, z: -1.14, angle:  0.20, delay: 0.9 },
    { x:  0.16, z: -1.36, angle: -0.16, delay: 1.2 },
    { x: -0.14, z: -1.58, angle:  0.12, delay: 1.5 },
    { x:  0.14, z: -1.78, angle: -0.10, delay: 1.8 },
  ]

  return (
    <>
      {prints.map((p, i) => (
        <PawDecal key={i} texture={texture} x={p.x} z={p.z} angle={p.angle}
          delay={reducedMotion ? 0 : p.delay} />
      ))}
    </>
  )
}

function PawDecal({ texture, x, z, angle, delay }: {
  texture: THREE.Texture; x: number; z: number; angle: number; delay: number
}) {
  const mat = useRef<THREE.MeshBasicMaterial>(null)
  const elapsed = useRef(0)
  const started = useRef(false)

  useFrame((_, rawDt) => {
    if (!mat.current) return
    const dt = Math.min(rawDt, 0.05)
    if (!started.current) {
      elapsed.current += dt
      if (elapsed.current < delay) return
      started.current = true
    }
    const t = elapsed.current - delay
    const target = Math.min(t / 0.3, 1) * 0.55
    if (mat.current.opacity < target) mat.current.opacity = target
  })

  return (
    <mesh position={[x, 0.014, z]} rotation={[-Math.PI / 2, 0, angle]}>
      <planeGeometry args={[0.11, 0.11]} />
      <meshBasicMaterial
        ref={mat}
        map={texture}
        transparent
        opacity={0}
        depthWrite={false}
        toneMapped={false}
      />
    </mesh>
  )
}

/** A lever door handle: round rose, short neck, a rounded lever pointing at the hinge. Plus a keyhole plate. */
function Handle({ x, y, z, side, leverRef }: { x: number; y: number; z: number; side: 1 | -1; leverRef: RefObject<THREE.Group | null> }) {  return (
    <group position={[x, y, z]} scale={[1, 1, side]}>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.004]}>
        <cylinderGeometry args={[0.032, 0.034, 0.008, 32]} />
        <Gold />
      </mesh>
      <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.012]}>
        <cylinderGeometry args={[0.022, 0.026, 0.01, 32]} />
        <Gold />
      </mesh>
      <group ref={leverRef} position={[0, 0, 0.044]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, -0.016]}>
          <cylinderGeometry args={[0.011, 0.011, 0.04, 16]} />
          <Gold />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]} position={[-0.055, 0, 0]}>
          <capsuleGeometry args={[0.0105, 0.1, 6, 16]} />
          <Gold />
        </mesh>
        <mesh position={[0, 0, 0]}>
          <sphereGeometry args={[0.014, 16, 16]} />
          <Gold />
        </mesh>
      </group>
      {/* keyhole plate */}
      <group position={[0, -0.13, 0]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0, 0.003]}>
          <cylinderGeometry args={[0.014, 0.014, 0.006, 20]} />
          <Gold />
        </mesh>
        <mesh position={[0, 0.0, 0.0065]}>
          <circleGeometry args={[0.006, 16]} />
          <meshBasicMaterial color="#2a1a20" />
        </mesh>
        <mesh position={[0, -0.009, 0.0065]}>
          <planeGeometry args={[0.005, 0.014]} />
          <meshBasicMaterial color="#2a1a20" />
        </mesh>
      </group>
    </group>
  )
}

function DoorVine() {
  const branches = useMemo(() => [
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(-0.66, 0.12, -0.065),
      new THREE.Vector3(-0.63, 1.0, -0.065),
      new THREE.Vector3(-0.64, 1.78, -0.065),
      new THREE.Vector3(-0.55, 2.12, -0.065),
      new THREE.Vector3(-0.38, 2.34, -0.065),
      new THREE.Vector3(-0.2, 2.42, -0.065),
    ], false, 'centripetal'),
    new THREE.CatmullRomCurve3([
      new THREE.Vector3(0.66, 0.12, -0.065),
      new THREE.Vector3(0.63, 1.0, -0.065),
      new THREE.Vector3(0.64, 1.78, -0.065),
      new THREE.Vector3(0.55, 2.12, -0.065),
      new THREE.Vector3(0.38, 2.34, -0.065),
      new THREE.Vector3(0.2, 2.42, -0.065),
    ], false, 'centripetal'),
  ], [])
  const stems = useMemo(() => branches.map((branch) => new THREE.TubeGeometry(branch, 36, 0.008, 5, false)), [branches])
  const leaves = [
    [-0.64, 0.52, -0.3], [-0.62, 0.88, 0.25], [-0.65, 1.22, -0.3], [-0.62, 1.55, 0.25],
    [-0.56, 1.91, -0.3], [-0.43, 2.17, 0.25], [-0.29, 2.34, -0.3],
    [0.64, 0.52, 0.3], [0.62, 0.88, -0.25], [0.65, 1.22, 0.3], [0.62, 1.55, -0.25],
    [0.56, 1.91, 0.3], [0.43, 2.17, -0.25], [0.29, 2.34, 0.3],
  ]
  const flowers = [
    [-0.58, 2.02], [-0.45, 2.29], [-0.25, 2.4],
    [0.58, 2.02], [0.45, 2.29], [0.25, 2.4],
  ]
  return (
    <group>
      {stems.map((geometry, index) => (
        <mesh key={`stem-${index}`} geometry={geometry}>
          <meshStandardMaterial color="#788b64" roughness={0.9} />
        </mesh>
      ))}
      {leaves.map(([x, y, angle], index) => (
        <mesh key={`leaf-${index}`} position={[x, y, -0.07]} rotation={[0, 0, angle]}>
          <sphereGeometry args={[0.045, 10, 8]} />
          <meshStandardMaterial color={index % 2 ? '#9aab7c' : '#82966b'} roughness={0.85} />
        </mesh>
      ))}
      {flowers.map(([x, y], index) => (
        <group key={`flower-${index}`} position={[x, y, -0.085]}>
          {Array.from({ length: 5 }, (_, petal) => {
            const angle = (petal / 5) * Math.PI * 2
            return (
              <mesh key={petal} position={[Math.cos(angle) * 0.022, Math.sin(angle) * 0.022, 0]}>
                <sphereGeometry args={[0.018, 8, 8]} />
                <meshStandardMaterial color="#d992a1" roughness={0.8} />
              </mesh>
            )
          })}
          <mesh>
            <sphereGeometry args={[0.012, 8, 8]} />
            <meshStandardMaterial color="#d2a75f" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

function WallLamp() {
  return (
    <group position={[-0.83, 1.76, -0.07]}>
      <mesh>
        <boxGeometry args={[0.14, 0.22, 0.045]} />
        <meshStandardMaterial color="#8f704f" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0, -0.07]}>
        <boxGeometry args={[0.035, 0.035, 0.14]} />
        <Gold />
      </mesh>
      <mesh position={[0, -0.015, -0.14]} rotation={[Math.PI, 0, 0]}>
        <coneGeometry args={[0.1, 0.13, 16, 1, true]} />
        <meshStandardMaterial color="#efd2a5" roughness={0.7} side={THREE.DoubleSide} />
      </mesh>
      <mesh position={[0, -0.07, -0.14]}>
        <sphereGeometry args={[0.045, 12, 10]} />
        <meshStandardMaterial color="#ffe0a8" emissive="#ffc76d" emissiveIntensity={0.7} />
      </mesh>
      <pointLight position={[0, -0.06, -0.2]} color="#ffd18a" intensity={0.55} distance={2.2} decay={2} />
    </group>
  )
}

function FlowerPot({ position }: { position: [number, number, number] }) {
  const blooms = [
    [-0.06, 0.37, 0.03],
    [0.02, 0.43, -0.035],
    [0.08, 0.35, 0.04],
  ]
  return (
    <group position={position}>
      <mesh position={[0, 0.12, 0]}>
        <cylinderGeometry args={[0.12, 0.085, 0.22, 18]} />
        <meshStandardMaterial color="#b87961" roughness={0.92} />
      </mesh>
      <mesh position={[0, 0.235, 0]}>
        <cylinderGeometry args={[0.125, 0.125, 0.025, 18]} />
        <meshStandardMaterial color="#c58b70" roughness={0.9} />
      </mesh>
      {blooms.map(([x, y, z], index) => (
        <group key={index} position={[x, y, z]}>
          <mesh position={[0, -0.075, 0]} rotation={[0, 0, (index - 1) * 0.12]}>
            <cylinderGeometry args={[0.004, 0.006, 0.17, 6]} />
            <meshStandardMaterial color="#798b65" roughness={0.9} />
          </mesh>
          {Array.from({ length: 5 }, (_, petal) => {
            const angle = (petal / 5) * Math.PI * 2
            return (
              <mesh key={petal} position={[Math.cos(angle) * 0.022, Math.sin(angle) * 0.022, 0]}>
                <sphereGeometry args={[0.02, 8, 8]} />
                <meshStandardMaterial color={index === 1 ? '#d8899b' : '#e5aab3'} roughness={0.85} />
              </mesh>
            )
          })}
          <mesh>
            <sphereGeometry args={[0.011, 8, 8]} />
            <meshStandardMaterial color="#d2a75f" roughness={0.85} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/** A thin ring slightly larger than the doorway. */
function ringShape() {
  const outer = archShape(DOOR.width + 0.16, DOOR.height + 0.08)
  outer.holes.push(new THREE.Path(archShape(DOOR.width, DOOR.height).getPoints(24)))
  return outer
}
