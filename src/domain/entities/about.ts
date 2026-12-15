import type { LocalizedText } from '../value-objects/locale'

/** Semantic icon names. The presentation layer decides which drawing each one gets. */
export const HIGHLIGHT_ICONS = ['graduation', 'coffee', 'flower', 'code', 'heart', 'sparkle', 'book', 'camera'] as const
export type HighlightIcon = (typeof HIGHLIGHT_ICONS)[number]

export interface AboutHighlight {
  readonly id: string
  readonly icon: HighlightIcon
  readonly text: LocalizedText
}

export interface About {
  readonly paragraphs: readonly LocalizedText[]
  readonly highlights: readonly AboutHighlight[]
}
