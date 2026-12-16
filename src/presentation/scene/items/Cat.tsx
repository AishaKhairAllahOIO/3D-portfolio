import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame } from '@react-three/fiber'
import { useAnimations, useGLTF } from '@react-three/drei'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import * as THREE from 'three'
import { DOOR_ENTRY_SECONDS, DOOR_EXIT_SECONDS, ENTRY_HOP_SECONDS } from '../cameraViews'
import { DOOR_Z, ROOM } from '../layout'
import { useUiStore } from '../../state/uiStore'

const CAT_URL = `${import.meta.env.BASE_URL}models/cat.glb`
const CAT_HEIGHT = 0.56
const WALK_CLIP_SECONDS = 0.8
const WALK_STRIDE_LENGTH = 0.52

export const SEAT = new THREE.Vector3(-3.62, 0.625, 0.6)
const SEAT_FLOOR = new THREE.Vector3(-3.15, 0, 0.6)
const SEAT_HEADING = Math.PI / 2
const DOORSTEP = new THREE.Vector3(ROOM.x1 + 0.55, 0, DOOR_Z - 0.78)
const ENTRY_PATH = [
  DOORSTEP,
  new THREE.Vector3(3.92, 0, DOOR_Z),
  new THREE.Vector3(3.1, 0, 1.45),
  new THREE.Vector3(1.1, 0, 0.72),
  new THREE.Vector3(-1.55, 0, 0.6),
  SEAT_FLOOR,
]

type CatPose = 'doorstep' | 'walking-in' | 'jumping-in' | 'inside' | 'walking-out'
type ClipName = 'sit' | 'sleep' | 'call' | 'walk' | 'jump'

interface CatPath {
  curve: THREE.CatmullRomCurve3
  elapsed: number
  duration: number
  destination: THREE.Vector3
}

interface Jump {
  elapsed: number
  from: THREE.Vector3
  to: THREE.Vector3
}

useGLTF.preload(CAT_URL)

