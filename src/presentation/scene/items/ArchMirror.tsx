import { useMemo } from 'react'
import * as THREE from 'three'
import { Gold } from '../Pastel'
import { GlassMirror } from './GlassMirror'
import { archFrameShape, archShape, extrudeSettings } from '../shapes'

/** Tall arched mirror in a thin gold frame, leaning on the wall. */
export function ArchMirror({ width = 0.95, height = 2.15 }: { width?: number; height?: number }) {
  const glass = useMemo(() => new THREE.ShapeGeometry(archShape(width - 0.06, height - 0.04), 48), [width, height])
  const frame = useMemo(() => new THREE.ExtrudeGeometry(archFrameShape(width, height, 0.035), extrudeSettings(0.025, 0.3)), [width, height])
  return (
    <group rotation={[-0.045, 0, 0]}>
      <group position={[0, 0.02, 0.012]}>
        <GlassMirror geometry={glass} w={width - 0.06} h={height - 0.04} rawUv />
      </group>
      <mesh geometry={frame}>
        <Gold />
      </mesh>
    </group>
  )
}
