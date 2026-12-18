import { create } from 'zustand'
import type { Skill, SkillGroup } from '@/domain'
import { BOOK_COLORS } from '../scene/palette'

export interface SkillEntry {
  skill: Skill
  /** Display color — stable index into BOOK_COLORS */
  colorIndex: number
}

interface SkillsState {
  /** Flat ordered list of all skills — the single source of truth for both
   *  the 3D bookshelf and the panel. Empty until init() is called. */
  entries: SkillEntry[]
  /** Original order, used by reset and sort-by-category. */
  original: SkillEntry[]
  /** Initialise once from portfolio data (idempotent — skips if already set). */
  init: (groups: readonly SkillGroup[]) => void
  /** Reorder: move skill at `from` index to `to` index. */
  move: (from: number, to: number) => void
  /** Sort all entries by category (original grouping order). */
  sortByCategory: () => void
  /** Restore the original order from portfolio data. */
  reset: () => void
}

export const useSkillsStore = create<SkillsState>((set, get) => ({
  entries: [],
  original: [],

  init(groups) {
    if (get().entries.length > 0) return          // already initialised
    let colorIndex = 0
    const entries: SkillEntry[] = groups.flatMap((g) =>
      g.skills.map((skill) => ({ skill, colorIndex: colorIndex++ })),
    )
    set({ entries, original: entries })
  },

  move(from, to) {
    set((s) => {
      if (from === to) return s
      const next = [...s.entries]
      const [item] = next.splice(from, 1)
      next.splice(to, 0, item!)
      return { entries: next }
    })
  },

  sortByCategory() {
    set((s) => {
      // Preserve current relative order within each category
      const sorted = [...s.original]                // original already grouped by category
      return { entries: sorted }
    })
  },

  reset() {
    set((s) => ({ entries: [...s.original] }))
  },
}))

/** Stable color for a given colorIndex. */
export const bookColor = (colorIndex: number) =>
  BOOK_COLORS[colorIndex % BOOK_COLORS.length] ?? '#e8b4b8'
