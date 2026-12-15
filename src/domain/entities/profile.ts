import type { LocalizedText } from '../value-objects/locale'

export interface Profile {
  readonly name: LocalizedText
  readonly role: LocalizedText
  readonly tagline: LocalizedText
  readonly location?: LocalizedText
}
