import { useEffect } from 'react'
import { motion } from 'motion/react'
import { useLocale } from '../../hooks/useLocale'
import { usePortfolio } from '../../state/PortfolioContext'
import { bookColor, useSkillsStore } from '../../state/skillsStore'

const BOOKS_PER_SHELF = 10

export function SkillsPanel() {
  const { skillGroups } = usePortfolio()
  const { ui }          = useLocale()

  const init    = useSkillsStore((s) => s.init)
  const entries = useSkillsStore((s) => s.entries)

  useEffect(() => { init(skillGroups) }, [init, skillGroups])

  const rows: typeof entries[] = []
  for (let i = 0; i < entries.length; i += BOOKS_PER_SHELF) {
    rows.push(entries.slice(i, i + BOOKS_PER_SHELF))
  }

  return (
    <div className="bookcase">
      <div className="bookcase__header">
        <p className="muted bookcase__legend">{ui.shelfLegend}</p>
      </div>

      <div className="bookcase__shelves">
        {rows.map((rowEntries, row) => (
          <ul key={row} className="shelf__books" dir="ltr">
            {rowEntries.map((entry, localIdx) => {
              const globalIdx = row * BOOKS_PER_SHELF + localIdx
              const color     = bookColor(entry.colorIndex)
              const catLabel  = ui.skillCategories[entry.skill.category]

              return (
                <motion.li
                  key={entry.skill.id}
                  className="book"
                  style={{
                    ['--h' as string]: `${76 + entry.skill.level * 16}px`,
                    ['--c' as string]: color,
                  }}
                  title={`${entry.skill.name} · ${catLabel}`}
                  initial={{ opacity: 0, y: 12, rotate: -2 }}
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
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