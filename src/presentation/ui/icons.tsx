import type { Icon } from '@phosphor-icons/react'
import {
  BookOpenText,
  CalendarDots,
  Books,
  Briefcase,
  Camera,
  Code,
  Coffee,
  DeviceMobile,
  EnvelopeSimple,
  Flower,
  GithubLogo,
  GraduationCap,
  Heart,
  House,
  InstagramLogo,
  Laptop,
  LinkedinLogo,
  PushPin,
  BehanceLogo,
  Sparkle,
  UserCircle,
  WhatsappLogo,
} from '@phosphor-icons/react'
import type { ContactKind, HighlightIcon, SectionId } from '@/domain'

/** One place that decides which drawing stands for which idea. */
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

export const CONTACT_ICONS: Record<ContactKind, Icon> = {
  email: EnvelopeSimple,
  github: GithubLogo,
  linkedin: LinkedinLogo,
  instagram: InstagramLogo,
  behance: BehanceLogo,
  whatsapp: WhatsappLogo,
}

export const HIGHLIGHT_ICON_MAP: Record<HighlightIcon, Icon> = {
  graduation: GraduationCap,
  coffee: Coffee,
  flower: Flower,
  code: Code,
  heart: Heart,
  sparkle: Sparkle,
  book: BookOpenText,
  camera: Camera,
}
