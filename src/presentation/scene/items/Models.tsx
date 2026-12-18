import { useLayoutEffect, useMemo, useRef } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'
import { C } from '../palette'
import { Deferred } from '../deferred'

const url = (name: string) => `${import.meta.env.BASE_URL}models/${name}.glb`
const FLOWERS = url('GlassVaseFlowers')
const PLANT = url('DiffuseTransmissionPlant')
const SOFA = url('GlamVelvetSofa')
const CHAIR = url('SheenChair')
const LAMP = url('IridescenceLamp')

// Models are fetched only after the browser is idle, one after another (staggered delays),
// instead of five multi-megabyte GLBs racing the first paint. Nothing calls useGLTF.preload:
// each asset is pulled by its own Deferred boundary below.

/** Stagger so the big GLBs never fight each other for bandwidth or main-thread parse time. */
const DELAYS = { flowers: 400, plant: 900, chair: 1400, sofa: 1900, lamp: 2400 } as const

/**
 * A stand-in that occupies the same footprint as the model it replaces, so the room
 * looks furnished the moment it renders and nothing jumps when the real model arrives.
 * Ghosts never cast or receive shadows (ShadowCasters honours `noShadow`).
 */
function Ghost({ kind }: { kind: 'flowers' | 'plant' | 'sofa' | 'chair' | 'lamp' }) {
  const solid = { userData: { noShadow: true } }
  const mat = (color: string, roughness = 0.9) => <meshStandardMaterial color={color} roughness={roughness} />
  switch (kind) {
    case 'flowers':
      return (
        <group>
          <mesh position={[0, 0.05, 0]} {...solid}>
            <cylinderGeometry args={[0.05, 0.06, 0.1, 12]} />
            {mat('#e8e2dc', 0.2)}
          </mesh>
          <mesh position={[0, 0.16, 0]} {...solid}>
            <sphereGeometry args={[0.07, 10, 8]} />
            {mat(C.sage)}
          </mesh>
        </group>
      )
    case 'plant':
      return (
        <group>
          <mesh position={[0, 0.14, 0]} {...solid}>
            <cylinderGeometry args={[0.16, 0.12, 0.28, 12]} />
            {mat(C.trim)}
          </mesh>
          <mesh position={[0, 0.62, 0]} {...solid}>
            <sphereGeometry args={[0.34, 10, 8]} />
            {mat(C.sage)}
          </mesh>
        </group>
      )
    case 'sofa':
      return (
        <group>
          <mesh position={[0, 0.32, 0]} {...solid}>
            <boxGeometry args={[2.2, 0.5, 0.85]} />
            {mat(C.blush)}
          </mesh>
          <mesh position={[0, 0.72, -0.38]} {...solid}>
            <boxGeometry args={[2.2, 0.8, 0.18]} />
            {mat(C.blush)}
          </mesh>
        </group>
      )
    case 'chair':
      return (
        <group>
          <mesh position={[0, 0.42, 0]} {...solid}>
            <boxGeometry args={[0.62, 0.12, 0.6]} />
            {mat(C.sage)}
          </mesh>
          <mesh position={[0, 0.75, -0.26]} {...solid}>
            <boxGeometry args={[0.62, 0.68, 0.12]} />
            {mat(C.sage)}
          </mesh>
        </group>
      )
    case 'lamp':
      return (
        <group>
          <mesh position={[0, 0.02, 0]} {...solid}>
            <cylinderGeometry args={[0.11, 0.13, 0.04, 12]} />
            {mat(C.charcoal)}
          </mesh>
          <mesh position={[0, 0.2, 0]} {...solid}>
            <cylinderGeometry args={[0.02, 0.02, 0.32, 8]} />
            {mat(C.trim)}
          </mesh>
          <mesh position={[0, 0.4, 0]} {...solid}>
            <coneGeometry args={[0.14, 0.16, 14, 1, true]} />
            {mat('#f6dcd2', 0.75)}
          </mesh>
        </group>
      )
  }
}

/**
 * Fades a group from invisible to fully opaque over `duration` seconds.
 * Prevents the hard "snap" when the Ghost placeholder is replaced by the real model.
 * The useFrame ticker unregisters itself once the fade is complete.
 */
function FadeIn({ children, duration = 0.5 }: { children: React.ReactNode; duration?: number }) {
  const ref = useRef<THREE.Group>(null)
  const elapsed = useRef(0)
  const done = useRef(false)
  useFrame((_, rawDt) => {
    if (done.current || !ref.current) return
    elapsed.current = Math.min(elapsed.current + Math.min(rawDt, 0.05), duration)
    const t = elapsed.current / duration
    // ease-out cubic so the pop-in is fast but not abrupt
    const opacity = t * t * (3 - 2 * t)
    ref.current.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      for (const m of mats) {
        if ('opacity' in m) (m as THREE.MeshStandardMaterial).opacity = opacity
      }
    })
    if (opacity >= 1) done.current = true // stop ticking — no more per-frame work needed
  })
  return <group ref={ref}>{children}</group>
}

/**
 * Clone of a loaded model, with real-time glass swapped for a cheap see-through look.
 * (Transmission needs an extra full-scene render every frame, which makes weak GPUs stutter.)
 */
