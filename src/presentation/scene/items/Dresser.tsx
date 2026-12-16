import { useRef, useState, type ReactNode } from 'react'
import { useFrame } from '@react-three/fiber'
import { Archive } from '@phosphor-icons/react'
import { RoundedBox } from '@react-three/drei'
import { MathUtils, type Group } from 'three'
import { Gold, Pastel } from '../Pastel'
import { C } from '../palette'
import { Pressable } from '../Pressable'
import { Interactive } from '../Interactive'
import { RetroPhone } from './RetroPhone'
import { CozyDrawer, JewelleryDrawer, MemoryDrawer } from './DrawerContents'

const W = 1.5
const D = 0.55
const H = 0.96
const SLIDE = 0.4

/** One drawer: a panelled front with a bar pull, an open tray, and its own little scene inside. */
function Drawer({ y, height, open, onToggle, children }: { y: number; height: number; open: boolean; onToggle: () => void; children: ReactNode }) {
  const ref = useRef<Group>(null)
  useFrame((_, dt) => {
    const g = ref.current
    if (g) g.position.z = MathUtils.damp(g.position.z, open ? SLIDE : 0, 7, dt)
  })
  const tray = height - 0.05
  return (
    <Pressable action="drawer" icon={Archive} onActivate={onToggle} position={[0, y, 0]} tagOffset={[0, 0.0, D / 2 + 0.4]}>
      <group ref={ref}>
        {/* front: slab plus a slightly raised inner panel, like a shaker door */}
        <RoundedBox args={[W - 0.1, height, 0.034]} radius={0.01} position={[0, 0, D / 2 + 0.017]}>
          <meshPhysicalMaterial color={C.cream} roughness={0.5} clearcoat={0.25} clearcoatRoughness={0.5} />
        </RoundedBox>
        <RoundedBox args={[W - 0.24, height - 0.09, 0.012]} radius={0.006} position={[0, 0, D / 2 + 0.038]}>
          <meshPhysicalMaterial color="#f7ece2" roughness={0.55} clearcoat={0.2} />
        </RoundedBox>
        {/* bar pull on two posts */}
        <group position={[0, 0, D / 2 + 0.044]}>
          <mesh rotation={[0, 0, Math.PI / 2]} position={[0, 0, 0.028]}>
            <capsuleGeometry args={[0.009, 0.16, 6, 14]} />
            <Gold />
          </mesh>
          {[-0.08, 0.08].map((x) => (
            <mesh key={x} position={[x, 0, 0.014]} rotation={[Math.PI / 2, 0, 0]}>
              <cylinderGeometry args={[0.007, 0.007, 0.03, 10]} />
              <Gold />
            </mesh>
          ))}
        </group>
        {/* open tray behind the front */}
        <group position={[0, 0, D / 2 - 0.25]}>
          <mesh position={[0, -tray / 2 + 0.01, 0]}>
            <boxGeometry args={[W - 0.18, 0.02, 0.5]} />
            <Pastel color={C.oak} />
          </mesh>
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * (W / 2 - 0.095), 0, 0]}>
              <boxGeometry args={[0.02, tray, 0.5]} />
              <Pastel color={C.oak} />
            </mesh>
          ))}
          <mesh position={[0, 0, -0.25]}>
            <boxGeometry args={[W - 0.18, tray, 0.02]} />
            <Pastel color={C.oak} />
          </mesh>
          <group position={[0, -tray / 2 + 0.02, 0]}>{children}</group>
        </group>
      </group>
    </Pressable>
  )
}

/** A chest of drawers with three drawers that slide open. Local origin: floor, front facing +z. */
export function Dresser() {
  const [open, setOpen] = useState([false, false, false])
  const toggle = (i: number) => setOpen((o) => o.map((v, j) => (j === i ? !v : v)))
  return (
    <group>
      <RoundedBox args={[W, H - 0.1, D]} radius={0.02} position={[0, 0.1 + (H - 0.1) / 2, 0]}>
        <Pastel color={C.panel} roughness={0.8} />
      </RoundedBox>
      <RoundedBox args={[W + 0.06, 0.04, D + 0.05]} radius={0.015} position={[0, H + 0.02, 0]}>
        <meshStandardMaterial color={C.marble} roughness={0.25} />
      </RoundedBox>
      {[[-1, -1], [1, -1], [-1, 1], [1, 1]].map(([sx, sz], i) => (
        <mesh key={i} position={[(sx ?? 0) * (W / 2 - 0.07), 0.05, (sz ?? 0) * (D / 2 - 0.07)]}>
          <cylinderGeometry args={[0.032, 0.018, 0.1, 12]} />
          <Pastel color={C.oakDark} roughness={0.6} />
        </mesh>
      ))}
      {/* dark reveal behind the drawers so the gaps read as shadow lines */}
      <mesh position={[0, 0.1 + (H - 0.1) / 2, D / 2 + 0.001]}>
        <planeGeometry args={[W - 0.06, H - 0.12]} />
        <meshBasicMaterial color="#b98f8a" />
      </mesh>
      <Drawer y={0.805} height={0.25} open={open[2] ?? false} onToggle={() => toggle(2)}>
        <JewelleryDrawer />
      </Drawer>
      <Drawer y={0.53} height={0.25} open={open[1] ?? false} onToggle={() => toggle(1)}>
        <MemoryDrawer />
      </Drawer>
      <Drawer y={0.255} height={0.25} open={open[0] ?? false} onToggle={() => toggle(0)}>
        <CozyDrawer />
      </Drawer>

      <Interactive section="contact" position={[0, H + 0.04, 0]} tagOffset={[0, 0.42, 0.16]}>
        <RetroPhone scale={1.0} />
      </Interactive>
    </group>
  )
}