/** One animated cat moves between the doormat and its seat; it is never mounted twice. */
export function Cat() {
  const { scene, animations } = useGLTF(CAT_URL)
  const transit = useUiStore((s) => s.transit)
  const entered = useUiStore((s) => s.entered)
  const entranceStage = useUiStore((s) => s.entranceStage)
  const entranceHover = useUiStore((s) => s.entranceHover)
  const reacting = entranceHover || entranceStage === 'ringing' || entranceStage === 'stretching'
  const modelRoot = useRef<THREE.Group>(null)
  const catRoot = useRef<THREE.Group>(null)
  const path = useRef<CatPath | null>(null)
  const jump = useRef<Jump | null>(null)
  const tangent = useRef(new THREE.Vector3())
  const activeAction = useRef<THREE.AnimationAction | null>(null)
  const walkTimeScale = useRef(1)
  const [pose, setPose] = useState<CatPose>('doorstep')

  const model = useMemo(() => {
    const instance = clone(scene)
    instance.traverse((object) => {
      if (object.name === 'cat_LOD1') object.visible = false
    })
    return instance
  }, [scene])
  const modelFit = useMemo(() => {
    model.updateMatrixWorld(true)
    const bounds = new THREE.Box3().setFromObject(model)
    const height = bounds.getSize(new THREE.Vector3()).y
    const scale = CAT_HEIGHT / height
    return { scale, footOffset: -bounds.min.y * scale }
  }, [model])
  const { actions } = useAnimations(animations, modelRoot)

  useEffect(() => {
    if (transit === 'entering') {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        path.current = null
        jump.current = null
        catRoot.current?.position.copy(SEAT)
        catRoot.current?.rotation.set(0, SEAT_HEADING, 0)
        setPose('inside')
        return
      }
      const curve = new THREE.CatmullRomCurve3(ENTRY_PATH.map((point) => point.clone()), false, 'centripetal')
      walkTimeScale.current = (curve.getLength() / DOOR_ENTRY_SECONDS) * (WALK_CLIP_SECONDS / WALK_STRIDE_LENGTH)
      path.current = {
        curve,
        elapsed: 0,
        duration: DOOR_ENTRY_SECONDS,
        destination: SEAT_FLOOR,
      }
      jump.current = null
      setPose('walking-in')
    } else if (transit === 'leaving') {
      const from = catRoot.current?.position.clone() ?? SEAT.clone()
      const curve = new THREE.CatmullRomCurve3([
        from,
        new THREE.Vector3(-2.2, 0.2, 0.75),
        new THREE.Vector3(0.8, 0, 0.85),
        new THREE.Vector3(3.12, 0, 1.5),
        new THREE.Vector3(4.05, 0, DOOR_Z),
        DOORSTEP.clone(),
      ], false, 'centripetal')
      walkTimeScale.current = (curve.getLength() / DOOR_EXIT_SECONDS) * (WALK_CLIP_SECONDS / WALK_STRIDE_LENGTH)
      path.current = {
        curve,
        elapsed: 0,
        duration: DOOR_EXIT_SECONDS,
        destination: DOORSTEP,
      }
      jump.current = null
      setPose('walking-out')
    } else if (transit === 'skipping') {
      path.current = null
      jump.current = null
      catRoot.current?.position.copy(SEAT)
      catRoot.current?.rotation.set(0, SEAT_HEADING, 0)
      setPose('inside')
    } else if (transit === 'none') {
      path.current = null
      if (entered) {
        catRoot.current?.position.copy(SEAT)
        catRoot.current?.rotation.set(0, SEAT_HEADING, 0)
        setPose('inside')
      } else {
        catRoot.current?.position.copy(DOORSTEP)
        catRoot.current?.rotation.set(0, SEAT_HEADING, 0)
        setPose('doorstep')
      }
    }
  }, [entered, transit])

  useEffect(() => {
    const clip: ClipName =
      pose === 'walking-in' || pose === 'walking-out'
        ? 'walk'
        : pose === 'jumping-in'
          ? 'jump'
          : pose === 'inside'
            ? 'sleep'
            : reacting
              ? 'call'
              : 'sit'
    const action = actions[clip]
    if (!action) throw new Error(`Cat animation "${clip}" is missing from ${CAT_URL}`)

    activeAction.current?.fadeOut(0.18)
    action.reset()
    const looping = clip === 'walk' || clip === 'sit' || clip === 'sleep'
    action.setLoop(looping ? THREE.LoopRepeat : THREE.LoopOnce, looping ? Infinity : 1)
    action.clampWhenFinished = !looping
    action.timeScale =
      clip === 'walk'
        ? walkTimeScale.current
        : clip === 'jump'
          ? 1.33 / ENTRY_HOP_SECONDS
          : 1
    action.fadeIn(0.18).play()
    activeAction.current = action
    return () => {
      action.fadeOut(0.18)
      if (activeAction.current === action) activeAction.current = null
    }
  }, [actions, pose, reacting])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const root = catRoot.current
    if (!root) return

    const currentPath = path.current
    if (currentPath) {
      const progress = Math.min(1, (currentPath.elapsed += dt) / currentPath.duration)
      currentPath.curve.getPointAt(progress, root.position)
      currentPath.curve.getTangentAt(progress, tangent.current)
      const heading = Math.atan2(tangent.current.x, tangent.current.z)
      root.rotation.y = THREE.MathUtils.damp(root.rotation.y, heading, 8, dt)
      if (progress >= 1) {
        root.position.copy(currentPath.destination)
        path.current = null
        if (pose === 'walking-in') {
          jump.current = { elapsed: 0, from: SEAT_FLOOR.clone(), to: SEAT.clone() }
          setPose('jumping-in')
        } else {
          root.rotation.y = SEAT_HEADING
          setPose('doorstep')
        }
      }
      return
    }

    const currentJump = jump.current
    if (currentJump) {
      const progress = Math.min(1, (currentJump.elapsed += dt) / ENTRY_HOP_SECONDS)
      const eased = progress * progress * (3 - 2 * progress)
      root.position.lerpVectors(currentJump.from, currentJump.to, eased)
      root.position.y += Math.sin(progress * Math.PI) * 0.12
      root.rotation.y = SEAT_HEADING
      if (progress >= 1) {
        root.position.copy(SEAT)
        jump.current = null
        setPose('inside')
      }
    }
  })

  return (
    <group ref={catRoot} position={DOORSTEP.toArray()} rotation={[0, SEAT_HEADING, 0]}>
      <group ref={modelRoot}>
        <primitive object={model} scale={modelFit.scale} position={[0, modelFit.footOffset, 0]} />
      </group>
    </group>
  )
}
