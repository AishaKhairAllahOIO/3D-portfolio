import { useEffect, useRef, useState } from 'react'
import { RoundedBox, useTexture } from '@react-three/drei'
import * as THREE from 'three'
import { Gold, Pastel } from '../Pastel'
import { C } from '../palette'
import { ArtPrint } from './ArtPrint'

const TOP = 1 // desk surface y

const PHOTO_URL = `${import.meta.env.BASE_URL}desk-photo.webp`



/** Wall outlet with a charger plugged into it. */
export function DeskOutlet({ plugged }: { plugged: boolean }) {
  return (
    <group>
      {/* outlet plate */}
      <RoundedBox args={[0.1, 0.1, 0.012]} radius={0.015} smoothness={4} position={[0, 0, 0]}>
        <Pastel color={C.trim} roughness={0.5} />
      </RoundedBox>
      {/* two socket holes */}
      {[-0.018, 0.018].map((ox) => (
        <mesh key={ox} position={[ox, 0, 0.007]}>
          <boxGeometry args={[0.01, 0.022, 0.006]} />
          <meshStandardMaterial color="#c5b4b0" roughness={0.9} />
        </mesh>
      ))}
      {/* plug prongs when plugged */}
      {plugged && [-0.018, 0.018].map((ox) => (
        <mesh key={ox} position={[ox, 0, 0.004]}>
          <boxGeometry args={[0.008, 0.018, 0.01]} />
          <meshStandardMaterial color={C.charcoal} roughness={0.6} />
        </mesh>
      ))}
    </group>
  )
}

/** Desk photo frame — loads desk-photo.webp from public/. */
export function DeskPhoto() {
  const [loaded, setLoaded] = useState(false)
  const texRef = useRef<THREE.Texture | null>(null)
  const meshRef = useRef<THREE.Mesh>(null)

  useEffect(() => {
    const loader = new THREE.TextureLoader()
    loader.load(
      PHOTO_URL,
      (tex) => {
        tex.colorSpace = THREE.SRGBColorSpace
        texRef.current = tex
        if (meshRef.current) {
          (meshRef.current.material as THREE.MeshStandardMaterial).map = tex;
          (meshRef.current.material as THREE.MeshStandardMaterial).needsUpdate = true
        }
        setLoaded(true)
      },
      undefined,
      () => { /* photo not found — show placeholder */ },
    )
    return () => { texRef.current?.dispose() }
  }, [])

  return (
    <group rotation={[-0.18, -0.15, 0]}>
      {/* gold frame */}
      <ArtPrint w={0.18} h={0.22} kind="sunset" palette="rose" seed={42} />
      {/* photo overlay once loaded */}
      {loaded && (
        <mesh ref={meshRef} position={[0, 0, 0.016]}>
          <planeGeometry args={[0.13, 0.17]} />
          <meshStandardMaterial roughness={0.85} emissiveIntensity={0.18} />
        </mesh>
      )}
    </group>
  )
}

/**
 * A larger framed photo meant to hang on a wall.
 * Uses useTexture (Suspense-safe) so the image always shows inside the frame.
 */
function WallPhotoInner() {
  const tex = useTexture(PHOTO_URL)
  tex.colorSpace = THREE.SRGBColorSpace

  const FW = 0.38   // frame outer width
  const FH = 0.50   // frame outer height
  const border = 0.032
  const iw = FW - border * 2  // inner photo width
  const ih = FH - border * 2  // inner photo height

  return (
    <group rotation={[-0.05, 0, 0]}>
      {/* frame top */}
      <mesh position={[0, FH / 2 - border / 2, 0]}>
        <boxGeometry args={[FW, border, 0.025]} />
        <Gold />
      </mesh>
      {/* frame bottom */}
      <mesh position={[0, -(FH / 2 - border / 2), 0]}>
        <boxGeometry args={[FW, border, 0.025]} />
        <Gold />
      </mesh>
      {/* frame left */}
      <mesh position={[-(FW / 2 - border / 2), 0, 0]}>
        <boxGeometry args={[border, FH - border * 2, 0.025]} />
        <Gold />
      </mesh>
      {/* frame right */}
      <mesh position={[FW / 2 - border / 2, 0, 0]}>
        <boxGeometry args={[border, FH - border * 2, 0.025]} />
        <Gold />
      </mesh>
      {/* photo */}
      <mesh position={[0, 0, 0.004]}>
        <planeGeometry args={[iw, ih]} />
        <meshStandardMaterial
          map={tex}
          roughness={0.8}
          emissive="#ffffff"
          emissiveMap={tex}
          emissiveIntensity={0.25}
        />
      </mesh>
    </group>
  )
}

/** Wall-hung photo frame with desk-photo.webp. Suspense wrapper included. */
export function WallPhotoFrame() {
  return (
    <WallPhotoInner />
  )
}

/**
 * Everything extra on the desk:
 *  - desk mat
 *  - laptop charger (interactive: plug / unplug)
 *  - memorial photo frame
 */
export function DeskExtras() {

  return (
    <group>
      {/* desk mat */}
      <group position={[0, TOP + 0.003, -1.82]}>
        <RoundedBox args={[1.4, 0.006, 0.78]} radius={0.003} smoothness={3}>
          <Pastel color="#e2b5b6" roughness={0.95} />
        </RoundedBox>
        <RoundedBox args={[1.34, 0.0075, 0.72]} radius={0.003} smoothness={3}>
          <Pastel color="#f0cfcb" roughness={0.95} />
        </RoundedBox>
      </group>

      {/* memorial photo frame — back-left of the desk */}
      <group position={[-1.45, TOP + 0.1, -2.3]}>
        <DeskPhoto />
      </group>
    </group>
  )
}
