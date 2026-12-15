import { useEffect, useState } from 'react'
import { motion } from 'motion/react'
import { toIsoDay, type AgendaItem } from '@/domain'
import { useUseCases } from '../../di/UseCasesContext'
import { useLocale } from '../../hooks/useLocale'
import { AGENDA_COLORS } from '../../scene/palette'

/** What is coming up: the same dates that are marked on the wall calendar. */
export function AgendaPanel() {
  const { getUpcomingAgenda } = useUseCases()
  const { t, ui, locale } = useLocale()
  const [items, setItems] = useState<AgendaItem[] | null>(null)

  useEffect(() => {
    let cancelled = false
    getUpcomingAgenda.execute(toIsoDay(new Date())).then((list) => !cancelled && setItems(list))
    return () => {
      cancelled = true
    }
  }, [getUpcomingAgenda])

  const intl = locale === 'ar' ? 'ar-SY' : 'en'
  const month = (iso: string) => new Intl.DateTimeFormat(intl, { month: 'short' }).format(new Date(`${iso}T00:00:00`))

  return (
    <div>
      <h3>{ui.agenda.upcoming}</h3>
      {items && items.length === 0 && <p className="muted">{ui.agenda.none}</p>}
      <ul className="agenda">
        {(items ?? []).map((a, i) => (
          <motion.li
            key={a.id}
            initial={{ opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 24, delay: i * 0.06 }}
          >
            <div className="agenda__date" style={{ background: AGENDA_COLORS[a.kind] }}>
              <strong>{Number(a.date.slice(8, 10))}</strong>
              <span>{month(a.date)}</span>
            </div>
            <div className="agenda__body">
              <span className="agenda__kind" style={{ color: 'var(--rose-deep)' }}>
                {ui.agenda.kinds[a.kind]}
              </span>
              <h4>{t(a.title)}</h4>
              {a.note && <p className="muted">{t(a.note)}</p>}
            </div>
          </motion.li>
        ))}
      </ul>
    </div>
  )
}
