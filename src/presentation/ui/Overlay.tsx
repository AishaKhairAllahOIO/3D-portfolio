import { useEffect } from 'react'
import { MotionConfig } from 'motion/react'
import { useLocale } from '../hooks/useLocale'
import { useUiStore } from '../state/uiStore'
import { Intro } from './Intro'
import { NavDock } from './NavDock'
import { SectionPanel } from './SectionPanel'
import { TopBar } from './TopBar'

/** Everything that floats on top of the 3D canvas. */
export function Overlay() {
  const entered = useUiStore((s) => s.entered)
  const walking = useUiStore((s) => s.transit !== 'none')
  const section = useUiStore((s) => s.section)
  const select = useUiStore((s) => s.select)
  const theme = useUiStore((s) => s.theme)
  const { ui, locale, dir } = useLocale()

  // keep <html> in sync with the language and the theme
  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = dir
    document.documentElement.dataset.theme = theme
  }, [locale, dir, theme])

  // day or night follows the clock, checked every minute
  useEffect(() => {
    const sync = useUiStore.getState().syncThemeWithClock
    sync()
    const id = window.setInterval(sync, 60_000)
    return () => window.clearInterval(id)
  }, [])

  // Esc closes the open section
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && select('home')
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [select])

  return (
    <MotionConfig reducedMotion="user">
      <Intro />
      {entered && !walking && (
        <div className="overlay">
          <TopBar />
          <SectionPanel />
          {section === 'home' && <p className="hint">{ui.hint}</p>}
          <NavDock />
        </div>
      )}
    </MotionConfig>
  )
}
