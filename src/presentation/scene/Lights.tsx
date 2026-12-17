import { useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { useLightState } from './useLightState'
import { ROOM } from './layout'

const DAY = { sky: new THREE.Color('#fff7f2'), ground: new THREE.Color('#e9d2cf'), sun: new THREE.Color('#fff7f1') }
const NIGHT = { sky: new THREE.Color('#8f86ff'), ground: new THREE.Color('#3a2a66'), sun: new THREE.Color('#b8c6ff') }

const SPAN = ROOM.x1 + 1.5
/** The apartment is wide, so the shadow map needs to be big to stay crisp. */
const SHADOW_MAP = typeof window !== 'undefined' && window.innerWidth < 820 ? 1024 : 1536

/** Studio lighting that glides between day and night. */
export function Lights() {
  const light = useLightState()
  const hemi = useRef<THREE.HemisphereLight>(null)
  const sun = useRef<THREE.DirectionalLight>(null)
  const scene = useThree((s) => s.scene)
  const prevEnvIntensity = useRef(-1)

  useFrame(() => {
    const { night, daylight } = light.current
    if (hemi.current) {
      hemi.current.color.lerpColors(DAY.sky, NIGHT.sky, night)
      hemi.current.groundColor.lerpColors(DAY.ground, NIGHT.ground, night)
      hemi.current.intensity = THREE.MathUtils.lerp(0.32, 1.15, daylight)
    }
    if (sun.current) {
      sun.current.color.lerpColors(DAY.sun, NIGHT.sun, night)
      sun.current.intensity = THREE.MathUtils.lerp(0.2, 1.9, daylight)
    }
    const nextEnv = THREE.MathUtils.lerp(0.22, 0.9, daylight)
    if (Math.abs(nextEnv - prevEnvIntensity.current) > 0.001) {
      scene.environmentIntensity = nextEnv
      prevEnvIntensity.current = nextEnv
    }
  })

  return (
    <>
      {/* soft studio reflections for the metals, glass and glossy surfaces */}
      <Environment resolution={256}>
        <Lightformer form="rect" intensity={2.4} color="#fff6ee" position={[0, 6, 3]} scale={[10, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.4} color="#ffe0e6" position={[-6, 3, 2]} scale={[6, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={1.2} color="#e6eeff" position={[6, 3, 3]} scale={[6, 4, 1]} target={[0, 0, 0]} />
        <Lightformer form="rect" intensity={2.2} color="#ffffff" position={[0, 3, 9]} scale={[12, 5, 1]} target={[0, 0, 0]} />
      </Environment>

      <hemisphereLight ref={hemi} args={['#fff7f2', '#ecc9c3', 0.9]} />
      <directionalLight
        ref={sun}
        position={[7, 7.5, 6.5]}
        castShadow
        shadow-mapSize={[SHADOW_MAP, SHADOW_MAP]}
        shadow-camera-left={-SPAN}
        shadow-camera-right={SPAN}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-near={0.5}
        shadow-camera-far={28}
        shadow-bias={-0.0004}
        shadow-normalBias={0.03}
      />
    </>
  )
}
