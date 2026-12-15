import { SKILL_CATEGORIES, type SkillGroup } from '@/domain'
import type { PortfolioRepository } from '../ports/PortfolioRepository'

/** Skills grouped by category (in a fixed order), strongest first. Empty groups are dropped. */
export class GetSkillGroups {
  constructor(private readonly repository: PortfolioRepository) {}

  async execute(): Promise<SkillGroup[]> {
    const { skills } = await this.repository.get()
    return SKILL_CATEGORIES.map((category) => ({
      category,
      skills: skills.filter((s) => s.category === category).sort((a, b) => b.level - a.level),
    })).filter((group) => group.skills.length > 0)
  }
}
