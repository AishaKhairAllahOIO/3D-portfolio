import { Door as DoorIcon, TranslateIcon } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { useLocale } from '../hooks/useLocale'
import { usePortfolio } from '../state/PortfolioContext'
import { useUiStore } from '../state/uiStore'
import { CVViewerButton } from './CVViewerButton'

export function TopBar() {
  const { ui, t, locale } = useLocale()
  const { portfolio } = usePortfolio()
  const setLocale = useUiStore((s) => s.setLocale)
  const leave = useUiStore((s) => s.leave)
  const name = t(portfolio.profile.name) || 'Aisha Khairallah'
  return (
    <motion.header
      className="topbar"
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 24, delay: 0.2 }}
    >
      <div className="brand">
        <img className="brand__avatar" src={`${import.meta.env.BASE_URL}AISHA-Brand-Kit/avatar1.webp`} alt="" />
        <span className="brand__id">
          <strong>{name}</strong>
        </span>
      </div>
      <div className="topbar__actions">
        <CVViewerButton />
        <button className="pill" onClick={leave} aria-label={ui.leave}>
          <DoorIcon size={18} weight="duotone" aria-hidden /> {ui.leave}
        </button>
        <button className="pill" onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')} aria-label={ui.language}>
          <TranslateIcon size={18} weight="duotone" aria-hidden /> {ui.language}
        </button>
      </div>
    </motion.header>
  )
}
