import { ROOM } from './layout'


const BOXES = [
  { x0: -2.2, x1: 2.2, z0: -2.5, z1: -1.3 }, 
  { x0: -4.1, x1: -3.25, z0: -0.55, z1: 1.75 }, 
  { x0: 3.3, x1: 4.1, z0: -1.55, z1: 0.05 }, 
  { x0: 1.0, x1: 2.8, z0: 2.35, z1: 3.15 }, 
]
const CIRCLES = [
  { x: -2.35, z: 1.75, r: 0.75 }, 
  { x: -1.2, z: 2.65, r: 0.4 }, 
  { x: -0.4, z: -0.85, r: 0.4 }, 
  { x: -3.45, z: -1.9, r: 0.55 }, 
  { x: 3.7, z: 0.75, r: 0.35 }, 
]
const MARGIN = 0.25


export function keepInside(p: { x: number; z: number }) {
  p.x = Math.min(Math.max(p.x, ROOM.x0 + MARGIN + 0.1), ROOM.x1 - MARGIN - 0.1)
  p.z = Math.min(Math.max(p.z, ROOM.z0 + MARGIN + 0.1), ROOM.z1 - MARGIN)
  for (const b of BOXES) {
    const x0 = b.x0 - MARGIN
    const x1 = b.x1 + MARGIN
    const z0 = b.z0 - MARGIN
    const z1 = b.z1 + MARGIN
    if (p.x > x0 && p.x < x1 && p.z > z0 && p.z < z1) {
      
      const d = [p.x - x0, x1 - p.x, p.z - z0, z1 - p.z]
      const m = Math.min(...d)
      if (m === d[0]) p.x = x0
      else if (m === d[1]) p.x = x1
      else if (m === d[2]) p.z = z0
      else p.z = z1
    }
  }
  for (const c of CIRCLES) {
    const dx = p.x - c.x
    const dz = p.z - c.z
    const d = Math.hypot(dx, dz)
    const min = c.r + MARGIN
    if (d < min) {
      const k = d < 1e-4 ? 1 : min / d
      p.x = c.x + (d < 1e-4 ? min : dx * k)
      p.z = c.z + dz * k
    }
  }
}
