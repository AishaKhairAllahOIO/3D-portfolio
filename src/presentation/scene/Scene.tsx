import { Suspense, useLayoutEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { PerformanceMonitor } from '@react-three/drei'
import { Bloom, EffectComposer, N8AO, SMAA, ToneMapping, Vignette } from '@react-three/postprocessing'
import { ToneMappingMode } from 'postprocessing'
import * as THREE from 'three'
import type { AgendaItem, SkillGroup } from '@/domain'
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

/** Turns shadows on for every solid mesh in the room. */
function ShadowCasters({ children }: { children: React.ReactNode }) {
  const ref = useRef<THREE.Group>(null)
  useLayoutEffect(() => {
    ref.current?.traverse((o) => {
      if (!(o instanceof THREE.Mesh) || o.userData.keepShadows) return
      if (o.userData.noShadow) {
        o.castShadow = false
        o.receiveShadow = false
        return
      }
      if (o.userData.noCast) {
        o.receiveShadow = true
        return
      }
      const mat = Array.isArray(o.material) ? o.material[0] : o.material
      const solid = !(mat as THREE.Material | undefined)?.transparent && !(mat instanceof THREE.MeshBasicMaterial)
      o.castShadow = solid
      o.receiveShadow = true
    })
  })
  return <group ref={ref}>{children}</group>
}

/**
 * What makes it look photographed rather than rendered:
 * contact shadows in corners and under furniture (ambient occlusion), a soft glow round bright lights,
 * gentle tone mapping and a light vignette. The heavy part is skipped on small screens.
 */
function Effects() {
  const small = window.innerWidth < 820
  return (
    <EffectComposer multisampling={0} enableNormalPass={false}>
      {!small && <N8AO aoRadius={0.55} distanceFalloff={1.2} intensity={2.4} halfRes quality="medium" />}
      <Bloom mipmapBlur intensity={0.55} luminanceThreshold={1.05} luminanceSmoothing={0.25} />
      <ToneMapping mode={ToneMappingMode.NEUTRAL} />
      <Vignette offset={0.35} darkness={0.4} />
      <SMAA />
    </EffectComposer>
  )
}

export function Scene({ skillGroups, agenda }: { skillGroups: readonly SkillGroup[]; agenda: readonly AgendaItem[] }) {
  const select = useUiStore((s) => s.select)
  // Start sharp; if the device struggles, PerformanceMonitor steps the resolution down (and back up).
  const [dpr, setDpr] = useState(1.5)
  return (
    <Canvas
      shadows="percentage"
      dpr={dpr}
      camera={{ fov: 58, near: 0.2, far: 60, position: HALLWAY_VIEW.position, rotation: HALLWAY_ROTATION }}
      gl={{ antialias: true, alpha: true, toneMapping: THREE.NoToneMapping }}
      onCreated={({ camera }) => {
        camera.position.set(...HALLWAY_VIEW.position)
        camera.rotation.set(...HALLWAY_ROTATION, 'YXZ')
      }}
      onPointerMissed={() => {
        if (dragState.moved > 6) return
        select('home')
      }}
    >
      <PerformanceMonitor onDecline={() => setDpr(1)} onIncline={() => setDpr(Math.min(2, window.devicePixelRatio))} />
      <Lights />
      <Effects />
      <CameraRig />
      <Suspense fallback={null}>
        <ShadowCasters>
          <Room skillGroups={skillGroups} agenda={agenda} />
        </ShadowCasters>
      </Suspense>
    </Canvas>
  )
}
