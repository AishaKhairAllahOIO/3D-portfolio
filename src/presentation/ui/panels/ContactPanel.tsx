import {
  ArrowUpRightIcon,
  BehanceLogo,
  EnvelopeSimple,
  GithubLogo,
  InstagramLogo,
  LinkedinLogo,
  WhatsappLogo,
} from '@phosphor-icons/react'
import { motion } from 'motion/react'
import type { ContactKind } from '@/domain'
import type { Icon } from '@phosphor-icons/react'
import { useLocale } from '../../hooks/useLocale'
import { usePortfolio } from '../../state/PortfolioContext'

// Kept here (inside this lazy chunk) rather than in ui/icons so the six contact
// icons never enter the initial bundle.
const CONTACT_ICONS: Record<ContactKind, Icon> = {
  email: EnvelopeSimple,
  github: GithubLogo,
  linkedin: LinkedinLogo,
  instagram: InstagramLogo,
  behance: BehanceLogo,
  whatsapp: WhatsappLogo,
}

export function ContactPanel() {
  const { portfolio } = usePortfolio()
  const { ui } = useLocale()
  return (
    <div>
      <p className="about__tagline">{ui.contactIntro}</p>
      <ul className="contacts">
        {portfolio.contacts.map((c, i) => {
          const Icon = CONTACT_ICONS[c.kind]
          return (
            <motion.li
              key={c.id}
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ type: 'spring', stiffness: 260, damping: 24, delay: i * 0.06 }}
            >
              <a href={c.href} target="_blank" rel="noreferrer">
                <Icon size={24} weight="duotone" aria-hidden />
                <span dir="ltr">{c.label}</span>
                <ArrowUpRightIcon className="contacts__go" size={16} aria-hidden />
              </a>
            </motion.li>
          )
        })}
      </ul>
    </div>
  )
}
