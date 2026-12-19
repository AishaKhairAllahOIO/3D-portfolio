import { ArrowUpRightIcon, BookOpenTextIcon } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { useState } from 'react'
import type { Project } from '@/domain'
import { ACCENT_HEX, PROJECT_ACCENT_HEX } from '../../scene/palette'
import { useLocale } from '../../hooks/useLocale'
import { usePortfolio } from '../../state/PortfolioContext'
import { AiTagLoader } from '../AiTag'
import { ProjectCaseStudy } from './ProjectCaseStudy'

const PROJECT_LOGOS: Record<string, string> = {
  'school-management': `${import.meta.env.BASE_URL}icons/school.svg`,
  'kanz-tools': `${import.meta.env.BASE_URL}icons/kanztoolz.svg`,
  kanbot: `${import.meta.env.BASE_URL}icons/kanbot.svg`,
  'sakan-go': `${import.meta.env.BASE_URL}icons/sakango.svg`,
  'steady-sphere': `${import.meta.env.BASE_URL}icons/steadysphere.svg`,
}

type Tab = 'frontend' | 'engineering'

function ProjectCard({ p, index, onOpen }: { p: Project; index: number; onOpen: (p: Project) => void }) {
  const { t, ui } = useLocale()
  const logo = PROJECT_LOGOS[p.id]

  return (
    <motion.li
      key={p.id}
      className="card"
      style={{
        ['--accent' as string]: ACCENT_HEX[p.accent],
        ['--project-accent' as string]: PROJECT_ACCENT_HEX[p.id] ?? '#e8b4b8',
        ['--chip-accent' as string]: '#f1d0d2',
      }}
      initial={{ opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ type: 'spring', stiffness: 240, damping: 24, delay: index * 0.07 }}
      whileHover={{ y: -3 }}
    >
      <span className="project-card__tooltip" role="tooltip">{t(p.title)}</span>
      <div className="card__body">
        <header className="project-card__header">
          {logo && (
            <img className="card__logo" src={logo} alt="" loading="lazy" aria-hidden="true" />
          )}
          <h3>
            {p.title.en} {p.year && <small>{p.year}</small>}
          </h3>
        </header>

        <p>{p.summary.en}</p>

        {p.highlights && p.highlights.length > 0 && (
          <ul className="project-card__highlights">
            {p.highlights.map((highlight) => (
              <li key={highlight.en}>{highlight.en}</li>
            ))}
          </ul>
        )}

        <div className="chips">
          {p.tags.slice(0, 4).map((tag) => (
            <span key={tag} className="chip">{tag}</span>
          ))}
          {p.tags.length > 4 && <span className="chip">+{p.tags.length - 4}</span>}
        </div>

        <div className="project-card__actions">
          <button type="button" className="project-case-study__open" onClick={() => onOpen(p)}>
            <BookOpenTextIcon size={16} weight="duotone" aria-hidden />
            {ui.openCaseStudy}
          </button>
          {p.links.length > 0 && (
            <div className="project-card__links">
              {p.links.map((l) => (
                <a key={l.href + l.label.en} href={l.href} target="_blank" rel="noreferrer">
                  {t(l.label)} <ArrowUpRightIcon size={14} weight="bold" aria-hidden />
                </a>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.li>
  )
}

export function ProjectsPanel() {
  const { portfolio } = usePortfolio()
  const { ui } = useLocale()
  const [activeProject, setActiveProject] = useState<Project | null>(null)
  const [activeTab, setActiveTab] = useState<Tab>('frontend')

  if (portfolio.projects.length === 0) {
    return (
      <div className="panel__empty">
        <AiTagLoader />
        <p className="muted">{ui.noProjects}</p>
      </div>
    )
  }
  if (activeProject) return <ProjectCaseStudy project={activeProject} onBack={() => setActiveProject(null)} />

  const frontendProjects = portfolio.projects.filter((p) => (p.category ?? 'frontend') === 'frontend')
  const engineeringProjects = portfolio.projects.filter((p) => p.category === 'engineering')
  const hasBothTabs = frontendProjects.length > 0 && engineeringProjects.length > 0
  const visibleProjects = hasBothTabs
    ? (activeTab === 'frontend' ? frontendProjects : engineeringProjects)
    : portfolio.projects

  return (
    <div className="projects-panel">
      {hasBothTabs && (
        <div className="projects-tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'frontend'}
            className={`projects-tab${activeTab === 'frontend' ? ' projects-tab--active' : ''}`}
            onClick={() => setActiveTab('frontend')}
          >
            {ui.tabFrontend}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'engineering'}
            className={`projects-tab${activeTab === 'engineering' ? ' projects-tab--active' : ''}`}
            onClick={() => setActiveTab('engineering')}
          >
            {ui.tabEngineering}
          </button>
        </div>
      )}
      <ul className="cards">
        {visibleProjects.map((p, i) => (
          <ProjectCard key={p.id} p={p} index={i} onOpen={setActiveProject} />
        ))}
      </ul>
    </div>
  )
}
