import { useEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import * as THREE from 'three'
import { NAV_SECTION_IDS } from '@/domain'
import { useUiStore } from '../state/uiStore'
import {
  CAMERA_VIEWS,
  DOOR_ENTRY_SECONDS,
  DOOR_EXIT_SECONDS,
  ENTRY_HOP_SECONDS,
  DOORWAY_VIEW,
  HALLWAY_VIEW,
  type CameraView,
} from './cameraViews'
import { keepInside } from './walkArea'
import { dragState } from './dragState'

const EYE_MIN = 0.9
const EYE_MAX = 3.3
const WALK = 2.6
const RUN = 4.8

/** Where the camera should stand for a view, adjusted for the screen and the side panel. */
function fitToScreen(view: CameraView, isHome: boolean): CameraView {
  const narrow = window.innerWidth < 820
  const [tx, ty, tz] = view.target
  const [px, py, pz] = view.position
  const back = window.innerWidth / window.innerHeight < 1.2 && !isHome ? 1.25 : 1
  // slide sideways (to the visitor's right) so the thing they look at stays clear of the side panel
  const yaw = Math.atan2(-(tx - px), -(tz - pz))
  const side = isHome || narrow ? 0 : 0.55
  const dx = Math.cos(yaw) * side
  const dz = -Math.sin(yaw) * side
  const dy = isHome || !narrow ? 0 : -0.5 * back
  return {
    position: [tx + (px - tx) * back + dx, ty + (py - ty) * back + dy, tz + (pz - tz) * back + dz],
    target: [tx + dx, ty + dy, tz + dz],
  }
}

const lookAngles = (v: CameraView) => {
  const dx = v.target[0] - v.position[0]
  const dy = v.target[1] - v.position[1]
  const dz = v.target[2] - v.position[2]
  return { yaw: Math.atan2(-dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)) }
}

/** Shortest way round, so the camera never spins the long way to a view. */
const dampAngle = (a: number, b: number, rate: number, dt: number) => {
  const d = Math.atan2(Math.sin(b - a), Math.cos(b - a))
  return a + d * (1 - Math.exp(-rate * dt))
}

/** A walk along a smooth path (through the front door), with its own pace. */
interface Route {
  where: THREE.CatmullRomCurve3
  angles: THREE.CatmullRomCurve3
  /** seconds to wait first (the door needs a moment to open) */
  wait: number
  seconds: number
  t: number
  /** a walk through the front door (the store must be told when it ends) */
  door: boolean
}

const smootherstep = (x: number) => x * x * x * (x * (x * 6 - 15) + 10)

/** Builds a route through views, turning the short way round between each pair. */
function makeRoute(from: { pos: THREE.Vector3; yaw: number; pitch: number }, views: CameraView[], wait: number, seconds: number): Route {
  const pts = [from.pos.clone()]
  const angs = [new THREE.Vector3(from.yaw, from.pitch, 0)]
  let yaw = from.yaw
  for (const v of views) {
    const a = lookAngles(v)
    yaw += Math.atan2(Math.sin(a.yaw - yaw), Math.cos(a.yaw - yaw))
    pts.push(new THREE.Vector3(...v.position))
    angs.push(new THREE.Vector3(yaw, a.pitch, 0))
  }
  return { where: new THREE.CatmullRomCurve3(pts, false, 'centripetal'), angles: new THREE.CatmullRomCurve3(angs, false, 'centripetal'), wait, seconds, t: 0, door: false }
}

/** A gentle glide from where the camera is to a view. Longer trips and bigger turns take a little longer. */
function makeFlight(from: { pos: THREE.Vector3; yaw: number; pitch: number }, view: CameraView): Route | null {
  const to = new THREE.Vector3(...view.position)
  const dist = from.pos.distanceTo(to)
  const turn = Math.abs(Math.atan2(Math.sin(lookAngles(view).yaw - from.yaw), Math.cos(lookAngles(view).yaw - from.yaw)))
  if (dist < 0.03 && turn < 0.02) return null
  // snappy, not teleporty: shorter trips and turns than before, still eased both ends
  const seconds = THREE.MathUtils.clamp(0.85 + dist * 0.22 + turn * 0.3, 1.0, 2.1)
  return makeRoute(from, [view], 0, seconds)
}

