import type { Icon } from '@phosphor-icons/react'
import {
  Books,
  Briefcase,
  CalendarDots,
  DeviceMobile,
  House,
  Laptop,
  PushPin,
  UserCircle,
} from '@phosphor-icons/react'
import type { SectionId } from '@/domain'

/**
 * One place that decides which drawing stands for which idea.
 * Only section icons live here, because this module is part of the initial bundle
 * (the scene tags and the dock need it). Icon maps used solely by lazy panels
 * are defined inside those panels' own chunks.
 */
export const SECTION_ICONS: Record<SectionId, Icon> = {
  home: House,
  projects: Laptop,
  skills: Books,
  about: UserCircle,
  experience: Briefcase,
  contact: DeviceMobile,
  agenda: CalendarDots,
  notes: PushPin,
}
