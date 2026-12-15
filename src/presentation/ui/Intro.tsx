import { useEffect } from 'react'
import { FlowerLotusIcon } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { useLocale } from '../hooks/useLocale'
import { usePortfolio } from '../state/PortfolioContext'
import { useUiStore } from '../state/uiStore'

/** Welcome screen. Fades away once the visitor enters. */
export function Intro() {
  const entered = useUiStore((s) => s.entered)
  const enter = useUiStore((s) => s.enter)
  const { portfolio } = usePortfolio()
  const { t, ui } = useLocale()

  useEffect(() => {
    if (entered) return
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null
      if (
        event.key !== 'Enter' ||
        event.repeat ||
        event.ctrlKey ||
        event.metaKey ||
        event.altKey ||
        (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable))
      ) return
      event.preventDefault()
      enter()
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [entered, enter])

  return (
    <div className={entered ? 'intro is-gone' : 'intro'} aria-hidden={entered}>
      <motion.div
        className="intro__card"
        initial={{ opacity: 0, y: 30, scale: 0.96 }}
        animate={entered ? { opacity: 0, y: -20, scale: 1.04 } : { opacity: 1, y: 0, scale: 1 }}
        transition={{ type: 'spring', stiffness: 120, damping: 20 }}
      >
        <FlowerLotusIcon className="intro__icon" size={56} weight="duotone" aria-hidden />
        <h1>{t(portfolio.profile.name)}</h1>
        <p>{ui.welcome}</p>
        <button className="cta" onClick={enter} tabIndex={entered ? -1 : 0}>
          {ui.enter}
        </button>
      </motion.div>
    </div>
  )
}
