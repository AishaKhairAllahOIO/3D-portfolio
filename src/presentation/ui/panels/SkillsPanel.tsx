import { useEffect, useRef, useState } from 'react'
import { ArrowCounterClockwiseIcon, SortAscendingIcon } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { useLocale } from '../../hooks/useLocale'
import { usePortfolio } from '../../state/PortfolioContext'
import { bookColor, useSkillsStore } from '../../state/skillsStore'

const BOOKS_PER_SHELF = 10

// ─── Drag ref (no re-renders during drag) ────────────────────────────────────

interface DragRef { fromIndex: number | null }

// ─── Component ───────────────────────────────────────────────────────────────

export function SkillsPanel() {
  const { skillGroups } = usePortfolio()
  const { ui }          = useLocale()

  // Store actions
  const init           = useSkillsStore((s) => s.init)
  const entries        = useSkillsStore((s) => s.entries)
  const move           = useSkillsStore((s) => s.move)
  const sortByCategory = useSkillsStore((s) => s.sortByCategory)
  const reset          = useSkillsStore((s) => s.reset)

  // Ensure store is initialised (BookShelf also calls this — idempotent)
  useEffect(() => { init(skillGroups) }, [init, skillGroups])

  const drag          = useRef<DragRef>({ fromIndex: null })
  const [dragging, setDragging] = useState<number | null>(null)
  const [dropOver, setDropOver] = useState<number | null>(null)

  // ── Drag handlers ──────────────────────────────────────────────────────────

  const onDragStart = (index: number) => {
    drag.current.fromIndex = index
    setDragging(index)
  }

  const onDragEnd = () => {
    drag.current.fromIndex = null
    setDragging(null)
    setDropOver(null)
  }

  const onDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault()
    setDropOver(index)
  }

  const onDrop = (toIndex: number) => {
    const from = drag.current.fromIndex
    if (from === null || from === toIndex) return
    move(from, toIndex)
    setDropOver(null)
  }

  // ── Render ─────────────────────────────────────────────────────────────────

  // Split flat list into shelf rows for display
  const rows: typeof entries[] = []
  for (let i = 0; i < entries.length; i += BOOKS_PER_SHELF) {
    rows.push(entries.slice(i, i + BOOKS_PER_SHELF))
  }

  return (
    <div className="bookcase">
      {/* ── Header: legend + action buttons ── */}
      <div className="bookcase__header">
        <p className="muted bookcase__legend">{ui.shelfLegend}</p>
        <div className="bookcase__actions">
          <button
            type="button"
            className="bookcase__sort-btn"
            onClick={sortByCategory}
            title={ui.sortByCategory ?? 'Sort by category'}
          >
            <SortAscendingIcon size={14} weight="bold" aria-hidden />
            {ui.sortByCategory ?? 'Sort by category'}
          </button>
          <button
            type="button"
            className="bookcase__reset"
            onClick={reset}
            title={ui.resetSkills ?? 'Reset'}
          >
            <ArrowCounterClockwiseIcon size={14} weight="bold" aria-hidden />
            {ui.resetSkills ?? 'Reset'}
          </button>
        </div>
      </div>

      {/* ── Single continuous shelf (no category dividers) ── */}
      <div className="bookcase__shelves">
        {rows.map((rowEntries, row) => (
          <ul key={row} className="shelf__books" dir="ltr">
            {rowEntries.map((entry, localIdx) => {
              const globalIdx = row * BOOKS_PER_SHELF + localIdx
              const color     = bookColor(entry.colorIndex)
              const catLabel  = ui.skillCategories[entry.skill.category]
              const isDragging = dragging === globalIdx
              const isOver     = dropOver === globalIdx

              return (
                <motion.li
                  key={entry.skill.id}
                  className={`book${isDragging ? ' book--dragging' : ''}${isOver ? ' book--drop-over' : ''}`}
                  style={{
                    ['--h' as string]: `${76 + entry.skill.level * 16}px`,
                    ['--c' as string]: color,
                  }}
                  draggable
                  onDragStart={() => onDragStart(globalIdx)}
                  onDragEnd={onDragEnd}
                  onDragOver={(e) => onDragOver(e, globalIdx)}
                  onDrop={() => onDrop(globalIdx)}
                  title={`${entry.skill.name} · ${catLabel}`}
                  initial={{ opacity: 0, y: 12, rotate: -2 }}
                  animate={{ opacity: isDragging ? 0.35 : 1, y: 0, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 20, delay: globalIdx * 0.012 }}
                  whileHover={{ y: -8, scale: 1.05 }}
                >
                  <span>{entry.skill.name}</span>
                  <span className="book__cat" aria-hidden>{catLabel.split(' ')[0]}</span>
                </motion.li>
              )
            })}
          </ul>
        ))}
      </div>
    </div>
  )
}
