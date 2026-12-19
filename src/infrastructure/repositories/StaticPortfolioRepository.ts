import type { Portfolio } from '@/domain'
import type { PortfolioRepository } from '@/application'






export class StaticPortfolioRepository implements PortfolioRepository {
  constructor(private readonly data: Portfolio) {}

  async get(): Promise<Portfolio> {
    return this.data
  }
}
