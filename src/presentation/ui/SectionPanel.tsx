import type { ReactElement } from 'react'
import { XIcon } from '@phosphor-icons/react'
import { AnimatePresence, motion } from 'motion/react'
import type { ContentSectionId } from '@/domain'
import { useLocale } from '../hooks/useLocale'
import { useUiStore } from '../state/uiStore'
import { AboutPanel } from './panels/AboutPanel'
import { AgendaPanel } from './panels/AgendaPanel'
import { ContactPanel } from './panels/ContactPanel'
import { ExperiencePanel } from './panels/ExperiencePanel'
import { NotesPanel } from './panels/NotesPanel'
import { ProjectsPanel } from './panels/ProjectsPanel'
import { SkillsPanel } from './panels/SkillsPanel'
import { SECTION_ICONS } from './icons'

const PANELS: Record<ContentSectionId, () => ReactElement> = {
  projects: ProjectsPanel,
  skills: SkillsPanel,
  about: AboutPanel,
  experience: ExperiencePanel,
  contact: ContactPanel,
  agenda: AgendaPanel,
  notes: NotesPanel,
}

/** The glass card that glides in when a section is open and glides out when it closes. */
export function SectionPanel() {
  const section = useUiStore((s) => s.section)
  const select = useUiStore((s) => s.select)
  const { ui } = useLocale()
  return (
    <AnimatePresence mode="wait">
      {section !== 'home' && <PanelCard key={section} section={section} onClose={() => select('home')} title={ui.sections[section]} closeLabel={ui.back} />}
    </AnimatePresence>
  )
}

function PanelCard({ section, title, closeLabel, onClose }: { section: ContentSectionId; title: string; closeLabel: string; onClose: () => void }) {
  const Content = PANELS[section]
  const Icon = SECTION_ICONS[section]
  return (
    <motion.aside
      className="panel"
      aria-label={title}
      initial={{ opacity: 0, x: 48, scale: 0.97 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 32, scale: 0.98, transition: { duration: 0.22, ease: 'easeIn' } }}
      transition={{ type: 'spring', stiffness: 260, damping: 28 }}
    >
      <header className="panel__head">
        <h2>
          <Icon size={26} weight="duotone" aria-hidden /> {title}
        </h2>
        <button className="icon-btn" onClick={onClose} aria-label={closeLabel} title={closeLabel}>
          <XIcon size={16} weight="bold" />
        </button>
      </header>
      <div className="panel__body">
        <Content />
      </div>
    </motion.aside>
  )
}
