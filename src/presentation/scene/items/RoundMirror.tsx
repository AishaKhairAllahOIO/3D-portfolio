import { useMemo } from 'react'
import * as THREE from 'three'
import { Gold } from '../Pastel'
import { GlassMirror } from './GlassMirror'

/** Round glass mirror in a thin gold ring, with a bevelled glass edge. Local +z points out of the wall. */
export function RoundMirror({ radius = 0.46 }: { radius?: number }) {
  const pane = useMemo(() => new THREE.CircleGeometry(radius, 64), [radius])
  return (
    <group>
      <GlassMirror geometry={pane} w={radius * 2} h={radius * 2} />
      {/* bevel: a pale rim of thick glass */}
      <mesh position={[0, 0, 0.003]}>
        <ringGeometry args={[radius - 0.022, radius, 64]} />
        <meshPhysicalMaterial color="#e9f4f4" transparent opacity={0.5} roughness={0.05} clearcoat={1} depthWrite={false} />
      </mesh>
      <mesh position={[0, 0, 0.006]}>
        <torusGeometry args={[radius + 0.01, 0.016, 10, 64]} />
        <Gold />
      </mesh>
    </group>
  )
}
