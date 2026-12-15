import { ArrowUpRightIcon } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { ACCENT_HEX } from '../../scene/palette'
import { useLocale } from '../../hooks/useLocale'
import { usePortfolio } from '../../state/PortfolioContext'

export function ProjectsPanel() {
  const { portfolio } = usePortfolio()
  const { t, ui } = useLocale()
  if (portfolio.projects.length === 0) return <p className="muted">{ui.noProjects}</p>
  return (
    <ul className="cards">
      {portfolio.projects.map((p, i) => (
        <motion.li
          key={p.id}
          className="card"
          style={{ ['--accent' as string]: ACCENT_HEX[p.accent] }}
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 240, damping: 24, delay: i * 0.07 }}
          whileHover={{ y: -3 }}
        >
          <div className="card__thumb" aria-hidden />
          <div className="card__body">
            <h3>
              {t(p.title)} {p.year && <small>{p.year}</small>}
            </h3>
            <p>{t(p.summary)}</p>
            <div className="chips">
              {p.tags.map((tag) => (
                <span key={tag} className="chip">
                  {tag}
                </span>
              ))}
            </div>
            <div className="links">
              {p.links.map((l) => (
                <a key={l.href + l.label.en} href={l.href} target="_blank" rel="noreferrer">
                  {t(l.label)} <ArrowUpRightIcon size={14} weight="bold" aria-hidden />
                </a>
              ))}
            </div>
          </div>
        </motion.li>
      ))}
    </ul>
  )
}
