import { Suspense, useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import type { AgendaItem, ExperienceItem, SkillGroup } from '@/domain'
import { Pastel } from './Pastel'
import { C } from './palette'
import { Interactive } from './Interactive'
import { makeFloorTexture } from './textures'
import { DOOR_Z, ROOM } from './layout'
import { SunPatch } from './items/SunPatch'
import { Desk } from './items/Desk'
import { Laptop } from './items/Laptop'
import { BookShelf } from './items/BookShelf'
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
import { Cat } from './items/Cat'
import { Door, DOOR, doorwayPoints } from './items/Door'
import { Outlet, WallSwitch } from './items/WallSwitch'
import { NotesWall } from './items/NotesWall'
import { ExperienceWall } from './items/ExperienceWall'
import { WallCalendar } from './items/WallCalendar'
import { ProfileBoard } from './items/ArtPrint'
import { DeskExtras, DeskOutlet, WallPhotoFrame } from './items/DeskExtras'
import { DeskLamp } from './items/DeskLamp'
import { QuoteBook } from './items/QuoteBook'
import { DigitalClock } from './items/DigitalClock'
import { BotanicalFrame } from './items/BotanicalFrame'
import { FloatingShelf } from './items/FloatingShelf'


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


function RightWall() {
  const geo = useMemo(() => {
    const a = ROOM.z0 - 0.2 - DOOR_Z
    const b = ROOM.z1 + 0.2 - DOOR_Z
    const shape = new THREE.Shape([new THREE.Vector2(a, -0.3), new THREE.Vector2(b, -0.3), new THREE.Vector2(b, ROOM.height + 0.2), new THREE.Vector2(a, ROOM.height + 0.2)])
    shape.holes.push(new THREE.Path(doorwayPoints()))
    return new THREE.ExtrudeGeometry(shape, { depth: 0.22, bevelEnabled: false })
  }, [])
  return (
    <mesh geometry={geo} position={[0, 0, -0.22]} userData={{ noShadow: true }}>
      <meshStandardMaterial color={C.wall} roughness={1} />
    </mesh>
  )
}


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
      {}
      <mesh position={[0, 0.001, cz]} rotation={[-Math.PI / 2, 0, 0]} userData={noCast}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial map={wood} roughness={0.8} />
      </mesh>
      {}
      <mesh position={[0, H, cz]} rotation={[Math.PI / 2, 0, 0]} userData={{ keepShadows: true }}>
        <planeGeometry args={[width, depth]} />
        <meshStandardMaterial color="#fbf0ea" roughness={1} emissive="#fbf0ea" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[0, H / 2, ROOM.z1]} rotation={[0, Math.PI, 0]} userData={{ keepShadows: true }}>
        <planeGeometry args={[width, H]} />
        <meshStandardMaterial color={C.wall} roughness={1} emissive={C.wall} emissiveIntensity={0.12} />
      </mesh>

      {}
      <mesh position={[0, H / 2, ROOM.z0 - 0.1]} userData={{ noShadow: true }}>
        <boxGeometry args={[width + 0.4, H, 0.2]} />
        <Pastel color={C.wall} roughness={1} />
      </mesh>
      {}
      <mesh position={[ROOM.x0 - 0.1, H / 2, cz]} userData={noCast}>
        <boxGeometry args={[0.2, H, depth + 0.4]} />
        <Pastel color={C.wall} roughness={1} />
      </mesh>
      <mesh position={[ROOM.x0 + 0.001, H / 2, cz]} rotation={[0, Math.PI / 2, 0]} userData={noCast}>
        <planeGeometry args={[depth, H]} />
        <meshStandardMaterial color={C.wall} emissive={C.wall} emissiveIntensity={0.1} roughness={1} />
      </mesh>
      {}
      <group position={[ROOM.x1, 0, DOOR_Z]} rotation={[0, -Math.PI / 2, 0]}>
        <RightWall />
      </group>

      {}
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
      {}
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

      {}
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

      {}
      <group position={[-1.6, 0.32, -2.595]}>
        <Outlet />
      </group>
      <group position={[ROOM.x0 + 0.01, 0.32, 2.4]} rotation={[0, Math.PI / 2, 0]}>
        <Outlet />
      </group>
    </group>
  )
}


