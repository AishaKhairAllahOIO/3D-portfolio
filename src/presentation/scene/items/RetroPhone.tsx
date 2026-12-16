import { useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import * as THREE from 'three'
import { Gold, Pastel } from '../Pastel'
import { C } from '../palette'

/**
 * A vintage rotary desk-phone silhouette, standing upright.
 * Origin at floor level, facing +z. Scale 1 ≈ 20 cm tall.
 * Entirely procedural — no external asset.
 */
export function RetroPhone({ scale = 1 }: { scale?: number }) {
  // dial face texture: concentric rings with dot holes
  const dialTex = useMemo(() => {
    const c = document.createElement('canvas')
    c.width = 128; c.height = 128
    const ctx = c.getContext('2d')!
    ctx.fillStyle = '#2a1a1a'
    ctx.fillRect(0, 0, 128, 128)
    // outer ring
    ctx.strokeStyle = '#c09060'
    ctx.lineWidth = 4
    ctx.beginPath(); ctx.arc(64, 64, 52, 0, Math.PI * 2); ctx.stroke()
    // inner wheel
    ctx.fillStyle = '#1a0e0e'
    ctx.beginPath(); ctx.arc(64, 64, 42, 0, Math.PI * 2); ctx.fill()
    // finger holes
    for (let i = 0; i < 10; i++) {
      const a = (i / 10) * Math.PI * 2 - Math.PI / 2
      const r = 30
      const hx = 64 + Math.cos(a) * r
      const hy = 64 + Math.sin(a) * r
      ctx.fillStyle = '#c09060'
      ctx.beginPath(); ctx.arc(hx, hy, 7, 0, Math.PI * 2); ctx.fill()
      ctx.fillStyle = '#1a0e0e'
      ctx.beginPath(); ctx.arc(hx, hy, 4, 0, Math.PI * 2); ctx.fill()
    }
    const t = new THREE.CanvasTexture(c)
    t.colorSpace = THREE.SRGBColorSpace
    return t
  }, [])

  return (
    <group scale={scale}>
      {/* body */}
      <RoundedBox args={[0.19, 0.11, 0.26]} radius={0.025} smoothness={5} position={[0, 0.055, 0]}>
        <meshStandardMaterial color="#2a1a1a" roughness={0.35} metalness={0.15} />
      </RoundedBox>
      {/* angled top face that the handset rests on */}
      <mesh position={[0, 0.115, -0.02]} rotation={[-0.28, 0, 0]}>
        <planeGeometry args={[0.17, 0.2]} />
        <meshStandardMaterial color="#201010" roughness={0.4} />
      </mesh>
      {/* dial */}
      <mesh position={[0, 0.14, 0.09]} rotation={[-0.28, 0, 0]}>
        <circleGeometry args={[0.07, 32]} />
        <meshStandardMaterial map={dialTex} roughness={0.5} />
      </mesh>
      {/* handset cradle bumps */}
      {([-0.085, 0.085] as const).map((x) => (
        <mesh key={x} position={[x, 0.125, -0.07]}>
          <cylinderGeometry args={[0.016, 0.016, 0.04, 14]} />
          <meshStandardMaterial color="#2a1a1a" roughness={0.35} />
        </mesh>
      ))}
      {/* handset */}
      <group position={[0, 0.195, -0.07]}>
        {/* ear piece */}
        <mesh position={[0, 0, -0.09]}>
          <capsuleGeometry args={[0.027, 0.055, 6, 16]} />
          <meshStandardMaterial color="#1a0a0a" roughness={0.4} metalness={0.1} />
        </mesh>
        {/* grip bar */}
        <mesh position={[0, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <capsuleGeometry args={[0.016, 0.14, 6, 14]} />
          <meshStandardMaterial color="#1a0a0a" roughness={0.3} />
        </mesh>
        {/* mouth piece */}
        <mesh position={[0, 0, 0.09]}>
          <capsuleGeometry args={[0.027, 0.055, 6, 16]} />
          <meshStandardMaterial color="#1a0a0a" roughness={0.4} metalness={0.1} />
        </mesh>
        {/* gold ring accents */}
        {([-0.09, 0.09] as const).map((z) => (
          <mesh key={z} position={[0, 0, z]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.027, 0.003, 8, 20]} />
            <Gold />
          </mesh>
        ))}
      </group>
      {/* short cord coil hint */}
      {Array.from({ length: 5 }, (_, i) => (
        <mesh
          key={i}
          position={[0.075, 0.015 + i * 0.012, 0.11 - i * 0.012]}
          rotation={[0.3, 0, Math.PI / 2]}
        >
          <torusGeometry args={[0.012, 0.0025, 6, 12]} />
          <Pastel color={C.charcoal} />
        </mesh>
      ))}
    </group>
  )
}
