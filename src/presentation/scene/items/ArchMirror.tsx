import { useMemo } from 'react'
import * as THREE from 'three'
import { Gold } from '../Pastel'
import { GlassMirror } from './GlassMirror'
import { extrudeSettings } from '../shapes'

function roundedTopShape(width: number, height: number, radius: number) {
  const half = width / 2
  const r = Math.min(radius, half, height)
  const shape = new THREE.Shape()
  shape.moveTo(-half, 0)
  shape.lineTo(half, 0)
  shape.lineTo(half, height - r)
  shape.quadraticCurveTo(half, height, half - r, height)
  shape.lineTo(-half + r, height)
  shape.quadraticCurveTo(-half, height, -half, height - r)
  shape.closePath()
  return shape
}

export function ArchMirror({ width = 1.05, height = 2.35 }: { width?: number; height?: number }) {
  const corner = Math.min(width * 0.32, height * 0.22)
  const glassWidth = width - 0.09
  const glassHeight = height - 0.07
  const glassCorner = Math.min(corner * 0.9, glassWidth * 0.32)
  const glass = useMemo(
    () => new THREE.ShapeGeometry(roundedTopShape(glassWidth, glassHeight, glassCorner), 48),
    [glassWidth, glassHeight, glassCorner],
  )
  const frame = useMemo(() => {
    const border = 0.045
    const outer = roundedTopShape(width, height, corner)
    const innerWidth = width - border * 2
    const innerHeight = height - border * 2
    const innerCorner = Math.max(0.02, corner - border)
    const innerHalf = innerWidth / 2
    const innerBottom = border
    const innerTop = border + innerHeight
    const hole = new THREE.Path()
    hole.moveTo(-innerHalf, innerBottom)
    hole.lineTo(-innerHalf, innerTop - innerCorner)
    hole.quadraticCurveTo(-innerHalf, innerTop, -innerHalf + innerCorner, innerTop)
    hole.lineTo(innerHalf - innerCorner, innerTop)
    hole.quadraticCurveTo(innerHalf, innerTop, innerHalf, innerTop - innerCorner)
    hole.lineTo(innerHalf, innerBottom)
    hole.closePath()
    outer.holes.push(hole)
    return new THREE.ExtrudeGeometry(outer, extrudeSettings(0.025, 0.3))
  }, [width, height, corner])
  return (
    <group>
      <group position={[0, 0.025, 0.012]}>
        <GlassMirror geometry={glass} w={glassWidth} h={glassHeight} rawUv />
      </group>
      <mesh geometry={frame}>
        <Gold />
      </mesh>
    </group>
  )
}