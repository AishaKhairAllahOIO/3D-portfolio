import { PlantIcon } from '@phosphor-icons/react'
import { motion } from 'motion/react'
import { useLocale } from '../../hooks/useLocale'
import { usePortfolio } from '../../state/PortfolioContext'
import { BOOK_COLORS } from '../../scene/palette'

const BOOKS_PER_SHELF = 8

/** Skills arranged as short, category-labelled shelves of books. */
export function SkillsPanel() {
  const { skillGroups } = usePortfolio()
  const { ui } = useLocale()
  let colorIndex = 0

  return (
    <div className="bookcase">
      <p className="muted bookcase__legend">{ui.shelfLegend}</p>
      {skillGroups.map((group) => (
        <section key={group.category} className="shelf">
          <h3>{ui.skillCategories[group.category]}</h3>
          {Array.from({ length: Math.ceil(group.skills.length / BOOKS_PER_SHELF) }, (_, row) => {
            const books = group.skills.slice(row * BOOKS_PER_SHELF, (row + 1) * BOOKS_PER_SHELF)
            return (
              <ul className="shelf__books" dir="ltr" key={row}>
                {books.map((skill, index) => {
                  const color = BOOK_COLORS[colorIndex++ % BOOK_COLORS.length]
                  return (
                    <motion.li
                      key={skill.id}
                      className="book"
                      style={{ ['--h' as string]: `${76 + skill.level * 16}px`, ['--c' as string]: color }}
                      title={skill.name}
                      initial={{ opacity: 0, y: 16, rotate: -3 }}
                      animate={{ opacity: 1, y: 0, rotate: 0 }}
                      transition={{ type: 'spring', stiffness: 220, damping: 20, delay: index * 0.025 }}
                      whileHover={{ y: -7 }}
                    >
                      <span>{skill.name}</span>
                    </motion.li>
                  )
                })}
                {row === Math.ceil(group.skills.length / BOOKS_PER_SHELF) - 1 && (
                  <li className="shelf__decor" aria-hidden>
                    <PlantIcon size={28} weight="duotone" />
                  </li>
                )}
              </ul>
            )
          })}
        </section>
      ))}
    </div>
  )
}
