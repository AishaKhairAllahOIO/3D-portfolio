import type { Portfolio } from '@/domain'

export interface PortfolioRepository {
  get(): Promise<Portfolio>
}
