import { useLayoutEffect, useMemo, useRef } from 'react'
import { RoundedBox, Sparkles } from '@react-three/drei'
import * as THREE from 'three'
import type { AgendaItem, SkillGroup } from '@/domain'
import { Pastel } from './Pastel'
import { C } from './palette'
import { Interactive } from './Interactive'
import { makeFloorTexture } from './textures'
import { DOOR_Z, ROOM } from './layout'
import { Fuzzy } from './Pastel'
import { SunPatch } from './items/SunPatch'
import { Desk } from './items/Desk'
import { Laptop } from './items/Laptop'
import { Notebook } from './items/Notebook'
import { Magazines } from './items/Magazines'
import { Phone } from './items/Phone'
import { BookShelf } from './items/BookShelf'
import { Mug } from './items/Mug'
import { Candle } from './items/Candle'
import { Plant } from './items/Plant'
import { PencilHolder } from './items/PencilHolder'
import { SideTable } from './items/SideTable'
import { ArchMirror } from './items/ArchMirror'
import { FloorLamp } from './items/FloorLamp'
import { NeonHeart } from './items/NeonHeart'
import { Pampas } from './items/Pampas'
import { Rug } from './items/Rug'
import { Window } from './items/Window'
import { AccentChair, LeafyPlant, VelvetSofa } from './items/Models'
import { Dresser } from './items/Dresser'
import { RoundMirror } from './items/RoundMirror'
import { CatCorner } from './items/Cat'
import { CeilingLight } from './items/CeilingLight'
import { Door, DOOR, doorwayPoints } from './items/Door'
import { Outlet, WallSwitch } from './items/WallSwitch'
import { StringLights } from './items/StringLights'
import { NotesWall } from './items/NotesWall'
import { WallCalendar } from './items/WallCalendar'
import { ArtPrint } from './items/ArtPrint'
import { DeskExtras } from './items/DeskExtras'
import { DeskLamp } from './items/DeskLamp'
import { DigitalClock } from './items/DigitalClock'
import { CoatHooks } from './items/CoatHooks'
import { WallHanging } from './items/WallHanging'
import { BotanicalFrame } from './items/BotanicalFrame'
import { FloatingShelf } from './items/FloatingShelf'
import { Pressable } from './Pressable'
import { useUiStore } from '../state/uiStore'
import { Sun } from '@phosphor-icons/react'

/** Thin vertical wooden slats, drawn as one instanced mesh. */
function Slats({ count, spacing, height, position, rotation }: { count: number; spacing: number; height: number; position: [number, number, number]; rotation?: [number, number, number] }) {
  const ref = useRef<THREE.InstancedMesh>(null)
  useLayoutEffect(() => {
    const mesh = ref.current
    if (!mesh) return
    const m = new THREE.Matrix4()
    for (let i = 0; i < count; i++) {
      m.setPosition((i - (count - 1) / 2) * spacing, 0, 0)
      mesh.setMatrixAt(i, m)
    }
    mesh.instanceMatrix.needsUpdate = true
  }, [count, spacing])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, count]} position={position} rotation={rotation}>
      <boxGeometry args={[spacing * 0.62, height, 0.03]} />
      <meshStandardMaterial color={C.panel} roughness={0.9} />
    </instancedMesh>
  )
}

/** Right wall with an arched hole where the front door sits. Local +z of the group points into the room. */
function RightWall() {
  const geo = useMemo(() => {
    const a = ROOM.z0 - 0.2 - DOOR_Z
    const b = ROOM.z1 + 0.2 - DOOR_Z
    const shape = new THREE.Shape([new THREE.Vector2(a, -0.3), new THREE.Vector2(b, -0.3), new THREE.Vector2(b, ROOM.height + 0.2), new THREE.Vector2(a, ROOM.height + 0.2)])
    shape.holes.push(new THREE.Path(doorwayPoints()))
    return new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: false })
  }, [])
  return (
    <mesh geometry={geo} position={[0, 0, -0.22]} userData={{ noCast: true }}>
      <meshStandardMaterial color={C.wall} roughness={1} />
    </mesh>
  )
}

