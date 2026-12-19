import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import type { Portfolio, SkillGroup } from '@/domain'
import { useUseCases } from '../di/UseCasesContext'

interface PortfolioState {
  portfolio: Portfolio
  skillGroups: SkillGroup[]
  loading: boolean
}

const Ctx = createContext<PortfolioState | null>(null)



export function PortfolioProvider({ children }: { children: ReactNode }) {
  const { getPortfolio, getSkillGroups } = useUseCases()
  const [state, setState] = useState<Omit<PortfolioState, 'loading'> | null>(null)
  const [error, setError] = useState<Error | null>(null)

  useEffect(() => {
    let cancelled = false
    Promise.all([getPortfolio.execute(), getSkillGroups.execute()])
      .then(([portfolio, skillGroups]) => {
        if (!cancelled) {
          setState({ portfolio, skillGroups })
          window.dispatchEvent(new Event('aisha-app-ready'))
        }
      })
      .catch((e: unknown) => { if (!cancelled) setError(e instanceof Error ? e : new Error(String(e))) })
    return () => { cancelled = true }
  }, [getPortfolio, getSkillGroups])

  if (error) throw error

  
  
  return (
    <Ctx.Provider value={state ? { ...state, loading: false } : { portfolio: EMPTY_PORTFOLIO, skillGroups: [], loading: true }}>
      {children}
    </Ctx.Provider>
  )
}

export function usePortfolio(): PortfolioState {
  const value = useContext(Ctx)
  if (!value) throw new Error('usePortfolio must be used inside <PortfolioProvider>')
  return value
}



const EMPTY_PORTFOLIO: Portfolio = {
  profile:    { name: { ar: '', en: '' }, role: { ar: '', en: '' }, tagline: { ar: '', en: '' } },
  about:      { paragraphs: [] },
  projects:   [],
  skills:     [],
  experience: [],
  contacts:   [],
  agenda:     [],
}
