import { PlantIcon } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { useLocale } from '../../hooks/useLocale'
import { usePortfolio } from '../../state/PortfolioContext'
import { BOOK_COLORS } from '../../scene/palette'

/** Skills as a bookshelf: one shelf per category, one book per skill. */
export function SkillsPanel() {
  const { skillGroups } = usePortfolio()
  const { ui } = useLocale()
  let index = 0
  return (
    <div className="bookcase">
      <p className="muted bookcase__legend">{ui.shelfLegend}</p>
      {skillGroups.map((group, g) => (
        <section key={group.category} className="shelf">
          <h3>{ui.skillCategories[group.category]}</h3>
          <ul className="shelf__books" dir="ltr">
            {group.skills.map((s) => {
              const color = BOOK_COLORS[index++ % BOOK_COLORS.length]
              return (
                <motion.li
                  key={s.id}
                  className="book"
                  style={{ ['--h' as string]: `${70 + s.level * 20}px`, ['--c' as string]: color }}
                  title={`${s.name} · ${ui.level} ${s.level}/5`}
                  initial={{ opacity: 0, y: 24, rotate: -4 }}
                  animate={{ opacity: 1, y: 0, rotate: 0 }}
                  transition={{ type: 'spring', stiffness: 220, damping: 20, delay: g * 0.08 + index * 0.03 }}
                  whileHover={{ y: -8 }}
                >
                  <span>{s.name}</span>
                </motion.li>
              )
            })}
            <li className="shelf__decor" aria-hidden>
              <PlantIcon size={30} weight="duotone" />
            </li>
          </ul>
        </section>
      ))}
    </div>
  )
}