/** Everything that makes it a closed room: walls, ceiling, floor, mouldings, sockets. */
function Shell() {
  const wood = useMemo(() => makeFloorTexture([4, 3]), [])
  const width = ROOM.x1 - ROOM.x0
  const depth = ROOM.z1 - ROOM.z0
  const cz = (ROOM.z0 + ROOM.z1) / 2
  const H = ROOM.height
  const doorA = DOOR_Z - DOOR.width / 2 - 0.1
  const doorB = DOOR_Z + DOOR.width / 2 + 0.1
  const sideSlats = (a: number, b: number) => ({ count: Math.floor((b - a) / 0.12), z: (a + b) / 2, len: Math.floor((b - a) / 0.12) * 0.12 })
  const rightA = sideSlats(ROOM.z0, doorA)
  const rightB = sideSlats(doorB, ROOM.z1)
  const noCast = { noCast: true }
  return (
    <group>
      {/* floor */}
      <mesh position={[0, 0.001, cz]} rotation={[-Math.PI / 2, 0, 0]} userData={noCast}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial map={wood} roughness={0.8} />
      </mesh>
      {/* ceiling and the wall behind the viewer, so the room is really closed */}
      <mesh position={[0, H, cz]} rotation={[Math.PI / 2, 0, 0]} userData={{ keepShadows: true }}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#fbf0ea" roughness={1} emissive="#fbf0ea" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, H / 2, ROOM.z1]} rotation={[0, Math.PI, 0]} userData={{ keepShadows: true }}>
        <planeGeometry args={[width, H]} />
        <meshStandardMaterial color={C.wall} roughness={1} emissive={C.wall} emissiveIntensity={0.12} />
      </mesh>

      {/* back wall */}
      <mesh position={[0, H / 2, ROOM.z0 - 0.1]} userData={noCast}>
        <boxGeometry args={[width + 0.4, H, 0.2]} />
        <Pastel color={C.wall} roughness={1} />
      </mesh>
      {/* left wall */}
      <mesh position={[ROOM.x0 - 0.1, H / 2, cz]} userData={noCast}>
        <boxGeometry args={[0.2, H, depth + 0.4]} />
        <Pastel color={C.wall} roughness={1} />
      </mesh>
      <mesh position={[ROOM.x0 + 0.001, H / 2, cz]} rotation={[0, Math.PI / 2, 0]} userData={noCast}>
        <planeGeometry args={[depth, H]} />
        <meshStandardMaterial color={C.wall} emissive={C.wall} emissiveIntensity={0.1} roughness={1} />
      </mesh>
      {/* right wall (with the door opening) */}
      <group position={[ROOM.x1, 0, DOOR_Z]} rotation={[0, -Math.PI / 2, 0]}>
        <RightWall />
      </group>

      {/* fluted lower wall */}
      <Slats count={Math.floor(width / 0.12)} spacing={0.12} height={1.1} position={[0, 0.55, -2.58]} />
      <Slats count={Math.floor(depth / 0.12)} spacing={0.12} height={1.1} position={[ROOM.x0 + 0.02, 0.55, cz]} rotation={[0, Math.PI / 2, 0]} />
      <Slats count={rightA.count} spacing={0.12} height={1.1} position={[ROOM.x1 - 0.02, 0.55, rightA.z]} rotation={[0, Math.PI / 2, 0]} />
      <Slats count={rightB.count} spacing={0.12} height={1.1} position={[ROOM.x1 - 0.02, 0.55, rightB.z]} rotation={[0, Math.PI / 2, 0]} />
      <Slats count={Math.floor(width / 0.12)} spacing={0.12} height={1.1} position={[0, 0.55, ROOM.z1 - 0.02]} />
      <mesh position={[0, 1.13, ROOM.z1 - 0.025]}>
        <boxGeometry args={[width, 0.05, 0.06]} />
        <Pastel color={C.trim} />
      </mesh>
      <mesh position={[0, 0.04, ROOM.z1 - 0.025]}>
        <boxGeometry args={[width, 0.08, 0.05]} />
        <Pastel color={C.trim} />
      </mesh>
      <mesh position={[0, H - 0.07, ROOM.z1 - 0.04]}>
        <boxGeometry args={[width, 0.14, 0.08]} />
        <Pastel color={C.trim} />
      </mesh>
      {/* top rail of the fluting and skirting */}
      <mesh position={[0, 1.13, -2.575]}>
        <boxGeometry args={[width, 0.05, 0.06]} />
        <Pastel color={C.trim} />
      </mesh>
      <mesh position={[0, 0.04, -2.57]}>
        <boxGeometry args={[width, 0.08, 0.05]} />
        <Pastel color={C.trim} />
      </mesh>
      <mesh position={[ROOM.x0 + 0.025, 1.13, cz]}>
        <boxGeometry args={[0.06, 0.05, depth]} />
        <Pastel color={C.trim} />
      </mesh>
      {[rightA, rightB].map((r) => (
        <group key={r.z}>
          <mesh position={[ROOM.x1 - 0.025, 1.13, r.z]}>
            <boxGeometry args={[0.06, 0.05, r.len]} />
            <Pastel color={C.trim} />
          </mesh>
          <mesh position={[ROOM.x1 - 0.025, 0.04, r.z]}>
            <boxGeometry args={[0.05, 0.08, r.len]} />
            <Pastel color={C.trim} />
          </mesh>
        </group>
      ))}
      <mesh position={[ROOM.x0 + 0.025, 0.04, cz]}>
        <boxGeometry args={[0.05, 0.08, depth]} />
        <Pastel color={C.trim} />
      </mesh>

      {/* crown moulding around the ceiling */}
      <mesh position={[0, H - 0.07, ROOM.z0 + 0.04]}>
        <boxGeometry args={[width, 0.14, 0.08]} />
        <Pastel color={C.trim} />
      </mesh>
      {[ROOM.x0 + 0.04, ROOM.x1 - 0.04].map((x) => (
        <mesh key={x} position={[x, H - 0.07, cz]}>
          <boxGeometry args={[0.08, 0.14, depth]} />
          <Pastel color={C.trim} />
        </mesh>
      ))}

      {/* sockets */}
      <group position={[-1.6, 0.32, -2.595]}>
        <Outlet />
      </group>
      <group position={[ROOM.x0 + 0.01, 0.32, 2.4]} rotation={[0, Math.PI / 2, 0]}>
        <Outlet />
      </group>
    </group>
  )
}

