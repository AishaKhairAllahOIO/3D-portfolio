import type { Portfolio } from '@/domain'
import type { PortfolioRepository } from '@/application'

/**
 * Reads the portfolio from a plain object.
 * To load from an API or a CMS later, write another class that implements
 * PortfolioRepository and swap it in `app/container.ts`. Nothing else changes.
 */
export class StaticPortfolioRepository implements PortfolioRepository {
  constructor(private readonly data: Portfolio) {}

  async get(): Promise<Portfolio> {
    return this.data
  }
}
