import { useEffect, useMemo, useRef, useState } from 'react'
import { useFrame, useThree, type ThreeEvent } from '@react-three/fiber'
import { Html, useAnimations, useGLTF } from '@react-three/drei'
import { clone } from 'three/addons/utils/SkeletonUtils.js'
import * as THREE from 'three'
import { DOOR_ENTRY_SECONDS, DOOR_EXIT_SECONDS, ENTRY_HOP_SECONDS } from '../cameraViews'
import { DOOR_Z, ROOM } from '../layout'
import { useUiStore } from '../../state/uiStore'
import { Deferred } from '../deferred'

const CAT_URL = `${import.meta.env.BASE_URL}models/cat.glb`
const CAT_HEIGHT = 0.56
const WALK_CLIP_SECONDS = 0.8
const WALK_STRIDE_LENGTH = 0.52

export const SEAT = new THREE.Vector3(-1.45, 0, -0.3)
const SEAT_FLOOR = new THREE.Vector3(-1.45, 0, -0.3)
const SEAT_HEADING = 0.65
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

function FloatingHeart({ index }: { index: number }) {
  const heart = useRef<THREE.Group>(null)
  const material = useRef<THREE.MeshBasicMaterial>(null)
  const elapsed = useRef(0)
  const camera = useThree((state) => state.camera)
  const offset = useMemo(() => (index - 1) * 0.22, [index])
  const geometry = useMemo(() => {
    const shape = new THREE.Shape()
    shape.moveTo(0, -0.12)
    shape.bezierCurveTo(-0.02, -0.06, -0.22, 0.02, -0.22, 0.16)
    shape.bezierCurveTo(-0.22, 0.32, 0, 0.34, 0, 0.18)
    shape.bezierCurveTo(0, 0.34, 0.22, 0.32, 0.22, 0.16)
    shape.bezierCurveTo(0.22, 0.02, 0.02, -0.06, 0, -0.12)
    return new THREE.ShapeGeometry(shape)
  }, [])

  useFrame((_, rawDt) => {
    if (!heart.current) return
    elapsed.current += Math.min(rawDt, 0.05)
    const t = elapsed.current
    heart.current.position.set(offset + Math.sin(t * 3 + index) * 0.05, t * 0.38, Math.sin(t * 2) * 0.04)
    heart.current.scale.setScalar(0.65 + Math.sin(t * 5) * 0.08)
    heart.current.lookAt(camera.position)
    if (material.current) material.current.opacity = Math.max(0, 1 - t / 1.8)
  })

  return (
    <group ref={heart} position={[offset, 0.72, 0]}>
      <mesh geometry={geometry}>
        <meshBasicMaterial ref={material} color="#ff8fab" transparent opacity={1} depthWrite={false} toneMapped={false} />
      </mesh>
    </group>
  )
}

/**
 * The cat's own loading boundary: the GLB is fetched well after the browser goes
 * idle so it never competes with the room shell or the entrance animation.
 * 800 ms gives the first paint and door-open animation time to complete before
 * the cat parse starts; the doorstep simply stays empty until the model lands.
 * One animated cat moves between the doormat and its seat; it is never mounted twice.
 */
export function Cat() {
  return (
    <Deferred delay={800}>
      <CatRig />
    </Deferred>
  )
}

function CatRig() {
  const { scene, animations } = useGLTF(CAT_URL, `${import.meta.env.BASE_URL}draco/`)
  const transit = useUiStore((s) => s.transit)
  const entered = useUiStore((s) => s.entered)
  const entranceStage = useUiStore((s) => s.entranceStage)
  const entranceHover = useUiStore((s) => s.entranceHover)
  const [petting, setPetting] = useState(false)
  const [hovered, setHovered] = useState(false)
  const [heartBurst, setHeartBurst] = useState(0)
  const [showBubble, setShowBubble] = useState(false)
  const bubbleTimer = useRef<number | null>(null)
  const pettingTimer = useRef<number | null>(null)
  const reducedMotion = useRef(window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const reacting = petting || entranceHover || entranceStage === 'ringing' || entranceStage === 'stretching'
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
        new THREE.Vector3(-0.75, 0.2, 0.75),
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
    if (!hovered) return
    document.body.style.cursor = 'pointer'
    return () => {
      document.body.style.cursor = ''
    }
  }, [hovered])

  useEffect(() => {
    if (heartBurst === 0) return
    const timeout = window.setTimeout(() => setHeartBurst(0), 1800)
    return () => window.clearTimeout(timeout)
  }, [heartBurst])

  // show welcome bubble — on mount (first load) and on every click
  const triggerBubble = () => {
    setShowBubble(true)
    if (bubbleTimer.current !== null) window.clearTimeout(bubbleTimer.current)
    if (!reducedMotion.current) {
      bubbleTimer.current = window.setTimeout(() => setShowBubble(false), 2200)
    }
  }

  // bubble on first mount
  useEffect(() => {
    const delay = window.setTimeout(triggerBubble, 1200)
    return () => {
      window.clearTimeout(delay)
      if (bubbleTimer.current !== null) window.clearTimeout(bubbleTimer.current)
      if (pettingTimer.current !== null) window.clearTimeout(pettingTimer.current)
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    const clip: ClipName =
      pose === 'walking-in' || pose === 'walking-out'
        ? 'walk'
        : pose === 'jumping-in'
          ? 'jump'
          : pose === 'inside'
            ? reacting
              ? 'call'
              : 'sleep'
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
    <group
      ref={catRoot}
      position={DOORSTEP.toArray()}
      rotation={[0, SEAT_HEADING, 0]}
      onPointerOver={(event: ThreeEvent<PointerEvent>) => {
        event.stopPropagation()
        setHovered(true)
      }}
      onPointerOut={() => setHovered(false)}
      onClick={(event) => {
        event.stopPropagation()
        if (event.delta > 6) return
        setHeartBurst((current) => current + 1)
        setPetting(true)
        triggerBubble()
        if (pettingTimer.current !== null) window.clearTimeout(pettingTimer.current)
        pettingTimer.current = window.setTimeout(() => {
          pettingTimer.current = null
          setPetting(false)
        }, 850)
      }}
    >
      <group ref={modelRoot}>
        <primitive object={model} scale={modelFit.scale} position={[0, modelFit.footOffset, 0]} />
      </group>
      {heartBurst > 0 && (
        <group key={heartBurst}>
          {[0, 1, 2].map((index) => (
            <FloatingHeart key={index} index={index} />
          ))}
        </group>
      )}
      {showBubble && (
        <Html
          center
          position={[0, CAT_HEIGHT + 0.38, 0]}
          zIndexRange={[18, 0]}
          style={{ pointerEvents: 'none' }}
        >
          <div className={`cat-bubble${reducedMotion.current ? ' cat-bubble--static' : ''}`} role="status" aria-live="polite">
            Welcome ♡
          </div>
        </Html>
      )}
    </group>
  )
}
