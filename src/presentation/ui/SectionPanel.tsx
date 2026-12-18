import { Suspense, lazy, useEffect, type ComponentType } from 'react'
import { XIcon } from '@phosphor-icons/react'
import { AnimatePresence, motion } from 'motion/react'
import type { ContentSectionId } from '@/domain'
import { useLocale } from '../hooks/useLocale'
import { useUiStore } from '../state/uiStore'
import { SECTION_ICONS } from './icons'

// Each panel is its own chunk: only the section the visitor actually opens is downloaded.
const PANELS: Record<ContentSectionId, ComponentType> = {
  projects:   lazy(() => import('./panels/ProjectsPanel').then((m) => ({ default: m.ProjectsPanel }))),
  skills:     lazy(() => import('./panels/SkillsPanel').then((m) => ({ default: m.SkillsPanel }))),
  about:      lazy(() => import('./panels/AboutPanel').then((m) => ({ default: m.AboutPanel }))),
  experience: lazy(() => import('./panels/ExperiencePanel').then((m) => ({ default: m.ExperiencePanel }))),
  contact:    lazy(() => import('./panels/ContactPanel').then((m) => ({ default: m.ContactPanel }))),
  memory:     lazy(() => import('./panels/MemoryPanel').then((m) => ({ default: m.MemoryPanel }))),
  notes:      lazy(() => import('./panels/NotesPanel').then((m) => ({ default: m.NotesPanel }))),
}

// Prefetch all panel chunks in the background after the user enters the room,
// so every section opens instantly on first click instead of waiting for a network round-trip.
function usePrefetchPanels() {
  const entered = useUiStore((s) => s.entered)
  useEffect(() => {
    if (!entered) return
    const prefetch = () => {
      void import('./panels/ProjectsPanel')
      void import('./panels/SkillsPanel')
      void import('./panels/AboutPanel')
      void import('./panels/ExperiencePanel')
      void import('./panels/ContactPanel')
      void import('./panels/MemoryPanel')
      void import('./panels/NotesPanel')
    }
    if (typeof window.requestIdleCallback === 'function') {
      const id = window.requestIdleCallback(prefetch, { timeout: 3000 })
      return () => window.cancelIdleCallback(id)
    }
    const t = window.setTimeout(prefetch, 1000)
    return () => window.clearTimeout(t)
  }, [entered])
}

/** The glass card that glides in when a section is open and glides out when it closes. */
export function SectionPanel() {
  const section = useUiStore((s) => s.section)
  const select = useUiStore((s) => s.select)
  const { ui } = useLocale()
  usePrefetchPanels()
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
      className={section === 'memory' ? 'panel panel--memory' : section === 'experience' ? 'panel panel--experience' : 'panel'}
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
        {/* the card is already sized and on screen; only its content swaps in when the chunk arrives */}
        <Suspense fallback={<div className="panel__loading" aria-hidden />}>
          <Content />
        </Suspense>
      </div>
    </motion.aside>
  )
}
