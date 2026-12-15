import { useLayoutEffect, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { useFrame } from '@react-three/fiber'
import * as THREE from 'three'

const url = (name: string) => `${import.meta.env.BASE_URL}models/${name}.glb`
const FLOWERS = url('GlassVaseFlowers')
const PLANT = url('DiffuseTransmissionPlant')
const SOFA = url('GlamVelvetSofa')
const CHAIR = url('SheenChair')
const LAMP = url('IridescenceLamp')

useGLTF.preload(FLOWERS)
useGLTF.preload(PLANT)
useGLTF.preload(SOFA)
useGLTF.preload(CHAIR)
useGLTF.preload(LAMP)

/**
 * Clone of a loaded model, with real-time glass swapped for a cheap see-through look.
 * (Transmission needs an extra full-scene render every frame, which makes weak GPUs stutter.)
 */
function useModel(path: string, fabric?: string) {
  const { scene } = useGLTF(path)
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
  const model = useModel(FLOWERS)
  return <primitive object={model} scale={scale} />
}

/** Big leafy plant in a clay pot. About 85 cm tall at scale 1. */
export function LeafyPlant({ scale = 1 }: { scale?: number }) {
  const model = useModel(PLANT)
  return <primitive object={model} scale={scale} />
}

/** A velvet sofa (2.2 m wide at scale 1), facing +z. */
export function VelvetSofa({ scale = 1, fabric }: { scale?: number; fabric?: string }) {
  const model = useModel(SOFA, fabric)
  return <primitive object={model} scale={scale} />
}

/** An upholstered accent chair with a soft sheen (about 0.83 m wide at scale 1), facing +z. */
export function AccentChair({ scale = 1, fabric }: { scale?: number; fabric?: string }) {
  const model = useModel(CHAIR, fabric)
  return <primitive object={model} scale={scale} />
}

/**
 * A table lamp with a glass base and an iridescent shade (about 48 cm tall at scale 1).
 * `glow` (0..1) lights the shade from inside.
 */
export function IridescentLamp({ scale = 1, glow = 0 }: { scale?: number; glow?: number }) {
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
    for (const m of shade) {
      m.emissive.set('#ffd9a0')
      m.emissiveIntensity = glow * 0.55
    }
  })
  return <primitive object={model} scale={scale} />
}
