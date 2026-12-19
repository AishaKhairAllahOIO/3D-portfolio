import type { Accent, AgendaKind } from '@/domain'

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


export const AGENDA_COLORS: Record<AgendaKind, string> = {
  event: C.rose,
  course: C.lilac,
  deadline: C.terracotta,
  available: C.sage,
}


export const BOOK_COLORS: readonly string[] = [C.rose, C.sage, C.sand, C.terracotta, C.lilac, C.roseDeep, C.sageDeep, C.blush]

export const FONT_DISPLAY = '"Sora Variable"'
export const FONT_BODY = '"Readex Pro Variable"'


export function isLight(hex: string): boolean {
  const n = parseInt(hex.slice(1), 16)
  const r = (n >> 16) & 255
  const g = (n >> 8) & 255
  const b = n & 255
  return 0.299 * r + 0.587 * g + 0.114 * b > 150
}
