import { ArtPrint } from './ArtPrint'
import type { PAINTINGS } from '../paintings'

/** A framed pressed-flower print. Local +z points out of the wall. */
export function BotanicalFrame({ w = 0.46, h = 0.62, palette = 'rose', seed = 3 }: { w?: number; h?: number; palette?: keyof typeof PAINTINGS; seed?: number }) {
  return <ArtPrint w={w} h={h} kind="botanical" palette={palette} seed={seed} />
}
