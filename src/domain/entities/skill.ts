export const SKILL_CATEGORIES = ['frontend', 'three', 'design', 'tools'] as const
export type SkillCategory = (typeof SKILL_CATEGORIES)[number]

export interface Skill {
  readonly id: string
  readonly name: string
  readonly category: SkillCategory
  /** 1 (learning) .. 5 (confident) */
  readonly level: 1 | 2 | 3 | 4 | 5
}

export interface SkillGroup {
  readonly category: SkillCategory
  readonly skills: readonly Skill[]
}
