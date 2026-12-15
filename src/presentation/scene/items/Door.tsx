import { useMemo, useRef, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Door as DoorIcon } from '@phosphor-icons/react'
import * as THREE from 'three'
import { Gold, Pastel } from '../Pastel'
import { C } from '../palette'
import { Pressable } from '../Pressable'
import { archShape, extrudeSettings } from '../shapes'
import { HALL } from '../layout'
import { LeafyPlant } from './Models'
import { ArtPrint } from './ArtPrint'
import { useUiStore } from '../../state/uiStore'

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
      <mesh position={[0, height / 2, -depth]}>
        <planeGeometry args={[width, height]} />
        <meshStandardMaterial color="#f7dccd" roughness={1} />
      </mesh>
      {[-w, w].map((x) => (
        <group key={x} position={[x, 0, mid]} rotation={[0, x > 0 ? -Math.PI / 2 : Math.PI / 2, 0]}>
          <mesh position={[0, height / 2, 0]}>
            <planeGeometry args={[len, height]} />
            <meshStandardMaterial color="#f9dccb" roughness={1} emissive="#f9dccb" emissiveIntensity={0.25} />
          </mesh>
          <mesh position={[0, 0.05, 0.012]}>
            <boxGeometry args={[len, 0.1, 0.02]} />
            <Pastel color={C.trim} />
          </mesh>
          {/* a wall light: a warm glowing half-moon */}
          <mesh position={[-0.2, 1.85, 0.03]}>
            <sphereGeometry args={[0.1, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshBasicMaterial color="#fff0d2" toneMapped={false} />
          </mesh>
        </group>
      ))}
      {/* a print on one side and a plant on the other */}
      <group position={[w - 0.015, 1.65, mid - 0.3]} rotation={[0, -Math.PI / 2, 0]}>
        <ArtPrint w={0.52} h={0.68} kind="sunset" palette="terracotta" seed={5} />
      </group>
      <group position={[-w + 0.4, 0, mid - 0.4]}>
        <LeafyPlant scale={1.15} />
      </group>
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
  const enter = useUiStore((s) => s.enter)
  const leave = useUiStore((s) => s.leave)
  const leaf = useRef<THREE.Group>(null)
  const angle = useRef(0)
  const lever = useRef<THREE.Group>(null)
  const lever2 = useRef<THREE.Group>(null)

  const leafGeo = useMemo(() => {
    const g = new THREE.ExtrudeGeometry(archShape(DOOR.width - 0.04, DOOR.height - 0.02), extrudeSettings(0.04, 0.3))
    g.translate(DOOR.width / 2 - 0.02, 0, 0) // hinge on the left edge
    return g
  }, [])

  useFrame((_, dt) => {
    angle.current = THREE.MathUtils.damp(angle.current, open ? 1 : 0, 3.2, dt)
    // a little overshoot feel: ease-out
    const a = angle.current
    if (leaf.current) leaf.current.rotation.y = -1.75 * a
    // the lever dips as the door starts to move, then springs back
    const dip = Math.sin(Math.min(a * 7, 1) * Math.PI) * (open ? 0.55 : 0.4)
    if (lever.current) lever.current.rotation.z = -dip
    if (lever2.current) lever2.current.rotation.z = -dip
  })

  return (
    <group>
      {/* frame around the opening */}
      <mesh position={[0, 0, 0.005]}>
        <extrudeGeometry args={[ringShape(), extrudeSettings(0.03, 0.3)]} />
        <Pastel color={C.trim} />
      </mesh>

      <Hallway />

      {/* the leaf */}
      <Pressable action="door" icon={DoorIcon} onActivate={entered ? leave : enter} tagOffset={[0, DOOR.height + 0.25, 0.1]}>
        <group ref={leaf} position={[-DOOR.width / 2 + 0.02, 0.01, 0.0]}>
          <mesh geometry={leafGeo}>
            <meshPhysicalMaterial color={C.sage} roughness={0.5} clearcoat={0.3} clearcoatRoughness={0.45} />
          </mesh>
          {/* three hinges on the hinge edge */}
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
          {/* lever handle with a round rose, same on both faces */}
          <Handle x={DOOR.width - 0.15} y={1.02} z={0.058} side={1} leverRef={lever} />
          <Handle x={DOOR.width - 0.15} y={1.02} z={-0.018} side={-1} leverRef={lever2} />
        </group>
      </Pressable>

      {/* doormat in front */}
      <group position={[0, 0.012, 0.55]}>
        <mesh>
          <boxGeometry args={[0.95, 0.022, 0.55]} />
          <Pastel color={C.sand} roughness={1} />
        </mesh>
        {[-0.25, 0, 0.25].map((x) => (
          <mesh key={x} position={[x, 0.012, 0]}>
            <boxGeometry args={[0.07, 0.004, 0.5]} />
            <Pastel color={C.rose} roughness={1} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

/** A lever door handle: round rose, short neck, a rounded lever pointing at the hinge. Plus a keyhole plate. */
function Handle({ x, y, z, side, leverRef }: { x: number; y: number; z: number; side: 1 | -1; leverRef: RefObject<THREE.Group | null> }) {
  return (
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

/** A thin ring slightly larger than the doorway. */
function ringShape() {
  const outer = archShape(DOOR.width + 0.16, DOOR.height + 0.08)
  outer.holes.push(new THREE.Path(archShape(DOOR.width, DOOR.height).getPoints(24)))
  return outer
}
