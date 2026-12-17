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
  /** Broad grouping shown as tabs in the Projects panel.
   *  `frontend` = web/mobile UI work; `engineering` = systems, robotics, CV, etc.
   *  Defaults to `frontend` when omitted so all existing entries are unaffected. */
  readonly category?: 'frontend' | 'engineering'
}
