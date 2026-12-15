import { useEffect, useRef, useState, type RefObject } from 'react'
import { useFrame } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import { Cat as CatIcon, Heart } from '@phosphor-icons/react'
import { MathUtils, Vector3, type Group, type Mesh } from 'three'
import { Fuzzy } from '../Pastel'
import { useCatEyeTexture, useShellAlpha } from '../fiberTexture'
import { C } from '../palette'
import { Pressable } from '../Pressable'

/** Where the cat sleeps: on the window seat, looking into the room. */
export const SEAT = new Vector3(-3.62, 0.625, 0.6)
const SEAT_HEADING = Math.PI / 2
const SEAT_FLOOR = new Vector3(-3.15, 0, 0.6)

const BOUNDS = { x0: -3.25, x1: 3.2, z0: -0.9, z1: 3.4 }
/** Round furniture the cat and the ball should not go through. */
const OBSTACLES = [
  { x: -2.35, z: 1.75, r: 0.62 }, // armchair
  { x: -1.2, z: 2.65, r: 0.32 }, // side table
]

const FUR = '#e9a868'
const FUR_DARK = '#c9783f'
const FUR_LIGHT = '#fbe6cc'
const R = 0.07 // yarn ball radius
const SIT_TILT = 1.15

type Mode = 'seat' | 'down' | 'chase' | 'return' | 'up'

interface Game {
  mode: Mode
  pos: Vector3
  heading: number
  sit: number
  phase: number
  jump: { from: Vector3; to: Vector3; t: number; dur: number } | null
  batT: number
  cooldown: number
  batsLeft: number
  idleT: number
  happyT: number
  ball: Vector3
  vel: Vector3
}

const clampBounds = (v: Vector3, pad = 0) => {
  v.x = MathUtils.clamp(v.x, BOUNDS.x0 + pad, BOUNDS.x1 - pad)
  v.z = MathUtils.clamp(v.z, BOUNDS.z0 + pad, BOUNDS.z1 - pad)
}

/** Push a point out of the round obstacles. Returns true if it was pushed. */
function pushOut(v: Vector3, pad: number): boolean {
  let hit = false
  for (const o of OBSTACLES) {
    const dx = v.x - o.x
    const dz = v.z - o.z
    const d = Math.hypot(dx, dz)
    const min = o.r + pad
    if (d < min) {
      const k = d < 1e-4 ? 1 : min / d
      v.x = o.x + (d < 1e-4 ? min : dx * k)
      v.z = o.z + dz * k
      hit = true
    }
  }
  return hit
}

/**
 * A furry blob: the solid body, with two thin outer shells that are mostly see-through,
 * so the outline looks soft and hairy rather than like a smooth ball.
 */
function FurBlob({ position, scale, color, shell = color, segments = [24, 20] }: { position: [number, number, number]; scale: [number, number, number]; color: string; shell?: string; segments?: [number, number] }) {
  const alpha = useShellAlpha()
  return (
    <group position={position}>
      <mesh scale={scale}>
        <sphereGeometry args={[1, ...segments]} />
        <Fuzzy color={color} sheenColor={FUR_LIGHT} hair />
      </mesh>
      {[1.04, 1.085].map((k, i) => (
        <mesh key={k} scale={[scale[0] * k, scale[1] * k, scale[2] * k]} userData={{ noCast: true }}>
          <sphereGeometry args={[1, ...segments]} />
          <meshStandardMaterial color={shell} alphaMap={alpha} alphaTest={0.55 + i * 0.12} roughness={1} />
        </mesh>
      ))}
    </group>
  )
}

const angleDiff = (a: number, b: number) => Math.atan2(Math.sin(b - a), Math.cos(b - a))

/**
 * A ginger cat that lives on the window seat and a ball of yarn on the floor.
 * Press the yarn: it rolls, the cat jumps down, chases it and bats it around, then goes back to its seat.
 * Press the cat: it is petted (purrs, happy eyes, hearts). Its head always follows your pointer.
 */
