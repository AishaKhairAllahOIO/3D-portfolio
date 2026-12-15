import { RoundedBox } from '@react-three/drei'
import { Gold, Pastel } from '../Pastel'
import { C } from '../palette'

/**
 * What lives in the drawers. Each one is a small scene on the floor of the tray (y = 0 is the tray floor,
 * the tray is about 0.5 deep and 1.3 wide, centred on 0).
 */

/** Top drawer: a velvet jewellery organiser with rings, pearl earrings and a necklace. */
export function JewelleryDrawer() {
  const cells = [-0.46, -0.16, 0.14, 0.44]
  return (
    <group>
      <RoundedBox args={[1.2, 0.05, 0.4]} radius={0.01} position={[0, 0.025, 0]}>
        <Pastel color="#c97d92" roughness={1} />
      </RoundedBox>
      {cells.map((x) => (
        <mesh key={x} position={[x + 0.15, 0.06, 0]}>
          <boxGeometry args={[0.012, 0.04, 0.38]} />
          <Pastel color="#e9c5cc" roughness={1} />
        </mesh>
      ))}
      {/* rings standing in a roll of velvet */}
      {[-0.07, -0.02, 0.03, 0.08].map((z, i) => (
        <mesh key={z} position={[-0.46, 0.09, z]} rotation={[0, 0, 0]}>
          <torusGeometry args={[0.018, 0.005, 8, 20]} />
          <Gold color={i % 2 ? '#e3c9a0' : undefined} />
        </mesh>
      ))}
      {/* pearl earrings */}
      {[0, 1, 2, 3].map((i) => (
        <mesh key={i} position={[-0.16 + (i % 2) * 0.09 - 0.02, 0.068, -0.06 + Math.floor(i / 2) * 0.12]}>
          <sphereGeometry args={[0.014, 14, 14]} />
          <meshStandardMaterial color="#fff6f1" roughness={0.2} metalness={0.1} />
        </mesh>
      ))}
      {/* a heart pendant on a chain */}
      <mesh position={[0.14, 0.058, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.07, 0.003, 6, 40]} />
        <Gold />
      </mesh>
      <mesh position={[0.14, 0.062, 0.07]}>
        <sphereGeometry args={[0.016, 14, 14]} />
        <Pastel color={C.roseDeep} roughness={0.3} />
      </mesh>
      {/* a little ring box, open */}
      <group position={[0.44, 0.07, 0]}>
        <RoundedBox args={[0.1, 0.05, 0.1]} radius={0.01}>
          <Pastel color="#f4e6d9" />
        </RoundedBox>
        <mesh position={[0, 0.035, 0]}>
          <torusGeometry args={[0.014, 0.004, 8, 18]} />
          <Gold />
        </mesh>
        <mesh position={[0, 0.058, 0]}>
          <octahedronGeometry args={[0.012]} />
          <meshStandardMaterial color="#fdeff6" roughness={0.05} metalness={0.3} />
        </mesh>
      </group>
    </group>
  )
}

