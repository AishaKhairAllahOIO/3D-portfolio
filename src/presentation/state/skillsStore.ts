import { create } from 'zustand'
import type { Skill, SkillGroup } from '@/domain'
import { BOOK_COLORS } from '../scene/palette'

export interface SkillEntry {
  skill: Skill
  
  colorIndex: number
}

interface SkillsState {
  

  entries: SkillEntry[]
  
  original: SkillEntry[]
  
  init: (groups: readonly SkillGroup[]) => void
  
  move: (from: number, to: number) => void
  
  sortByCategory: () => void
  
  reset: () => void
}

export const useSkillsStore = create<SkillsState>((set, get) => ({
  entries: [],
  original: [],

  init(groups) {
    if (get().entries.length > 0) return          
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
      
      const sorted = [...s.original]                
      return { entries: sorted }
    })
  },

  reset() {
    set((s) => ({ entries: [...s.original] }))
  },
}))


export const bookColor = (colorIndex: number) =>
  BOOK_COLORS[colorIndex % BOOK_COLORS.length] ?? '#e8b4b8'
