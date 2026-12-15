/** Semantic accent colour of a card. The presentation layer decides the actual hex. */
export const ACCENTS = ['pink', 'lavender', 'mint', 'butter', 'peach'] as const
export type Accent = (typeof ACCENTS)[number]
