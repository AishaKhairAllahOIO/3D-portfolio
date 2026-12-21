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






const DELAYS = { flowers: 400, plant: 900, chair: 1400, sofa: 1900, lamp: 2400 } as const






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
            {mat(C.blush)}
          </mesh>
          <mesh position={[0, 0.75, -0.26]} {...solid}>
            <boxGeometry args={[0.62, 0.68, 0.12]} />
            {mat(C.blush)}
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






function FadeIn({ children, duration = 0.5 }: { children: React.ReactNode; duration?: number }) {
  const ref = useRef<THREE.Group>(null)
  const elapsed = useRef(0)
  const done = useRef(false)
  useFrame((_, rawDt) => {
    if (done.current || !ref.current) return
    elapsed.current = Math.min(elapsed.current + Math.min(rawDt, 0.05), duration)
    const t = elapsed.current / duration
    
    const opacity = t * t * (3 - 2 * t)
    ref.current.traverse((o) => {
      if (!(o instanceof THREE.Mesh)) return
      const mats = Array.isArray(o.material) ? o.material : [o.material]
      for (const m of mats) {
        if ('opacity' in m) (m as THREE.MeshStandardMaterial).opacity = opacity
      }
    })
    if (opacity >= 1) done.current = true 
  })
  return <group ref={ref}>{children}</group>
}





function useModel(path: string, fabric?: string, forceColor = false) {
  
  
  const { scene } = useGLTF(path, `${import.meta.env.BASE_URL}draco/`)
  const clone = useMemo(() => scene.clone(true), [scene])
  useLayoutEffect(() => {
    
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
        
        if (fabric && m instanceof THREE.MeshStandardMaterial && (forceColor || /fabric/i.test(m.name + o.name))) {
          if (!forceColor) {
            m.map = null
            m.metalnessMap = null
            m.roughnessMap = null
            m.aoMap = null
          }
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


export function AccentChair({ scale = 1, fabric }: { scale?: number; fabric?: string }) {
  return (
    <Deferred delay={DELAYS.chair} fallback={<Ghost kind="chair" />}>
      <ChairInner scale={scale} fabric={fabric} />
    </Deferred>
  )
}

function ChairInner({ scale, fabric }: { scale: number; fabric?: string }) {
  const model = useModel(CHAIR, fabric, true)
  const floorOffset = useMemo(() => {
    model.updateMatrixWorld(true)
    return -new THREE.Box3().setFromObject(model).min.y * scale
  }, [model, scale])
  return (
    <FadeIn>
      <group position={[0, floorOffset, 0]} scale={scale}>
        <primitive object={model} />
      </group>
    </FadeIn>
  )
}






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
