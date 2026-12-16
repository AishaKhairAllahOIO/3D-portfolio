import { LayoutGroup, motion } from 'motion/react'
import { ArrowDown, ArrowUp } from '@phosphor-icons/react'
import { NAV_SECTION_IDS } from '@/domain'
import { useLocale } from '../hooks/useLocale'
import { useUiStore } from '../state/uiStore'
import { SECTION_ICONS } from './icons'

/** Bottom bar. Also the accessible, keyboard-friendly way to move around. */
export function NavDock() {
  const section = useUiStore((s) => s.section)
  const select = useUiStore((s) => s.select)
  const { ui } = useLocale()
  const activeSection = section === 'agenda' ? 'experience' : section
  const activeIndex = NAV_SECTION_IDS.indexOf(activeSection as (typeof NAV_SECTION_IDS)[number])
  const previous = activeIndex > 0 ? NAV_SECTION_IDS[activeIndex - 1] : undefined
  const next = activeIndex < NAV_SECTION_IDS.length - 1 ? NAV_SECTION_IDS[activeIndex + 1] : undefined
  return (
    <>
      <motion.nav
        className="dock"
        aria-label="Sections"
        initial={{ y: 80, opacity: 0, x: '-50%' }}
        animate={{ y: 0, opacity: 1, x: '-50%' }}
        transition={{ type: 'spring', stiffness: 200, damping: 22, delay: 0.3 }}
      >
        <LayoutGroup>
          {NAV_SECTION_IDS.map((id) => {
            const Icon = SECTION_ICONS[id]
            const active = id === activeSection
            return (
              <button key={id} className={active ? 'dock__item is-active' : 'dock__item'} onClick={() => select(id)} aria-current={active ? 'page' : undefined}>
                {active && <motion.span layoutId="dock-pill" className="dock__pill" transition={{ type: 'spring', stiffness: 380, damping: 32 }} />}
                <Icon size={22} weight={active ? 'fill' : 'duotone'} aria-hidden />
                <span className="dock__label">{ui.sections[id]}</span>
              </button>
            )
          })}
        </LayoutGroup>
      </motion.nav>
      <div className="dock-arrows" role="group" aria-label={ui.sectionNavigation}>
        <button type="button" aria-label={ui.previousSection} title={ui.previousSection} disabled={!previous} onClick={() => previous && select(previous)}>
          <ArrowUp size={19} weight="bold" aria-hidden />
        </button>
        <button type="button" aria-label={ui.nextSection} title={ui.nextSection} disabled={!next} onClick={() => next && select(next)}>
          <ArrowDown size={19} weight="bold" aria-hidden />
        </button>
      </div>
    </>
  )
}
