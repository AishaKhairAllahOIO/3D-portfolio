import type { Accent } from '../value-objects/accent'
import type { LocalizedText } from '../value-objects/locale'

export interface ProjectLink {
  readonly label: LocalizedText
  readonly href: string
}

export interface Project {
  readonly id: string
  readonly title: LocalizedText
  readonly summary: LocalizedText
  readonly highlights?: readonly LocalizedText[]
  readonly tags: readonly string[]
  readonly year?: string
  readonly accent: Accent
  readonly links: readonly ProjectLink[]
  readonly category?: 'frontend' | 'engineering'
}
