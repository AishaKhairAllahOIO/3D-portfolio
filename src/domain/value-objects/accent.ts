export const ACCENTS = ['pink', 'lavender', 'mint', 'butter', 'peach'] as const
export type Accent = (typeof ACCENTS)[number]
