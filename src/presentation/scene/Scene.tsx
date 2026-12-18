import { Suspense, lazy, useLayoutEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import * as THREE from 'three'
import type { AgendaItem, ExperienceItem, SkillGroup } from '@/domain'
import { useUiStore } from '../state/uiStore'
import { CameraRig } from './CameraRig'
import { Lights } from './Lights'
import { HALLWAY_VIEW } from './cameraViews'
import { dragState } from './dragState'
import { Room } from './Room'

const HALLWAY_ROTATION: [number, number, number] = (() => {
  const [px, py, pz] = HALLWAY_VIEW.position
  const [tx, ty, tz] = HALLWAY_VIEW.target
  return [
    Math.atan2(ty - py, Math.hypot(tx - px, tz - pz)),
    Math.atan2(-(tx - px), -(tz - pz)),
    0,
  ]
})()

// The postprocessing stack is its own lazy chunk: it composes in only after it arrives,
// while the room keeps rendering with plain tone mapping in the meantime. The chunk is
// prefetched below so it is normally mounted while the opaque intro screen still covers
// the canvas — the visitor never sees the moment tone mapping switches on.
const Effects = lazy(() => import('./Effects').then((m) => ({ default: m.Effects })))
void import('./Effects') // prefetch: keep the grading switch off the visible critical path

/** Turns shadows on for every solid mesh in the room. */
function ShadowCasters({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  // empty deps: shadow flags only need to be set once after the room mounts
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || o.userData.keepShadows) return
      // Inherit noShadow/noCast from the nearest ancestor group that declares it
      const inheritedNoShadow = o.userData.noShadow || (() => {
        let p = o.parent
        while (p) {
          if (p.userData.noShadow) return true
          p = p.parent
        }
        return false
      })()
      const inheritedNoCast = !inheritedNoShadow && (o.userData.noCast || (() => {
        let p = o.parent
        while (p) {
          if (p.userData.noCast) return true
          p = p.parent
        }
        return false
      })())
      if (inheritedNoShadow) {
        o.castShadow = false
        o.receiveShadow = false
        return
      }
      if (inheritedNoCast) {
        o.receiveShadow = true
        return
      }
      const mat = Array.isArray(o.material) ? o.material[0] : o.material
      const solid = !(mat as THREE.Material | undefined)?.transparent && !(mat instanceof THREE.MeshBasicMaterial)
      o.castShadow = solid
      o.receiveShadow = true
    })
  }, [])
  return <group ref={ref}>{children}</group>
}

/**
 * What makes it look photographed rather than rendered lives in ./Effects, loaded lazily.
 */
export function Scene({ skillGroups, agenda, experience }: { skillGroups: readonly SkillGroup[]; agenda: readonly AgendaItem[]; experience: readonly ExperienceItem[] }) {
  const select = useUiStore((s) => s.select)
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 820
  // Mobile: cap at 1.0 (retina 3× screens cause huge fill-rate cost for little gain).
  // Desktop: cap at 1.5 so retina monitors don't render at 3×.
  const dprCap = isMobile ? 1.0 : 1.5
  const [dpr, setDpr] = useState(() =>
    Math.min(dprCap, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1),
  )
  // Hysteresis: without it the monitor can oscillate around its threshold and the canvas
  // visibly re-resolves (a sharpness flicker) every few seconds on borderline devices.
  const dprLock = useRef(0)
  const stepDpr = (next: number) => {
    const now = performance.now()
    if (now < dprLock.current) return
    dprLock.current = now + 5000
    setDpr(next)
  }
  const entered = useUiStore((s) => s.entered)
  return (
    <Canvas
      shadows={isMobile ? 'basic' : 'percentage'}
      dpr={dpr}

      camera={{ fov: 58, near: 0.2, far: 60, position: HALLWAY_VIEW.position, rotation: HALLWAY_ROTATION }}
      gl={{ antialias: false, alpha: true, toneMapping: THREE.NoToneMapping }}
      onCreated={({ camera }) => {
        camera.position.set(...HALLWAY_VIEW.position)
        camera.rotation.set(...HALLWAY_ROTATION, 'YXZ')
      }}
      onPointerMissed={() => {
        if (dragState.moved > 6) return
        select('home')
      }}
    >
      {/*
        Tighter bounds [0.60, 0.85] reduce how often the monitor triggers a DPR
        step — the previous [0.65, 0.90] window was narrow enough to oscillate on
        borderline devices. flipflops=4 adds one extra confirmation before locking
        the direction, and the 5-second dprLock already prevents rapid re-fires.
        factor=0.5 is kept: a full DPR step (e.g. 1.5→1.0) rather than a small
        increment means fewer total resizes before the device settles.
      */}
      <PerformanceMonitor
        bounds={() => [0.60, 0.85]}
        flipflops={4}
        factor={0.5}
        onDecline={() => stepDpr(1)}
        onIncline={() => stepDpr(Math.min(1.5, window.devicePixelRatio || 1))}
      />
      <Lights />
      {/* mount Effects only after the visitor has entered so the tone-mapping switch
          happens while the door animation covers the canvas, not at first paint */}
      {entered && (
        <Suspense fallback={null}>
          <Effects />
        </Suspense>
      )}
      <CameraRig />
      <Suspense fallback={null}>
        <ShadowCasters>
          <Room skillGroups={skillGroups} agenda={agenda} experience={experience} />
        </ShadowCasters>
      </Suspense>
    </Canvas>
  )
}
