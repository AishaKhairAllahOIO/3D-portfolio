import type { About } from './about'
import type { AgendaItem } from './agenda'
import type { ContactLink } from './contact'
import type { ExperienceItem } from './experience'
import type { Profile } from './profile'
import type { Project } from './project'
import type { Skill } from './skill'

/** The aggregate root: everything the portfolio shows. */
export interface Portfolio {
  readonly profile: Profile
  readonly about: About
  readonly projects: readonly Project[]
  readonly skills: readonly Skill[]
  readonly experience: readonly ExperienceItem[]
  readonly contacts: readonly ContactLink[]
  readonly agenda: readonly AgendaItem[]
}