const WHEEL_STEP = 70 // wheel distance that counts as one step
/** How long section browsing stays locked between steps. Short keeps browsing feeling quick. */
const STEP_LOCK_MS = 600

// Reused every frame instead of allocating a fresh Vector3 sixty times a second.
const wish = new THREE.Vector3()

/**
 * A first-person camera: you stand inside the room.
 *  - drag (mouse or finger) to look around, all the way round;
 *  - W A S D to walk (Shift to hurry, Q / E to go lower / higher);
 *  - Up / Down to browse sections; Left / Right to turn;
 *  - the mouse wheel steps through the sections, one by one, in order;
 *  - the section buttons glide the camera to a nice view; any movement of your own takes over again.
 * Everything is eased, so starting and stopping always feels soft.
 */
export function CameraRig() {
  const camera = useThree((s) => s.camera)
  const gl = useThree((s) => s.gl)
  const cameraSection = useUiStore((s) => s.cameraSection)
  const entered = useUiStore((s) => s.entered)

  const transit = useUiStore((s) => s.transit)
  const pos = useRef(new THREE.Vector3(...HALLWAY_VIEW.position))
  const tpos = useRef(new THREE.Vector3(...HALLWAY_VIEW.position))
  const look = useRef(lookAngles(HALLWAY_VIEW))
  const route = useRef<Route | null>(null)
  const tlook = useRef({ ...look.current })
  const vel = useRef(new THREE.Vector3())
  const keys = useRef(new Set<string>())
  const wheel = useRef({ sum: 0, last: 0, lockUntil: 0 })
  const skipFly = useRef(false)
  // the lens glides between the intro and the in-room width instead of popping
  const fovTarget = useRef<number | null>(null)
  // subtle mouse parallax: normalised -1..1 mouse position, damped
  const reducedMotion = useRef(false)
  const mouseNorm = useRef({ x: 0, y: 0 })
  const parallax = useRef({ x: 0, y: 0 })

  useEffect(() => {
    if (transit === 'skipping') {
      const view = fitToScreen(CAMERA_VIEWS.home, true)
      pos.current.set(...view.position)
      tpos.current.copy(pos.current)
      look.current = lookAngles(view)
      tlook.current = { ...look.current }
      route.current = null
      vel.current.set(0, 0, 0)
      camera.position.copy(pos.current)
      camera.rotation.set(look.current.pitch, look.current.yaw, 0, 'YXZ')
      useUiStore.getState().finishTransit()
      return
    }
    // Restored from persisted state: entered=true, transit=none — jump straight to home view.
    if (entered && transit === 'none' && pos.current.distanceTo(new THREE.Vector3(...HALLWAY_VIEW.position)) < 0.1) {
      const view = fitToScreen(CAMERA_VIEWS.home, true)
      pos.current.set(...view.position)
      tpos.current.copy(pos.current)
      look.current = lookAngles(view)
      tlook.current = { ...look.current }
      route.current = null
      vel.current.set(0, 0, 0)
      camera.position.copy(pos.current)
      camera.rotation.set(look.current.pitch, look.current.yaw, 0, 'YXZ')
      return
    }
    if (entered || transit !== 'none') return
    pos.current.set(...HALLWAY_VIEW.position)
    tpos.current.copy(pos.current)
    look.current = lookAngles(HALLWAY_VIEW)
    tlook.current = { ...look.current }
    vel.current.set(0, 0, 0)
    route.current = null
    camera.position.copy(pos.current)
    camera.rotation.set(look.current.pitch, look.current.yaw, 0, 'YXZ')
  }, [camera, entered, transit])

  // fly to a view whenever the section changes (or once the visitor enters)
  useEffect(() => {
    if (!entered || transit !== 'none') return
    if (skipFly.current) {
      skipFly.current = false
      return
    }
    const v = fitToScreen(CAMERA_VIEWS[cameraSection], cameraSection === 'home')
    route.current = makeFlight({ pos: pos.current.clone(), ...look.current }, v)
    vel.current.set(0, 0, 0)
  }, [cameraSection, entered, transit])

  // walking through the front door, in or out
  useEffect(() => {
    if (transit === 'none') return
    vel.current.set(0, 0, 0)
    const from = { pos: pos.current.clone(), ...look.current }
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let r: Route
    if (transit === 'entering' && reducedMotion) {
      const view = fitToScreen(CAMERA_VIEWS.home, true)
      pos.current.set(...view.position)
      tpos.current.copy(pos.current)
      look.current = lookAngles(view)
      tlook.current = { ...look.current }
      camera.position.copy(pos.current)
      camera.rotation.set(look.current.pitch, look.current.yaw, 0, 'YXZ')
      r = makeRoute({ pos: pos.current.clone(), ...look.current }, [view], 2.25, 0.05)
    } else {
      r = transit === 'entering'
        ? makeRoute(from, [DOORWAY_VIEW, fitToScreen(CAMERA_VIEWS.home, true)], 0.1, DOOR_ENTRY_SECONDS + ENTRY_HOP_SECONDS)
        : makeRoute(from, [DOORWAY_VIEW, HALLWAY_VIEW], 0.7, DOOR_EXIT_SECONDS)
    }
    r.door = true
    route.current = r
  }, [transit])
  // keyboard, mouse and touch
  useEffect(() => {
    const el = gl.domElement
    const takeOver = () => {
      const ui = useUiStore.getState()
      if (!ui.entered || ui.transit !== 'none') return false
      if (route.current) {
        // stop the glide where it is, so your own movement continues from here
        route.current = null
        tpos.current.copy(pos.current)
        tlook.current = { ...look.current }
      }
      if (ui.section !== 'home') {
        skipFly.current = ui.cameraSection !== 'home'
        ui.select('home')
      }
      return true
    }

    const onKeyDown = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement | null
      if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return
      if (e.ctrlKey || e.metaKey || e.altKey) return
      const k = e.key.toLowerCase()
      if (k === 'arrowdown' || k === 'arrowup') {
        const ui = useUiStore.getState()
        if (!ui.entered || ui.transit !== 'none') return
        e.preventDefault()
        const now = performance.now()
        if (now < wheel.current.lockUntil) return
        const current = ui.section
        const i = NAV_SECTION_IDS.indexOf(current as (typeof NAV_SECTION_IDS)[number])
        const next = NAV_SECTION_IDS[i + (k === 'arrowdown' ? 1 : -1)]
        if (!next) return
        wheel.current.lockUntil = now + STEP_LOCK_MS
        ui.select(next)
        return
      }
      if (k === 'pagedown' || k === 'pageup') {
        const ui = useUiStore.getState()
        if (!ui.entered || ui.transit !== 'none') return
        e.preventDefault()
        const current = ui.section
        const index = NAV_SECTION_IDS.indexOf(current as (typeof NAV_SECTION_IDS)[number])
        const next = NAV_SECTION_IDS[index + (k === 'pagedown' ? 1 : -1)]
        if (next) ui.select(next)
        return
      }
      if (['w', 'a', 's', 'd', 'q', 'e', 'arrowleft', 'arrowright', 'shift'].includes(k)) {
        if (k.startsWith('arrow')) e.preventDefault()
        if (k !== 'shift' && !takeOver()) return
        keys.current.add(k)
      }
    }
    const onKeyUp = (e: KeyboardEvent) => keys.current.delete(e.key.toLowerCase())
    const onBlur = () => keys.current.clear()

    let drag: { x: number; y: number } | null = null
    let moved = 0
    const onDown = (e: PointerEvent) => {
      drag = { x: e.clientX, y: e.clientY }
      moved = 0
      dragState.moved = 0
    }
    const onMove = (e: PointerEvent) => {
      if (!drag) return
      const dx = e.clientX - drag.x
      const dy = e.clientY - drag.y
      drag = { x: e.clientX, y: e.clientY }
      moved += Math.abs(dx) + Math.abs(dy)
      dragState.moved = moved
      if (moved < 5) return
      if (!takeOver()) return
      const k = 0.0042 * (camera instanceof THREE.PerspectiveCamera ? camera.fov / 58 : 1)
      tlook.current.yaw += dx * k
      tlook.current.pitch = THREE.MathUtils.clamp(tlook.current.pitch + dy * k, -1.2, 1.2)
    }
    const onUp = () => {
      drag = null
    }
    // the wheel browses the sections in order: down = next, up = previous
    const onWheel = (e: WheelEvent) => {
      // Trackpad pinch emits a wheel event with ctrlKey. Use it to zoom the 3D camera.
      if (e.ctrlKey || e.metaKey) {
        const ui = useUiStore.getState()
        if (!ui.entered || ui.transit !== 'none') return
        const target = e.target as HTMLElement | null
        if (target?.closest?.('.panel, .project-case-study')) return
        e.preventDefault()
        takeOver()
        if (camera instanceof THREE.PerspectiveCamera) {
          // the per-frame damp below eases the lens toward the new target
          fovTarget.current = THREE.MathUtils.clamp((fovTarget.current ?? camera.fov) + e.deltaY * 0.055, 38, 82)
        }
        return
      }
      const ui = useUiStore.getState()
      if (!ui.entered || ui.transit !== 'none') return
      // a long text inside the side panel keeps its own scrolling
      const body = (e.target as HTMLElement | null)?.closest?.('.panel__body') as HTMLElement | null
      if (body && body.scrollHeight > body.clientHeight + 2) {
        const atTop = body.scrollTop <= 0
        const atEnd = body.scrollTop + body.clientHeight >= body.scrollHeight - 2
        if ((e.deltaY < 0 && !atTop) || (e.deltaY > 0 && !atEnd)) return
      }
      e.preventDefault()
      const now = performance.now()
      if (now - wheel.current.last > 220) wheel.current.sum = 0
      wheel.current.last = now
      if (now < wheel.current.lockUntil || route.current) return
      wheel.current.sum += e.deltaMode === 1 ? e.deltaY * 33 : e.deltaY
      if (Math.abs(wheel.current.sum) < WHEEL_STEP) return
      const dir = wheel.current.sum > 0 ? 1 : -1
      wheel.current.sum = 0
      const current = ui.section
      const i = NAV_SECTION_IDS.indexOf(current as (typeof NAV_SECTION_IDS)[number])
      const next = NAV_SECTION_IDS[i + dir]
      if (!next) return
      wheel.current.lockUntil = now + STEP_LOCK_MS
      ui.select(next)
    }

    window.addEventListener('keydown', onKeyDown)
    window.addEventListener('keyup', onKeyUp)
    window.addEventListener('blur', onBlur)
    el.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove)
    window.addEventListener('pointerup', onUp)
    window.addEventListener('wheel', onWheel, { passive: false })
    return () => {
      window.removeEventListener('keydown', onKeyDown)
      window.removeEventListener('keyup', onKeyUp)
      window.removeEventListener('blur', onBlur)
      el.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onUp)
      window.removeEventListener('wheel', onWheel)
    }
  }, [gl, camera])

  // The door needs extra room in the intro; tall screens keep a wider lens afterward too.
  // Mouse parallax: track normalised mouse position, respect prefers-reduced-motion
  useEffect(() => {
    reducedMotion.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)')
    const onMqChange = (e: MediaQueryListEvent) => { reducedMotion.current = e.matches }
    mq.addEventListener('change', onMqChange)
    const onMouseMove = (e: MouseEvent) => {
      mouseNorm.current.x = (e.clientX / window.innerWidth) * 2 - 1
      mouseNorm.current.y = -((e.clientY / window.innerHeight) * 2 - 1)
    }
    window.addEventListener('mousemove', onMouseMove)
    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      mq.removeEventListener('change', onMqChange)
    }
  }, [])  // Only the target is set here; the frame loop eases the lens to it, so finishing the
  // entrance (or leaving the room) never snaps the zoom.
  useEffect(() => {
    const apply = (instant: boolean) => {
      const tall = window.innerWidth / window.innerHeight < 1.2
      const intro = !entered || transit === 'entering'
      fovTarget.current = tall ? (intro ? 84 : 78) : (intro ? 70 : 58)
      if (instant && camera instanceof THREE.PerspectiveCamera) {
        camera.fov = fovTarget.current
        camera.updateProjectionMatrix()
      }
    }
    apply(fovTarget.current === null)
    const onResize = () => apply(false)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [camera, entered, transit])

  useFrame((_, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    if (fovTarget.current !== null && camera instanceof THREE.PerspectiveCamera) {
      const next = THREE.MathUtils.damp(camera.fov, fovTarget.current, 6, dt)
      if (Math.abs(next - camera.fov) > 1e-3) {
        camera.fov = next
        camera.updateProjectionMatrix()
      }
    }
    const K = keys.current
    const p = pos.current
    const L = look.current
    const T = tlook.current

    // a walk through the door takes over everything until it is finished
    const r = route.current
    if (r) {
      if (r.wait > 0) r.wait -= dt
      else r.t += dt / r.seconds
      const u = smootherstep(Math.min(Math.max(r.t, 0), 1))
      r.where.getPoint(u, p)
      const a = r.angles.getPoint(u)
      L.yaw = a.x
      L.pitch = a.y
      if (r.t >= 1) {
        route.current = null
        T.yaw = L.yaw
        T.pitch = L.pitch
        tpos.current.copy(p)
        if (r.door) useUiStore.getState().finishTransit()
      }
      camera.position.copy(p)
      camera.rotation.set(L.pitch, L.yaw, 0, 'YXZ')
      return
    }

    if (!entered) {
      camera.position.copy(p)
      camera.rotation.set(L.pitch, L.yaw, 0, 'YXZ')
      return
    }

    // turning with the arrow keys
    const turn = (K.has('arrowleft') ? 1 : 0) - (K.has('arrowright') ? 1 : 0)
    if (turn) T.yaw += turn * 1.7 * dt

    // walking: keys give a wish, the wish eases into a speed
    const fwd = (K.has('w') ? 1 : 0) - (K.has('s') ? 1 : 0)
    const side = (K.has('d') ? 1 : 0) - (K.has('a') ? 1 : 0)
    const up = (K.has('e') ? 1 : 0) - (K.has('q') ? 1 : 0)
    const speed = K.has('shift') ? RUN : WALK
    const sy = Math.sin(L.yaw)
    const cy = Math.cos(L.yaw)
    // forward on the floor plane (ignores where you look up or down)
    wish.set(-sy * fwd + cy * side, up * 0.9, -cy * fwd - sy * side)
    if (wish.lengthSq() > 1) wish.normalize()
    wish.multiplyScalar(speed)
    wish.x = THREE.MathUtils.clamp(wish.x, -RUN * 1.5, RUN * 1.5)
    wish.z = THREE.MathUtils.clamp(wish.z, -RUN * 1.5, RUN * 1.5)
    const ease = 1 - Math.exp(-8 * dt)
    vel.current.lerp(wish, ease)

    if (vel.current.lengthSq() > 1e-5) p.addScaledVector(vel.current, dt)
    p.y = THREE.MathUtils.clamp(p.y, EYE_MIN, EYE_MAX)
    keepInside(p)
    tpos.current.copy(p)
    // a touch quicker to follow the mouse and the turn keys, so roaming feels responsive
    L.yaw = dampAngle(L.yaw, T.yaw, 12, dt)
    L.pitch = THREE.MathUtils.damp(L.pitch, T.pitch, 12, dt)

    camera.position.copy(p)
    camera.rotation.set(L.pitch, L.yaw, 0, 'YXZ')

    // subtle mouse parallax — only when resting on a section view, not while walking/dragging
    const MAX_PAR = THREE.MathUtils.degToRad(2)
    if (!reducedMotion.current && entered && !route.current) {
      const par = parallax.current
      par.x = THREE.MathUtils.damp(par.x, mouseNorm.current.x * MAX_PAR, 3.5, dt)
      par.y = THREE.MathUtils.damp(par.y, mouseNorm.current.y * MAX_PAR * 0.6, 3.5, dt)
      camera.rotation.y += par.x
      camera.rotation.x += par.y
    } else {
      parallax.current.x = THREE.MathUtils.damp(parallax.current.x, 0, 6, dt)
      parallax.current.y = THREE.MathUtils.damp(parallax.current.y, 0, 6, dt)
    }
  })

  return null
}
