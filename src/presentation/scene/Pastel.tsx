import type { ComponentProps } from 'react'
import { C } from './palette'
import { useFiberTexture, useHairTexture } from './fiberTexture'

type StandardMaterialProps = ComponentProps<'meshStandardMaterial'>

/** The main material of the room: soft, matte, a little bit plush. */
export function Pastel({ color, ...rest }: StandardMaterialProps & { color: string }) {
  return <meshStandardMaterial color={color} roughness={0.85} metalness={0} {...rest} />
}

/** Brushed gold for legs, handles and frames. */
export function Gold(props: StandardMaterialProps) {
  return <meshStandardMaterial color={C.gold} roughness={0.32} metalness={0.9} {...props} />
}

/** Soft, fibrous surfaces (fur, wool, bouclé): a velvety sheen at grazing angles plus a tiny fibre bump. */
export function Fuzzy({ color, sheenColor, bump = 0.6, hair = false, ...rest }: StandardMaterialProps & { color: string; sheenColor?: string; bump?: number; hair?: boolean }) {
  const map = useFiberTexture()
  const hairMap = useHairTexture()
  return (
    <meshPhysicalMaterial
      color={color}
      roughness={1}
      sheen={1}
      sheenRoughness={0.45}
      sheenColor={sheenColor ?? '#ffffff'}
      map={hair ? hairMap : undefined}
      bumpMap={map}
      bumpScale={bump}
      {...(rest as object)}
    />
  )
}
