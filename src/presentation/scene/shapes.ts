import * as THREE from 'three'

/** Outline of an arch: flat bottom, straight sides, half-circle top. Centred on x. */
function archPoints(width: number, height: number, y0 = 0, segments = 28): THREE.Vector2[] {
  const r = width / 2
  const shoulder = Math.max(height - r, 0)
  const pts = [new THREE.Vector2(-r, y0), new THREE.Vector2(-r, y0 + shoulder)]
  for (let i = 1; i < segments; i++) {
    const a = Math.PI - (i / segments) * Math.PI
    pts.push(new THREE.Vector2(Math.cos(a) * r, y0 + shoulder + Math.sin(a) * r))
  }
  pts.push(new THREE.Vector2(r, y0 + shoulder), new THREE.Vector2(r, y0))
  return pts
}

export const archShape = (width: number, height: number) => new THREE.Shape(archPoints(width, height))

/** An arch-shaped ring: used for window frames and picture frames. */
export function archFrameShape(width: number, height: number, border: number): THREE.Shape {
  const outer = new THREE.Shape(archPoints(width, height))
  outer.holes.push(new THREE.Path(archPoints(width - border * 2, height - border, border)))
  return outer
}

/** Flat heart outline, about `size` wide, centred on the origin. */
export function heartShape(size = 1): THREE.Shape {
  const s = new THREE.Shape()
  const k = size / 2
  s.moveTo(0, -0.9 * k)
  s.bezierCurveTo(-1.5 * k, 0.1 * k, -1.1 * k, 1.0 * k, 0, 0.45 * k)
  s.bezierCurveTo(1.1 * k, 1.0 * k, 1.5 * k, 0.1 * k, 0, -0.9 * k)
  return s
}

export const extrudeSettings = (depth: number, bevel = 0.4): THREE.ExtrudeGeometryOptions => ({
  depth,
  bevelEnabled: true,
  bevelThickness: depth * bevel,
  bevelSize: depth * bevel,
  bevelSegments: 3,
  curveSegments: 24,
})