/** Middle drawer, the "memory box": polaroids, a vintage key, a letter with a heart seal and a jar of fireflies. */
export function MemoryDrawer() {
  const polaroids = [
    { x: -0.4, z: 0.03, r: 0.25, c: C.rose },
    { x: -0.3, z: -0.04, r: -0.12, c: C.sage },
    { x: -0.2, z: 0.05, r: 0.08, c: C.lilac },
  ]
  return (
    <group>
      {polaroids.map((p, i) => (
        <group key={i} position={[p.x, 0.008 + i * 0.006, p.z]} rotation={[0, p.r, 0]}>
          <mesh>
            <boxGeometry args={[0.15, 0.004, 0.18]} />
            <Pastel color="#fffdf9" roughness={0.6} />
          </mesh>
          <mesh position={[0, 0.003, -0.012]}>
            <boxGeometry args={[0.12, 0.002, 0.12]} />
            <Pastel color={p.c} roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* a bundle of ribbon spools */}
      {[C.rose, C.sage, C.lilac].map((c, i) => (
        <group key={c} position={[0.0 + i * 0.07, 0.025, 0.12 - i * 0.02]}>
          <mesh>
            <cylinderGeometry args={[0.03, 0.03, 0.05, 20]} />
            <Pastel color={c} />
          </mesh>
          {[-0.027, 0.027].map((y) => (
            <mesh key={y} position={[0, y, 0]}>
              <cylinderGeometry args={[0.036, 0.036, 0.004, 20]} />
              <Gold />
            </mesh>
          ))}
        </group>
      ))}
      {/* envelope with a heart wax seal */}
      <group position={[0.06, 0.012, -0.08]} rotation={[0, 0.3, 0]}>
        <mesh>
          <boxGeometry args={[0.2, 0.012, 0.13]} />
          <Pastel color="#fff4ea" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.0075, 0]}>
          <cylinderGeometry args={[0.017, 0.017, 0.004, 18]} />
          <Pastel color={C.roseDeep} roughness={0.3} />
        </mesh>
      </group>
      {/* vintage key */}
      <group position={[0.28, 0.01, 0.1]} rotation={[0, -0.5, 0]}>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.004, 0.004, 0.12, 8]} />
          <Gold />
        </mesh>
        <mesh position={[-0.07, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.02, 0.005, 8, 20]} />
          <Gold />
        </mesh>
      </group>
      {/* the firefly jar: tiny warm lights that glow when the drawer is open */}
      <group position={[0.5, 0, -0.02]}>
        <mesh position={[0, 0.07, 0]}>
          <cylinderGeometry args={[0.055, 0.055, 0.14, 24]} />
          <meshPhysicalMaterial color="#ffffff" transparent opacity={0.22} roughness={0.05} clearcoat={1} depthWrite={false} />
        </mesh>
        <mesh position={[0, 0.15, 0]}>
          <cylinderGeometry args={[0.05, 0.05, 0.025, 20]} />
          <Gold />
        </mesh>
        {[
          [-0.02, 0.05, 0.015],
          [0.025, 0.09, -0.02],
          [0.0, 0.115, 0.025],
          [-0.025, 0.08, -0.025],
          [0.02, 0.04, 0.02],
        ].map(([x, y, z], i) => (
          <mesh key={i} position={[x ?? 0, y ?? 0, z ?? 0]}>
            <sphereGeometry args={[0.007, 10, 10]} />
            <meshBasicMaterial color="#ffe9a8" toneMapped={false} />
          </mesh>
        ))}
        <pointLight position={[0, 0.09, 0]} color="#ffe1a0" intensity={0.35} distance={0.9} decay={2} />
      </group>
    </group>
  )
}

/** Bottom drawer: soft folded knits and a sleepy plush bunny peeking over them. */
export function CozyDrawer() {
  const knits = [C.rose, C.cream, C.lilac, C.sand]
  return (
    <group>
      {knits.map((c, i) => (
        <RoundedBox key={c} args={[0.5, 0.06, 0.34]} radius={0.025} smoothness={4} position={[-0.35 + (i % 2) * 0.03, 0.04 + Math.floor(i / 2) * 0.07, 0.02]}>
          <Pastel color={c} roughness={1} />
        </RoundedBox>
      ))}
      <group position={[0.36, 0, 0]}>
        <RoundedBox args={[0.2, 0.1, 0.17]} radius={0.04} smoothness={4} position={[0, 0.06, 0]}>
          <Pastel color="#fbefe8" roughness={1} />
        </RoundedBox>
        <mesh position={[0, 0.13, 0.04]}>
          <sphereGeometry args={[0.055, 18, 18]} />
          <Pastel color="#fbefe8" roughness={1} />
        </mesh>
        {[-0.025, 0.025].map((x) => (
          <mesh key={x} position={[x, 0.2, 0.035]} scale={[0.35, 1, 0.3]} rotation={[0, 0, x > 0 ? -0.12 : 0.12]}>
            <sphereGeometry args={[0.05, 14, 14]} />
            <Pastel color="#f4d3d6" roughness={1} />
          </mesh>
        ))}
        {[-0.02, 0.02].map((x) => (
          <mesh key={x} position={[x, 0.135, 0.092]}>
            <sphereGeometry args={[0.005, 8, 8]} />
            <meshBasicMaterial color="#4a3540" />
          </mesh>
        ))}
        <mesh position={[0, 0.123, 0.097]}>
          <sphereGeometry args={[0.006, 8, 8]} />
          <Pastel color={C.roseDeep} />
        </mesh>
      </group>
    </group>
  )
}
