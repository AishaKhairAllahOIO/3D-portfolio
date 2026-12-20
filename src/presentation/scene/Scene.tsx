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

const Effects = lazy(() => import('./Effects').then((m) => ({ default: m.Effects })))

function ShadowCasters({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null)

  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || o.userData.keepShadows) return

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

export function Scene({ skillGroups, agenda, experience }: { skillGroups: readonly SkillGroup[]; agenda: readonly AgendaItem[]; experience: readonly ExperienceItem[] }) {
  const select = useUiStore((s) => s.select)
  const isMobile = typeof window !== 'undefined' && window.innerWidth < 820

  const dprCap = isMobile ? 1.0 : 1.25
  const [dpr, setDpr] = useState(() =>
    Math.min(dprCap, typeof window !== 'undefined' ? window.devicePixelRatio || 1 : 1),
  )
  const [lowPerformance, setLowPerformance] = useState(false)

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
      <PerformanceMonitor
        bounds={() => [0.60, 0.85]}
        flipflops={4}
        factor={0.5}
        onDecline={() => {
          setLowPerformance(true)
          stepDpr(1)
        }}
        onIncline={() => {
          setLowPerformance(false)
          stepDpr(Math.min(dprCap, window.devicePixelRatio || 1))
        }}
      />
      <Lights />
      {entered && (
        <Suspense fallback={null}>
          <Effects performanceMode={lowPerformance} />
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
