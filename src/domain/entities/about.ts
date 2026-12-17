import type { LocalizedText } from '../value-objects/locale'

export interface About {
  readonly paragraphs: readonly LocalizedText[]
}
