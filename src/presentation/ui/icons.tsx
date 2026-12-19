import type { Icon } from '@phosphor-icons/react'
import {
  Books,
  Briefcase,
  DeviceMobile,
  House,
  Images,
  Laptop,
  Notebook,
  PushPin,
  UserCircle,
} from '@phosphor-icons/react'
import type { SectionId } from '@/domain'

export const SECTION_ICONS: Record<SectionId, Icon> = {
  home: House,
  projects: Laptop,
  skills: Books,
  about: UserCircle,
  experience: Briefcase,
  contact: DeviceMobile,
  memory: Images,
  notes: PushPin,
  quotes: Notebook,
}
