import type { Portfolio } from '@/domain'

/** Port: how the application asks for portfolio data. Implemented in infrastructure. */
export interface PortfolioRepository {
  get(): Promise<Portfolio>
}
