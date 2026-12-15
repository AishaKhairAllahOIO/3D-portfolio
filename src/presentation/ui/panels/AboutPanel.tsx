import { useLocale } from '../../hooks/useLocale'
import { usePortfolio } from '../../state/PortfolioContext'
import { HIGHLIGHT_ICON_MAP } from '../icons'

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
