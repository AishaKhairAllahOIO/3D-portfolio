import type { LocalizedText } from '../value-objects/locale'

export interface ExperienceItem {
  readonly id: string
  readonly role: LocalizedText
  readonly organization: LocalizedText
  readonly period: string
  readonly hours: number
  readonly description: LocalizedText
}
