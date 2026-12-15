import { useLocale } from '../../hooks/useLocale'
import { usePortfolio } from '../../state/PortfolioContext'

export function ExperiencePanel() {
  const { portfolio } = usePortfolio()
  const { t } = useLocale()
  return (
    <ol className="timeline">
      {portfolio.experience.map((e) => (
        <li key={e.id}>
          <span className="timeline__period">{e.period}</span>
          <h3>{t(e.role)}</h3>
          <p className="muted">{t(e.organization)}</p>
          <p>{t(e.description)}</p>
        </li>
      ))}
    </ol>
  )
}