function useModel(path: string, fabric?: string) {
  // the GLBs are Draco-compressed (npm run compress:models); the decoder is vendored
  // under public/draco so loading never depends on Google's CDN
  const { scene } = useGLTF(path, `${import.meta.env.BASE_URL}draco/`)
  const clone = useMemo(() => scene.clone(true), [scene])
  useLayoutEffect(() => {
    // some files carry their own showroom light: the room has its own
    const lights: THREE.Object3D[] = []
    clone.traverse((o) => {
      if ((o as THREE.Light).isLight) lights.push(o)
    })
    lights.forEach((l) => l.removeFromParent())
    clone.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      o.castShadow = true
      o.receiveShadow = true
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      for (const m of mats) {
        // repaint the upholstery in a room colour (the originals come in strong red and green)
        if (fabric && m instanceof THREE.MeshStandardMaterial && /fabric/i.test(m.name + o.name)) {
          m.map = null
          m.metalnessMap = null
          m.roughnessMap = null
          m.aoMap = null
          m.color.set(fabric)
          m.needsUpdate = true
        }
        if (m instanceof THREE.MeshPhysicalMaterial && m.transmission > 0) {
          m.transmission = 0
          m.transparent = true
          m.opacity = 0.32
          m.depthWrite = false
          o.castShadow = false
        }
      }
    })
  }, [clone, fabric])
  return clone
}

/** Glass vase with spring flowers. About 20 cm tall at scale 1. */
export function FlowerVase({ scale = 1 }: { scale?: number }) {
  return (
    <Deferred delay={DELAYS.flowers} fallback={<Ghost kind="flowers" />}>
      <VaseInner scale={scale} />
    </Deferred>
  )
}

function VaseInner({ scale }: { scale: number }) {
  const model = useModel(FLOWERS)
  return <FadeIn><primitive object={model} scale={scale} /></FadeIn>
}

/** Big leafy plant in a clay pot. About 85 cm tall at scale 1. */
export function LeafyPlant({ scale = 1 }: { scale?: number }) {
  return (
    <Deferred delay={DELAYS.plant} fallback={<Ghost kind="plant" />}>
      <PlantInner scale={scale} />
    </Deferred>
  )
}

function PlantInner({ scale }: { scale: number }) {
  const model = useModel(PLANT)
  return <FadeIn><primitive object={model} scale={scale} /></FadeIn>
}

/** A velvet sofa (2.2 m wide at scale 1), facing +z. */
export function VelvetSofa({ scale = 1, fabric }: { scale?: number; fabric?: string }) {
  return (
    <Deferred delay={DELAYS.sofa} fallback={<Ghost kind="sofa" />}>
      <SofaInner scale={scale} fabric={fabric} />
    </Deferred>
  )
}

function SofaInner({ scale, fabric }: { scale: number; fabric?: string }) {
  const model = useModel(SOFA, fabric)
  return <FadeIn><primitive object={model} scale={scale} /></FadeIn>
}

/** An upholstered accent chair with a soft sheen (about 0.83 m wide at scale 1), facing +z. */
export function AccentChair({ scale = 1, fabric }: { scale?: number; fabric?: string }) {
  return (
    <Deferred delay={DELAYS.chair} fallback={<Ghost kind="chair" />}>
      <ChairInner scale={scale} fabric={fabric} />
    </Deferred>
  )
}

function ChairInner({ scale, fabric }: { scale: number; fabric?: string }) {
  const model = useModel(CHAIR, fabric)
  return <FadeIn><primitive object={model} scale={scale} /></FadeIn>
}

/**
 * A table lamp with a glass base and an iridescent shade (about 48 cm tall at scale 1).
 * `glowRef.current` (0..1) lights the shade from inside, read inside the frame loop
 * so easing the brightness never re-renders React.
 */
export function IridescentLamp({ scale = 1, glowRef }: { scale?: number; glowRef?: { current: number } }) {
  return (
    <Deferred delay={DELAYS.lamp} fallback={<Ghost kind="lamp" />}>
      <LampInner scale={scale} glowRef={glowRef} />
    </Deferred>
  )
}

function LampInner({ scale, glowRef }: { scale: number; glowRef?: { current: number } }) {
  const model = useModel(LAMP)
  const shade = useMemo(() => {
    const found: THREE.MeshStandardMaterial[] = []
    model.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      for (const m of mats) {
        if (m instanceof THREE.MeshStandardMaterial && /^IridescenceLamp(Iridescence)?$/.test(m.name)) {
          // the original shade renders almost black in this light: make it soft blush linen instead
          if (m instanceof THREE.MeshPhysicalMaterial) {
            m.iridescence = 0
            m.transmission = 0
          }
          m.map = null
          m.metalnessMap = null
          m.roughnessMap = null
          m.aoMap = null
          m.color.set('#f6dcd2')
          m.metalness = 0
          m.roughness = 0.75
          m.side = THREE.DoubleSide
          m.needsUpdate = true
          found.push(m)
        }
      }
    })
    return found
  }, [model])
  useFrame(() => {
    const glow = glowRef?.current ?? 0
    for (const m of shade) {
      m.emissive.set('#ffd9a0')
      m.emissiveIntensity = glow * 0.55
    }
  })
  return <primitive object={model} scale={scale} />
}
