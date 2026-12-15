import type { Portfolio } from '@/domain'
import type { PortfolioRepository } from '../ports/PortfolioRepository'

export class GetPortfolio {
  constructor(private readonly repository: PortfolioRepository) {}

  execute(): Promise<Portfolio> {
    return this.repository.get()
  }
}
