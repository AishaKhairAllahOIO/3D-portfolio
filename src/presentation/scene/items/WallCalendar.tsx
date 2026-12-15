import { useEffect, useMemo } from 'react'
import { RoundedBox } from '@react-three/drei'
import type { AgendaItem } from '@/domain'
import { Gold } from '../Pastel'
import { LitPaper } from './LitPaper'
import { AGENDA_COLORS } from '../palette'
import { makeCalendarTexture, repaintWhenFontsReady } from '../textTexture'
import { useLocale } from '../../hooks/useLocale'

export const CALENDAR_SIZE = { w: 0.95, h: 1.24 } as const

/** A paper wall calendar showing this month, today circled and agenda days marked. Local +z points into the room. */
export function WallCalendar({ items }: { items: readonly AgendaItem[] }) {
  const { locale } = useLocale()
  const tex = useMemo(() => {
    const now = new Date()
    const y = now.getFullYear()
    const m = now.getMonth()
    const intl = locale === 'ar' ? 'ar-SY' : 'en'
    const first = new Date(y, m, 1)
    const week = Array.from({ length: 7 }, (_, i) => new Intl.DateTimeFormat(intl, { weekday: 'narrow' }).format(new Date(2023, 0, 1 + i)))
    const marks = items
      .filter((a) => a.date.startsWith(`${y}-${String(m + 1).padStart(2, '0')}`))
      .map((a) => ({ day: Number(a.date.slice(8, 10)), color: AGENDA_COLORS[a.kind] }))
    return makeCalendarTexture({
      month: new Intl.DateTimeFormat(intl, { month: 'long' }).format(first),
      year: String(y),
      weekdays: week,
      daysInMonth: new Date(y, m + 1, 0).getDate(),
      firstWeekday: first.getDay(),
      today: now.getDate(),
      marks,
    })
  }, [items, locale])
  useEffect(() => {
    repaintWhenFontsReady(tex.repaint)
    return () => tex.texture.dispose()
  }, [tex])
  const { w, h } = CALENDAR_SIZE
  return (
    <group>
      <RoundedBox args={[w + 0.06, h + 0.06, 0.03]} radius={0.015} smoothness={3} position={[0, 0, 0.015]}>
        <Gold />
      </RoundedBox>
      <LitPaper map={tex.texture} width={w} height={h} position={[0, 0, 0.032]} />
      {/* hook */}
      <mesh position={[0, h / 2 + 0.05, 0.03]}>
        <torusGeometry args={[0.025, 0.006, 8, 20]} />
        <Gold />
      </mesh>
    </group>
  )
}
