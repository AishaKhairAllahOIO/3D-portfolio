import type { LocalizedText } from '../value-objects/locale'

export const AGENDA_KINDS = ['event', 'course', 'deadline', 'available'] as const
export type AgendaKind = (typeof AGENDA_KINDS)[number]

export interface AgendaItem {
  readonly id: string
  readonly date: string
  readonly kind: AgendaKind
  readonly title: LocalizedText
  readonly note?: LocalizedText
}

export function toIsoDay(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}
