import type { LocalizedText } from '../value-objects/locale'

export const AGENDA_KINDS = ['event', 'course', 'deadline', 'available'] as const
export type AgendaKind = (typeof AGENDA_KINDS)[number]

/** One dated entry in the agenda: a talk, a course, a deadline, a day she is free... */
export interface AgendaItem {
  readonly id: string
  /** Day in the form YYYY-MM-DD (no time zone games). */
  readonly date: string
  readonly kind: AgendaKind
  readonly title: LocalizedText
  readonly note?: LocalizedText
}

/** Today as YYYY-MM-DD in the visitor's own time zone. */
export function toIsoDay(d: Date): string {
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}