export function Room({ skillGroups, agenda, experience }: { skillGroups: readonly SkillGroup[]; agenda: readonly AgendaItem[]; experience: readonly ExperienceItem[] }) {
  return (
    <group>
      <Shell />
      <group position={[0.2, 0, 0.9]}>
        <Rug />
      </group>

      <Desk />
      <DeskExtras />
      {}
      <group position={[-0.4, 0, -0.85]} rotation={[0, Math.PI + 0.3, 0]}>
        <AccentChair scale={1.2} fabric={C.sage} />
      </group>

      {}
      <Interactive section="projects" position={[0, 1, -1.9]} tagOffset={[0, 0.55, 0]}>
        <Laptop />
      </Interactive>

      {}
      <group position={[1.72, 1, -2.3]} rotation={[0, -0.5, 0]}>
        <DeskLamp />
      </group>

      {}
      <group position={[-0.85, 0.32, -2.595]}>
        <DeskOutlet plugged={false} />
      </group>

      {}
      <Interactive section="skills" position={[0, 0, -2.6]} tagOffset={[0, 3.9, 0.2]}>
        <BookShelf groups={skillGroups} />
      </Interactive>

      {}
      <group position={[-2.75, 1.2, -2.5]}>
        <ArchMirror />
      </group>
      <group position={[-3.45, 0, -1.9]}>
        <LeafyPlant scale={1.7} />
      </group>

      {}
      <Interactive section="about" position={[2.95, 2.0, -2.57]} tagOffset={[0, 1.0, 0.3]}>
        <ProfileBoard w={1.25} h={1.6} />
      </Interactive>
      <group position={[2.65, 3.3, -2.57]}>
        <NeonHeart />
      </group>
      <group position={[ROOM.x1 - 0.45, 0, ROOM.z1 - 0.45]}>
        <FloorLamp />
      </group>
      {}
      <group position={[ROOM.x0 + 0.03, 1.2, 0.6]} rotation={[0, Math.PI / 2, 0]}>
        <Window />
      </group>

      {}
      <group position={[-2.35, 0, 2.15]} rotation={[0, 0.65, 0]}>
        <VelvetSofa scale={0.8} fabric={C.blush} />
      </group>
      <group position={[-1.1, 0, 2.55]}>
        <SideTable />
      </group>
      {}
      <Interactive section="quotes" position={[-1.08, 0.645, 2.52]} tagOffset={[0, 0.5, 0]}>
        <group rotation={[0, 0.25, 0]}>
          <QuoteBook />
        </group>
      </Interactive>
      <group position={[-3.55, 0, 3.1]}>
        <Pampas />
      </group>

      {}
      <group position={[ROOM.x1 - 0.34, 0, -0.75]} rotation={[0, -Math.PI / 2, 0]}>
        <Dresser />
      </group>
      {}
      <group position={[ROOM.x1 - 0.42, 1.26, -1.18]} rotation={[0, -Math.PI / 2, 0]}>
        <Suspense fallback={null}>
          <WallPhotoFrame />
        </Suspense>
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

      {}
      <Interactive section="notes" position={[-1.95, 2.5, ROOM.z1 - 0.03]} rotation={[0, Math.PI, 0]} tagOffset={[0, 1.55, 0.3]}>
        <group scale={0.84}>
          <NotesWall />
        </group>
      </Interactive>
      <Interactive section="experience" position={[1.95, 2.5, ROOM.z1 - 0.03]} rotation={[0, Math.PI, 0]} tagOffset={[0, 1.55, 0.3]}>
        <group scale={0.84}>
          <ExperienceWall experiences={experience} />
        </group>
      </Interactive>
      {}
      <group position={[ROOM.x0 + 0.03, 2.3, -1.25]} rotation={[0, Math.PI / 2, 0]}>
        <Interactive section="memory" tagOffset={[0, 0.95, 0.2]}>
          <WallCalendar items={agenda} />
        </Interactive>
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

      {}
      <group position={[ROOM.x1 - 0.02, 2.8, DOOR_Z]} rotation={[0, -Math.PI / 2, 0]}>
        <DigitalClock />
      </group>

      <SunPatch />

      {}
      <Cat />
    </group>
  )
}
