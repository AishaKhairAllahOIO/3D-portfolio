import { Suspense, lazy, useEffect, useState } from 'react'
import { MotionConfig } from 'motion/react'
import { useLocale } from '../hooks/useLocale'
import { useUiStore } from '../state/uiStore'
import { Intro } from './Intro'

const TopBar = lazy(() => import('./TopBar').then((m) => ({ default: m.TopBar })))
const SectionPanel = lazy(() => import('./SectionPanel').then((m) => ({ default: m.SectionPanel })))
const NavDock = lazy(() => import('./NavDock').then((m) => ({ default: m.NavDock })))

export function Overlay() {
  const entered = useUiStore((s) => s.entered)
  const walking = useUiStore((s) => s.transit !== 'none')
  const select = useUiStore((s) => s.select)
  const theme = useUiStore((s) => s.theme)
  const { locale, dir } = useLocale()

  useEffect(() => {
    document.documentElement.lang = locale
    document.documentElement.dir = dir
    document.documentElement.dataset.theme = theme
  }, [locale, dir, theme])

  useEffect(() => {
    const sync = useUiStore.getState().syncThemeWithClock
    sync()
    const id = window.setInterval(sync, 60_000)
    return () => window.clearInterval(id)
  }, [])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && select('home')
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [select])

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
