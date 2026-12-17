import { Suspense, lazy, useEffect, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { useLocale } from '../hooks/useLocale'
import { useUiStore } from '../state/uiStore'
import { Intro } from './Intro'

// None of these are on screen until the visitor has walked through the door, so they are
// separate chunks. They are warmed below while the entrance animation plays, which means
// they are already in the cache the moment the overlay first renders.
const TopBar = lazy(() => import('./TopBar').then((m) => ({ default: m.TopBar })))
const SectionPanel = lazy(() => import('./SectionPanel').then((m) => ({ default: m.SectionPanel })))
const NavDock = lazy(() => import('./NavDock').then((m) => ({ default: m.NavDock })))

/** Everything that floats on top of the 3D canvas. */
export function Overlay() {
  const entered = useUiStore((s) => s.entered)
  const walking = useUiStore((s) => s.transit !== 'none')
  const select = useUiStore((s) => s.select)
  const theme = useUiStore((s) => s.theme)
  const { locale, dir } = useLocale()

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

  // fetch the overlay chunks once the browser is idle, off the critical path
  useEffect(() => {
    const warm = () => {
      void import('./TopBar')
      void import('./SectionPanel')
      void import('./NavDock')
    }
    if (typeof window.requestIdleCallback === 'function') {
      const handle = window.requestIdleCallback(warm, { timeout: 2500 })
      return () => window.cancelIdleCallback(handle)
    }
    const timer = window.setTimeout(warm, 800)
    return () => window.clearTimeout(timer)
  }, [])

  return (
    <MotionConfig reducedMotion="user">
      <Intro />
      {/* The overlay stays mounted once it has appeared: hiding it with a CSS fade
          (instead of unmount/remount) keeps the bar, panel and dock from replaying their
          entrance animations — and popping out with no exit — on every leave/re-enter cycle. */}
      <OverlayChrome visible={entered && !walking} />
    </MotionConfig>
  )
}

function OverlayChrome({ visible }: { visible: boolean }) {
  const [mounted, setMounted] = useState(false)
  useEffect(() => {
    if (visible) setMounted(true)
  }, [visible])
  if (!mounted) return null
  return (
    <div className={visible ? 'overlay' : 'overlay is-gone'} aria-hidden={!visible}>
      <Suspense fallback={null}>
        <TopBar />
        <SectionPanel />
        <NavDock />
      </Suspense>
    </div>
  )
}
