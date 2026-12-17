import type { Accent, AgendaKind } from '@/domain'

/** The whole colour story of the room: soft blush, warm oak, sage and brushed gold. */
export const C = {
  wall: '#f6e7e1',
  wallDeep: '#edd3cc',
  panel: '#e9c5c0',
  trim: '#fffaf5',
  floor: '#f2e3d0',
  floorLine: '#e3cdb0',
  slab: '#e3c4bd',
  oak: '#eacfae',
  oakDark: '#c9a07a',
  white: '#ffffff',
  cream: '#fbf4ec',
  boucle: '#f2e9de',
  rose: '#e8b4b8',
  roseDeep: '#cf8393',
  blush: '#f3d3d0',
  sage: '#b9cdb3',
  sageDeep: '#8fae92',
  terracotta: '#e0a389',
  lilac: '#cdbfe3',
  sand: '#dcc7a6',
  gold: '#d6aa6a',
  charcoal: '#4a3540',
  leaf: '#8fc3a0',
  leafDark: '#6aa882',
  marble: '#f4f0ee',
} as const

export const ACCENT_HEX: Record<Accent, string> = {
  pink: C.rose,
  lavender: C.lilac,
  mint: C.sage,
  butter: C.sand,
  peach: C.terracotta,
}

export const PROJECT_ACCENT_HEX: Readonly<Record<string, string>> = {
  'school-management': '#6d28d9',
  'kanz-tools': '#ff8b00',
  kanbot: '#4f46e5',
  'sakan-go': '#3b82f6',
  'steady-sphere': '#059669',
}

/** One colour per kind of agenda entry, in the wall calendar and in the panel. */
export const AGENDA_COLORS: Record<AgendaKind, string> = {
  event: C.rose,
  course: C.lilac,
  deadline: C.terracotta,
  available: C.sage,
}

/** Colours the skill "books" cycle through, in the room and in the panel. */
export const BOOK_COLORS: readonly string[] = [C.rose, C.sage, C.sand, C.terracotta, C.lilac, C.roseDeep, C.sageDeep, C.blush]

export const FONT_DISPLAY = '"Cormorant Garamond", Georgia, serif'
export const FONT_BODY = '"DM Sans", "Tajawal", system-ui, sans-serif'

/** Is this colour light enough to need dark text on top? */
export function isLight(hex: string): boolean {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return 0.299 * r + 0.587 * g + 0.114 * b > 150
}
