import {
  BookOpenText,
  Camera,
  Code,
  Coffee,
  Flower,
  GraduationCap,
  Heart,
  Sparkle,
} from '@phosphor-icons/react'
import type { Icon } from '@phosphor-icons/react'
import type { HighlightIcon } from '@/domain'
import { useLocale } from '../../hooks/useLocale'
import { usePortfolio } from '../../state/PortfolioContext'

// Kept here (inside this lazy chunk) rather than in ui/icons so the highlight
// icons never enter the initial bundle.
const HIGHLIGHT_ICON_MAP: Record<HighlightIcon, Icon> = {
  graduation: GraduationCap,
  coffee: Coffee,
  flower: Flower,
  code: Code,
  heart: Heart,
  sparkle: Sparkle,
  book: BookOpenText,
  camera: Camera,
}

export function AboutPanel() {
  const { portfolio } = usePortfolio()
  const { t } = useLocale()
  const { about, profile } = portfolio
  return (
    <div className="about">
      <p className="about__tagline">{t(profile.tagline)}</p>
      {about.paragraphs.map((p, i) => (
        <p key={i}>{t(p)}</p>
      ))}
      <ul className="highlights">
        {about.highlights.map((h) => {
          const Icon = HIGHLIGHT_ICON_MAP[h.icon]
          return (
            <li key={h.id}>
              <Icon size={20} weight="duotone" aria-hidden /> {t(h.text)}
            </li>
          )
        })}
      </ul>
    </div>
  )
}