export function CatCorner() {
  const eyeTex = useCatEyeTexture()
  const root = useRef<Group>(null)
  const squish = useRef<Group>(null)
  const bodyRot = useRef<Group>(null)
  const head = useRef<Group>(null)
  const ballRef = useRef<Group>(null)
  const ballMesh = useRef<Mesh>(null)
  const eyes = useRef<(Mesh | null)[]>([])
  const ears = useRef<(Group | null)[]>([])
  const front = useRef<(Group | null)[]>([])
  const frontLeg = useRef<(Mesh | null)[]>([])
  const frontPaw = useRef<(Mesh | null)[]>([])
  const hind = useRef<(Group | null)[]>([])
  const tailBase = useRef<Group>(null)
  const tail = useRef<Group[]>([])
  const squishK = useRef(0)
  const [hearts, setHearts] = useState<number[]>([])
  const nextHeart = useRef(0)
  const tmp = useRef({ a: new Vector3(), b: new Vector3() })

  const g = useRef<Game>({
    mode: 'seat',
    pos: SEAT.clone(),
    heading: SEAT_HEADING,
    sit: 1,
    phase: 0,
    jump: null,
    batT: 0,
    cooldown: 0,
    batsLeft: 0,
    idleT: 0,
    happyT: 0,
    ball: new Vector3(1.3, R, -0.7),
    vel: new Vector3(),
  })

  useEffect(() => {
    if (hearts.length === 0) return
    const id = window.setTimeout(() => setHearts((h) => h.slice(1)), 1100)
    return () => window.clearTimeout(id)
  }, [hearts])

  const startJump = (to: Vector3, dur: number) => {
    const s = g.current
    s.jump = { from: s.pos.clone(), to: to.clone(), t: 0, dur }
  }

  const kick = (fromCamera: Vector3) => {
    const s = g.current
    const away = Math.atan2(s.ball.x - fromCamera.x, s.ball.z - fromCamera.z) + (Math.random() - 0.5) * 1.2
    const speed = 2.8 + Math.random() * 1.2
    s.vel.set(Math.sin(away) * speed, 0, Math.cos(away) * speed)
    s.batsLeft = 6
    s.idleT = 0
    if (s.mode === 'seat') {
      s.mode = 'down'
      const land = tmp.current.a.set(s.ball.x - Math.sin(away) * 0.1, 0, s.ball.z)
      land.lerp(SEAT_FLOOR, 0.45)
      clampBounds(land, 0.1)
      pushOut(land, 0.15)
      startJump(land, 0.8)
    } else if (s.mode === 'return' || s.mode === 'up') {
      if (s.mode === 'return') s.mode = 'chase'
    }
  }

  const pet = () => {
    const s = g.current
    squishK.current = 1
    s.happyT = 1.6
    s.cooldown = Math.max(s.cooldown, 1.2)
    setHearts((h) => [...h, nextHeart.current++])
  }

  useFrame((state, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const t = state.clock.elapsedTime
    const s = g.current
    const { a, b } = tmp.current

    // ---------- the yarn ball ----------
    s.ball.addScaledVector(s.vel, dt)
    const speedNow = s.vel.length()
    if (speedNow > 0) {
      const f = Math.max(0, 1 - 1.5 * dt)
      s.vel.multiplyScalar(f)
      if (speedNow < 0.06) s.vel.set(0, 0, 0)
    }
    if (s.ball.x < BOUNDS.x0 + R || s.ball.x > BOUNDS.x1 - R) {
      s.vel.x *= -0.7
      s.ball.x = MathUtils.clamp(s.ball.x, BOUNDS.x0 + R, BOUNDS.x1 - R)
    }
    if (s.ball.z < BOUNDS.z0 + R || s.ball.z > BOUNDS.z1 - R) {
      s.vel.z *= -0.7
      s.ball.z = MathUtils.clamp(s.ball.z, BOUNDS.z0 + R, BOUNDS.z1 - R)
    }
    for (const o of OBSTACLES) {
      const dx = s.ball.x - o.x
      const dz = s.ball.z - o.z
      const d = Math.hypot(dx, dz)
      if (d < o.r + R) {
        const nx = dx / d
        const nz = dz / d
        const dot = s.vel.x * nx + s.vel.z * nz
        if (dot < 0) {
          s.vel.x -= 1.7 * dot * nx
          s.vel.z -= 1.7 * dot * nz
        }
        s.ball.x = o.x + nx * (o.r + R)
        s.ball.z = o.z + nz * (o.r + R)
      }
    }
    if (ballRef.current) {
      ballRef.current.position.set(s.ball.x, R, s.ball.z)
      if (ballMesh.current) {
        ballMesh.current.rotation.x += s.vel.z * dt / R
        ballMesh.current.rotation.z -= s.vel.x * dt / R
      }
    }

    // ---------- what the cat wants ----------
    s.cooldown -= dt
    s.batT = Math.max(0, s.batT - dt)
    s.happyT = Math.max(0, s.happyT - dt)
    let walking = false
    let lookAt: Vector3 | null = null

    if (s.jump) {
      s.jump.t += dt
      const u = Math.min(1, s.jump.t / s.jump.dur)
      const e = u * u * (3 - 2 * u)
      s.pos.lerpVectors(s.jump.from, s.jump.to, e)
      s.pos.y += Math.sin(u * Math.PI) * 0.42
      const dir = Math.atan2(s.jump.to.x - s.jump.from.x, s.jump.to.z - s.jump.from.z)
      if (s.jump.to.distanceToSquared(s.jump.from) > 0.01 && s.mode === 'down') s.heading = dir
      if (u >= 1) {
        s.jump = null
        if (s.mode === 'down') s.mode = 'chase'
        if (s.mode === 'up') {
          s.mode = 'seat'
          s.heading = SEAT_HEADING
        }
      }
    } else if (s.mode === 'chase') {
      b.set(s.ball.x - s.pos.x, 0, s.ball.z - s.pos.z)
      const d = b.length()
      lookAt = a.set(s.ball.x, 0.1, s.ball.z)
      const want = Math.atan2(b.x, b.z)
      s.heading += angleDiff(s.heading, want) * Math.min(1, 8 * dt)
      if (d > 0.36 && s.cooldown <= 0) {
        const sp = Math.min(2.3, 0.9 + d)
        s.pos.x += (b.x / d) * sp * dt
        s.pos.z += (b.z / d) * sp * dt
        walking = true
        s.phase += dt * (6 + sp * 3)
      } else if (d <= 0.45 && s.cooldown <= 0) {
        if (s.batsLeft > 0) {
          s.batsLeft -= 1
          s.batT = 0.35
          s.cooldown = 0.75
          const ang = s.heading + (Math.random() - 0.5) * 0.9
          const sp = 1.9 + Math.random() * 1.3
          s.vel.set(Math.sin(ang) * sp, 0, Math.cos(ang) * sp)
        } else {
          s.idleT += dt
          if (s.idleT > 1.2) s.mode = 'return'
        }
      }
      clampBounds(s.pos, 0.05)
      pushOut(s.pos, 0.18)
    } else if (s.mode === 'return') {
      b.set(SEAT_FLOOR.x - s.pos.x, 0, SEAT_FLOOR.z - s.pos.z)
      const d = b.length()
      const want = Math.atan2(b.x, b.z)
      s.heading += angleDiff(s.heading, want) * Math.min(1, 8 * dt)
      if (d > 0.1) {
        const sp = 1.6
        s.pos.x += (b.x / d) * sp * dt
        s.pos.z += (b.z / d) * sp * dt
        walking = true
        s.phase += dt * 11
        pushOut(s.pos, 0.18)
      } else {
        s.mode = 'up'
        startJump(SEAT, 0.8)
      }
    }

    // sit when resting, stand when moving
    const wantSit = s.mode === 'seat' ? 1 : s.mode === 'up' ? 0.4 : 0
    s.sit = MathUtils.damp(s.sit, wantSit, 6, dt)

    // ---------- body ----------
    const r = root.current
    if (r) {
      r.position.set(s.pos.x, s.pos.y, s.pos.z)
      r.position.y += walking ? Math.abs(Math.sin(s.phase)) * 0.012 : 0
      r.rotation.y = s.heading
    }
    if (squish.current) {
      squishK.current = MathUtils.damp(squishK.current, 0, 5, dt)
      const breathe = Math.sin(t * 1.8) * 0.012
      squish.current.scale.set(1 + squishK.current * 0.1, 1 - squishK.current * 0.12 + breathe, 1 + squishK.current * 0.1)
    }
    if (bodyRot.current) bodyRot.current.rotation.x = -SIT_TILT * s.sit
    // legs
    const swing = walking ? 0.7 : 0
    front.current.forEach((fg, i) => {
      if (!fg) return
      const bat = i === 0 && s.batT > 0 ? -Math.sin((1 - s.batT / 0.35) * Math.PI) * 1.1 : 0
      fg.rotation.x = SIT_TILT * s.sit + Math.sin(s.phase + i * Math.PI) * swing * (1 - s.sit) + bat
      const L = MathUtils.lerp(0.15, 0.45, s.sit)
      const leg = frontLeg.current[i]
      const paw = frontPaw.current[i]
      if (leg) {
        leg.scale.y = L
        leg.position.y = -L / 2
      }
      if (paw) paw.position.y = -L
    })
    hind.current.forEach((hg, i) => {
      if (hg) hg.rotation.x = MathUtils.lerp(Math.sin(s.phase + (i ? 0 : Math.PI)) * swing, -1.5, s.sit)
    })
    // tail
    if (tailBase.current) tailBase.current.rotation.x = MathUtils.lerp(-1.0, 2.7, s.sit)
    tail.current.forEach((p, i) => {
      p.rotation.z = Math.sin(t * (walking ? 3 : 1.6) - i * 0.55) * (walking ? 0.12 : 0.22) + 0.1
    })

    // ---------- head: follows the ball while playing, the pointer otherwise ----------
    if (head.current && r) {
      if (!lookAt) state.raycaster.setFromCamera(state.pointer, state.camera)
      const p = lookAt ? lookAt.clone() : state.raycaster.ray.at(2.6, new Vector3())
      r.updateWorldMatrix(true, false)
      const local = r.worldToLocal(p)
      const yaw = MathUtils.clamp(Math.atan2(local.x, local.z), -1.0, 1.0)
      const pitch = MathUtils.clamp(-Math.atan2(local.y - (0.15 + 0.4 * s.sit), Math.hypot(local.x, local.z)), -0.5, 0.45)
      head.current.rotation.y = MathUtils.damp(head.current.rotation.y, yaw, 6, dt)
      head.current.rotation.x = MathUtils.damp(head.current.rotation.x, pitch + SIT_TILT * s.sit * 0.9, 6, dt)
    }
    // blink, happy eyes
    const blinking = t % 4.2 < 0.14
    const eyeH = s.happyT > 0 ? 0.28 : blinking ? 0.1 : 1
    for (const e of eyes.current) if (e) e.scale.y = MathUtils.damp(e.scale.y, eyeH * 0.026, 30, dt)
    // ear twitch
    ears.current.forEach((e, i) => {
      if (e) e.rotation.z = (i ? -0.28 : 0.28) + (Math.sin(t * 17 + i * 3) > 0.985 ? 0.35 : 0) * (i ? -1 : 1)
    })
  })

  return (
    <>
      {/* ---------- the cat ---------- */}
      <group ref={root} position={SEAT.toArray()} rotation={[0, SEAT_HEADING, 0]}>
        <Pressable action="cat" icon={CatIcon} onActivate={pet} tagOffset={[0, 0.85, 0]}>
          <group ref={squish}>
            {/* hind legs (they do not tilt with the torso) */}
            {[-1, 1].map((sx, i) => (
              <group key={sx} ref={(el) => { hind.current[i] = el }} position={[sx * 0.075, 0.17, -0.12]}>
                <FurBlob position={[0, -0.02, 0]} scale={[0.065, 0.11, 0.1]} color={FUR_DARK} segments={[16, 14]} />
                <mesh position={[0, -0.09, 0]}>
                  <cylinderGeometry args={[0.024, 0.02, 0.15, 8]} />
                  <Fuzzy color={FUR} sheenColor={FUR_LIGHT} />
                </mesh>
                <mesh position={[0, -0.17, 0.02]} scale={[0.032, 0.022, 0.05]}>
                  <sphereGeometry args={[1, 10, 10]} />
                  <Fuzzy color={FUR_LIGHT} sheenColor={FUR_LIGHT} />
                </mesh>
              </group>
            ))}

            {/* torso: pivots about the hips, so the cat can stand or sit up */}
            <group ref={bodyRot} position={[0, 0.17, -0.12]}>
              <FurBlob position={[0, 0, 0.16]} scale={[0.1, 0.1, 0.25]} color={FUR} segments={[32, 24]} />
              {/* tabby stripes */}
              {[0.05, 0.14, 0.23].map((z) => (
                <mesh key={z} position={[0, 0.085, z]} scale={[0.07, 0.014, 0.018]}>
                  <sphereGeometry args={[1, 10, 8]} />
                  <Fuzzy color={FUR_DARK} sheenColor={FUR_LIGHT} />
                </mesh>
              ))}
              <FurBlob position={[0, -0.02, 0.3]} scale={[0.075, 0.1, 0.1]} color={FUR_LIGHT} segments={[20, 16]} />
              {[-1, 1].map((sx, i) => (
                <group key={sx} ref={(el) => { front.current[i] = el }} position={[sx * 0.06, -0.03, 0.32]}>
                  <mesh ref={(m) => { frontLeg.current[i] = m }}>
                    <cylinderGeometry args={[0.024, 0.02, 1, 8]} />
                    <Fuzzy color={FUR} sheenColor={FUR_LIGHT} />
                  </mesh>
                  <mesh ref={(m) => { frontPaw.current[i] = m }} scale={[0.032, 0.024, 0.045]}>
                    <sphereGeometry args={[1, 10, 10]} />
                    <Fuzzy color={FUR_LIGHT} sheenColor={FUR_LIGHT} />
                  </mesh>
                </group>
              ))}

              {/* head */}
              <group ref={head} position={[0, 0.08, 0.43]}>
                <FurBlob position={[0, 0, 0]} scale={[0.105, 0.09, 0.09]} color={FUR} segments={[28, 22]} />
                {[-1, 1].map((sx, i) => (
                  <group key={sx} ref={(el) => { ears.current[i] = el }} position={[sx * 0.065, 0.075, -0.01]} rotation={[0, 0, -sx * 0.28]}>
                    <mesh>
                      <coneGeometry args={[0.04, 0.075, 4]} />
                      <Fuzzy color={FUR} sheenColor={FUR_LIGHT} />
                    </mesh>
                    <mesh position={[0, -0.004, 0.015]} scale={[0.6, 0.6, 0.5]}>
                      <coneGeometry args={[0.04, 0.075, 4]} />
                      <Fuzzy color="#f4b9b5" />
                    </mesh>
                  </group>
                ))}
                {[-0.022, 0, 0.022].map((x) => (
                  <mesh key={x} position={[x, 0.07, 0.055]} rotation={[0.9, 0, 0]} scale={[0.006, 0.022, 0.004]}>
                    <sphereGeometry args={[1, 8, 8]} />
                    <Fuzzy color={FUR_DARK} />
                  </mesh>
                ))}
                <mesh position={[0, -0.03, 0.065]} scale={[0.05, 0.036, 0.036]}>
                  <sphereGeometry args={[1, 16, 16]} />
                  <Fuzzy color={FUR_LIGHT} sheenColor={FUR_LIGHT} />
                </mesh>
                <mesh position={[0, -0.012, 0.098]} scale={[0.012, 0.008, 0.008]}>
                  <sphereGeometry args={[1, 10, 10]} />
                  <meshStandardMaterial color="#e58f9a" roughness={0.4} />
                </mesh>
                {[-1, 1].map((sx, i) => (
                  <group key={sx}>
                    <mesh ref={(m) => { eyes.current[i] = m }} position={[sx * 0.04, 0.018, 0.071]} scale={[0.021, 0.026, 0.015]}>
                      <sphereGeometry args={[1, 24, 24]} />
                      <meshPhysicalMaterial map={eyeTex} roughness={0.1} clearcoat={1} clearcoatRoughness={0.05} />
                    </mesh>
                    {[0.01, -0.006].map((y) => (
                      <mesh key={y} position={[sx * 0.075, -0.027 + y, 0.075]} rotation={[0, 0, sx * (Math.PI / 2 + y * 6)]}>
                        <cylinderGeometry args={[0.001, 0.001, 0.06, 4]} />
                        <meshBasicMaterial color="#fff6ee" />
                      </mesh>
                    ))}
                  </group>
                ))}
              </group>
            </group>

            {/* tail */}
            <group ref={tailBase} position={[0, 0.17, -0.2]}>
              <TailChain parts={tail} index={0} />
            </group>

            {hearts.map((id) => (
              <Html key={id} center position={[(id % 3) * 0.07 - 0.07, 0.8, 0]} zIndexRange={[30, 0]} style={{ pointerEvents: 'none' }}>
                <div className="float-heart">
                  <Heart size={22} weight="fill" aria-hidden />
                </div>
              </Html>
            ))}
          </group>
        </Pressable>
      </group>

      {/* ---------- the ball of yarn ---------- */}
      <group ref={ballRef} position={[g.current.ball.x, R, g.current.ball.z]}>
        <Pressable action="toy" icon={CatIcon} onActivate={() => kick(state_camera.current)} tagOffset={[0, 0.3, 0]}>
          <mesh ref={ballMesh}>
            <sphereGeometry args={[R, 24, 24]} />
            <Fuzzy color={C.rose} bump={1.2} />
            {[0, 1, 2].map((i) => (
              <mesh key={i} rotation={[i * 1.05, i * 0.7, i * 0.4]} scale={1.01}>
                <torusGeometry args={[R, 0.006, 6, 28]} />
                <Fuzzy color={C.roseDeep} bump={1.2} />
              </mesh>
            ))}
          </mesh>
          <mesh position={[0.09, -0.06, 0.05]} rotation={[0, 0.6, Math.PI / 2]}>
            <cylinderGeometry args={[0.004, 0.004, 0.1, 5]} />
            <Fuzzy color={C.roseDeep} bump={1.2} />
          </mesh>
        </Pressable>
      </group>
      <CameraSpy store={state_camera} />
    </>
  )
}

const state_camera: { current: Vector3 } = { current: new Vector3(0, 2, 3) }

/** Remembers where the camera is, so a kick can push the ball away from the viewer. */
function CameraSpy({ store }: { store: { current: Vector3 } }) {
  useFrame((s) => {
    store.current.copy(s.camera.position)
  })
  return null
}

/** Nested segments: rotating a parent bends everything after it. */
function TailChain({ parts, index }: { parts: RefObject<Group[]>; index: number }) {
  if (index >= 7) return null
  return (
    <group ref={(el) => { if (el && parts.current) parts.current[index] = el }} position={[0, index === 0 ? 0 : 0.05, 0]}>
      <mesh position={[0, 0.028, 0]} scale={[0.024 - index * 0.0013, 0.042, 0.024 - index * 0.0013]}>
        <sphereGeometry args={[1, 12, 12]} />
        <Fuzzy color={index > 4 ? FUR_DARK : FUR} sheenColor={FUR_LIGHT} />
      </mesh>
      <TailChain parts={parts} index={index + 1} />
    </group>
  )
}