/** The window: press the blind to roll it up and down. */
function WindowWithBlind() {
  const toggle = useUiStore((s) => s.toggleBlind)
  return (
    <Pressable action="blind" icon={Sun} onActivate={toggle} tagOffset={[0, 2.35, 0.3]}>
      <Window />
    </Pressable>
  )
}

/** A cushioned bench under the window. Local +z points into the room. */
function WindowSeat() {
  return (
    <group>
      <RoundedBox args={[2.0, 0.5, 0.62]} radius={0.04} position={[0, 0.27, 0.34]}>
        <Pastel color={C.oak} roughness={0.7} />
      </RoundedBox>
      <RoundedBox args={[1.96, 0.11, 0.6]} radius={0.05} smoothness={4} position={[0, 0.57, 0.34]}>
        <Fuzzy color={C.boucle} />
      </RoundedBox>
      <RoundedBox args={[0.34, 0.3, 0.12]} radius={0.06} smoothness={4} position={[0.7, 0.8, 0.18]} rotation={[-0.15, 0.2, 0]}>
        <Pastel color={C.rose} roughness={1} />
      </RoundedBox>
    </group>
  )
}

export function Room({ skillGroups, agenda }: { skillGroups: readonly SkillGroup[]; agenda: readonly AgendaItem[] }) {
  return (
    <group>
      <Shell />
      <group position={[0.2, 0, 0.9]}>
        <Rug />
      </group>

      <Desk />
      <DeskExtras />
      {/* the desk chair, pulled out a little */}
      <group position={[-0.4, 0, -0.85]} rotation={[0, Math.PI + 0.3, 0]}>
        <AccentChair scale={1.2} fabric={C.sage} />
      </group>

      {/* desk top, y = 1 */}
      <Interactive section="projects" position={[0, 1, -1.9]} tagOffset={[0, 1.3, 0]}>
        <Laptop />
      </Interactive>
      <Interactive section="about" position={[-1.2, 1, -1.55]} tagOffset={[0, 0.35, 0]}>
        <Notebook />
      </Interactive>
      <Interactive section="experience" position={[1.15, 1, -1.6]} tagOffset={[0, 0.35, 0]}>
        <Magazines />
      </Interactive>
      <Interactive section="contact" position={[1.58, 1, -1.5]} tagOffset={[0, 0.3, 0]}>
        <group rotation={[0, -0.35, 0]}>
          <Phone />
        </group>
      </Interactive>

      <group position={[-1.5, 1, -2.2]}>
        <Mug />
      </group>
      <group position={[-0.8, 1, -2.28]}>
        <Candle />
      </group>
      <group position={[0.8, 1, -2.28]}>
        <PencilHolder />
      </group>
      <group position={[1.15, 1, -2.3]}>
        <Plant />
      </group>
      <group position={[1.7, 1, -2.25]} rotation={[0, -0.6, 0]}>
        <DeskLamp />
      </group>

      {/* back wall: skills as books on arched shelves */}
      <Interactive section="skills" position={[0, 0, -2.6]} tagOffset={[0, 3.9, 0.2]}>
        <BookShelf groups={skillGroups} />
      </Interactive>

      {/* left of the desk */}
      <group position={[-2.75, 1.08, -2.5]}>
        <ArchMirror />
      </group>
      <group position={[-3.45, 0, -1.9]}>
        <LeafyPlant scale={1.7} />
      </group>

      {/* right of the desk: the agenda calendar, neon heart, lamp */}
      <Interactive section="agenda" position={[2.65, 2.2, -2.57]} tagOffset={[0, 0.95, 0.2]}>
        <WallCalendar items={agenda} />
      </Interactive>
      <group position={[2.65, 3.3, -2.57]}>
        <NeonHeart />
      </group>
      <group position={[3.7, 0, 0.75]}>
        <FloorLamp />
      </group>
      <StringLights from={[-3.7, 3.95, ROOM.z0 + 0.05]} to={[-0.6, 3.95, ROOM.z0 + 0.05]} count={9} sag={0.28} />
      <StringLights from={[0.6, 3.95, ROOM.z0 + 0.05]} to={[3.7, 3.95, ROOM.z0 + 0.05]} count={9} sag={0.28} />

      {/* left wall: the window (press it for the blind) and a seat under it */}
      <group position={[ROOM.x0 + 0.03, 1.2, 0.6]} rotation={[0, Math.PI / 2, 0]}>
        <WindowWithBlind />
      </group>
      <group position={[ROOM.x0, 0, 0.6]} rotation={[0, Math.PI / 2, 0]}>
        <WindowSeat />
      </group>

      {/* reading corner */}
      <group position={[-2.35, 0, 1.75]} rotation={[0, 0.65, 0]}>
        <AccentChair scale={1.3} fabric={C.boucle} />
      </group>
      {/* a velvet sofa in the middle of the room, facing the desk */}
      <group position={[1.9, 0, 2.75]} rotation={[0, Math.PI, 0]}>
        <VelvetSofa scale={0.8} fabric={C.blush} />
      </group>
      <group position={[-1.2, 0, 2.65]}>
        <SideTable />
      </group>
      <group position={[-3.55, 0, 3.1]}>
        <Pampas />
      </group>

      {/* right wall: dresser with drawers, a round mirror, the front door and the light switch */}
      <group position={[ROOM.x1 - 0.34, 0, -0.75]} rotation={[0, -Math.PI / 2, 0]}>
        <Dresser />
      </group>
      <group position={[ROOM.x1 - 0.02, 2.0, -0.75]} rotation={[0, -Math.PI / 2, 0]}>
        <RoundMirror />
      </group>
      <group position={[ROOM.x1, 0, DOOR_Z]} rotation={[0, -Math.PI / 2, 0]}>
        <Door />
      </group>
      <group position={[ROOM.x1 - 0.011, 1.35, DOOR_Z - 0.95]} rotation={[0, -Math.PI / 2, 0]}>
        <WallSwitch />
      </group>

      {/* front wall (behind you when you come in): the guest notes wall, with prints either side */}
      <Interactive section="notes" position={[0, 2.12, ROOM.z1 - 0.03]} rotation={[0, Math.PI, 0]} tagOffset={[0, 1.95, 0.3]}>
        <NotesWall />
      </Interactive>
      <group position={[3.4, 2.9, ROOM.z1 - 0.02]} rotation={[0, Math.PI, 0]}>
        <WallHanging />
      </group>
      <StringLights from={[-3.7, 3.95, ROOM.z1 - 0.05]} to={[3.7, 3.95, ROOM.z1 - 0.05]} count={13} sag={0.3} />

      {/* left wall: a macrame hanging, a shelf with prints above the reading corner */}
      <group position={[ROOM.x0 + 0.03, 2.3, -1.25]} rotation={[0, Math.PI / 2, 0]}>
        <ArtPrint w={0.8} h={1.05} kind="abstract" palette="lilac" seed={11} />
      </group>
      <group position={[ROOM.x0 + 0.03, 1.75, 2.45]} rotation={[0, Math.PI / 2, 0]}>
        <FloatingShelf />
      </group>
      <group position={[ROOM.x0 + 0.02, 2.75, 2.05]} rotation={[0, Math.PI / 2, 0]}>
        <BotanicalFrame palette="rose" seed={4} />
      </group>
      <group position={[ROOM.x0 + 0.02, 2.55, 2.75]} rotation={[0, Math.PI / 2, 0]}>
        <BotanicalFrame w={0.4} h={0.52} palette="sage" seed={7} />
      </group>

      {/* right wall: a clock over the door and hooks for a bag and a scarf */}
      <group position={[ROOM.x1 - 0.02, 3.05, DOOR_Z]} rotation={[0, -Math.PI / 2, 0]}>
        <DigitalClock />
      </group>
      <group position={[ROOM.x1 - 0.02, 1.75, 3.2]} rotation={[0, -Math.PI / 2, 0]}>
        <CoatHooks />
      </group>

      <SunPatch />

      {/* the cat and its yarn */}
      <CatCorner />

      {/* pendant lamp in the middle of the ceiling */}
      <group position={[-1.5, ROOM.height, 0.9]}>
        <CeilingLight />
      </group>

      <Sparkles count={24} scale={[7, 3.5, 5]} position={[0, 2, 0.4]} size={2.5} speed={0.2} opacity={0.55} color="#fff3e6" />
    </group>
  )
}
