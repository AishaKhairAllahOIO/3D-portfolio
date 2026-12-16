import { Door as DoorIcon, TranslateIcon } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { useLocale } from '../hooks/useLocale'
import { useUiStore } from '../state/uiStore'
import { CVViewerButton } from './CVViewerButton'

export function TopBar() {
  const { ui, locale } = useLocale()
  const setLocale = useUiStore((s) => s.setLocale)
  const leave = useUiStore((s) => s.leave)
  return (
    <motion.header
      className="topbar"
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 24, delay: 0.2 }}
    >
      <div className="topbar__actions">
        <CVViewerButton />
        <button className="pill" onClick={leave} aria-label={ui.leave} title={ui.leave}>
          <DoorIcon size={18} weight="duotone" aria-hidden /> {ui.leave}
        </button>
        <button className="pill" onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')} aria-label={ui.language} title={ui.language}>
          <TranslateIcon size={18} weight="duotone" aria-hidden /> {ui.language}
        </button>
      </div>
    </motion.header>
  )
}
