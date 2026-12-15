import { Door as DoorIcon, TranslateIcon } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { useLocale } from '../hooks/useLocale'
import { usePortfolio } from '../state/PortfolioContext'
import { useUiStore } from '../state/uiStore'

export function TopBar() {
  const { portfolio } = usePortfolio()
  const { t, ui, locale } = useLocale()
  const setLocale = useUiStore((s) => s.setLocale)
  const leave = useUiStore((s) => s.leave)
  return (
    <motion.header
      className="topbar"
      initial={{ y: -40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ type: 'spring', stiffness: 200, damping: 24, delay: 0.2 }}
    >
      <div className="brand">
        <strong>{t(portfolio.profile.name)}</strong>
        <span>{t(portfolio.profile.role)}</span>
      </div>
      <div className="topbar__actions">
        <button className="pill" onClick={leave}>
          <DoorIcon size={18} weight="duotone" aria-hidden /> {ui.leave}
        </button>
        <button className="pill" onClick={() => setLocale(locale === 'ar' ? 'en' : 'ar')}>
          <TranslateIcon size={18} weight="duotone" aria-hidden /> {ui.language}
        </button>
      </div>
    </motion.header>
  )
}
