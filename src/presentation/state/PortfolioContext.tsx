import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Portfolio, SkillGroup } from '@/domain'
import { useUseCases } from '../di/UseCasesContext'

interface PortfolioState {
  portfolio: Portfolio
  skillGroups: SkillGroup[]
}

const Ctx = createContext<PortfolioState | null>(null)

/** Loads the portfolio once through the use cases and shares it with the UI. */
export function PortfolioProvider({ children }: { children: ReactNode }) {
  const { getPortfolio, getSkillGroups } = useUseCases()
  const [state, setState] = useState<PortfolioState | null>(null)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    let cancelled = false
    Promise.all([getPortfolio.execute(), getSkillGroups.execute()])
      .then(([portfolio, skillGroups]) => !cancelled && setState({ portfolio, skillGroups }))
      .catch((e: unknown) => !cancelled && setError(e instanceof Error ? e : new Error(String(e))))
    return () => {
      cancelled = true
    }
  }, [getPortfolio, getSkillGroups])

  if (error) throw error
  if (!state) return null
  return <Ctx.Provider value={state}>{children}</Ctx.Provider>
}

export function usePortfolio(): PortfolioState {
  const value = useContext(Ctx)
  if (!value) throw new Error('usePortfolio must be used inside <PortfolioProvider>')
  return value
}
