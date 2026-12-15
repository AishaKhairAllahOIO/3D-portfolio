import type { AgendaItem } from '@/domain'
import type { PortfolioRepository } from '../ports/PortfolioRepository'

/** Agenda entries from `today` on (YYYY-MM-DD), soonest first. */
export class GetUpcomingAgenda {
  constructor(private readonly repository: PortfolioRepository) {}

  async execute(today: string): Promise<AgendaItem[]> {
    const { agenda } = await this.repository.get()
    return agenda.filter((a) => a.date >= today).sort((a, b) => a.date.localeCompare(b.date))
  }
}
