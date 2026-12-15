import { createContext, useContext, type ReactNode } from 'react'
import type { AddGuestNote, GetPortfolio, GetSkillGroups, GetUpcomingAgenda, ListGuestNotes } from '@/application'

/** Everything the UI is allowed to call into the application layer. */
export interface UseCases {
  getPortfolio: GetPortfolio
  getSkillGroups: GetSkillGroups
  getUpcomingAgenda: GetUpcomingAgenda
  listGuestNotes: ListGuestNotes
  addGuestNote: AddGuestNote
}

const Ctx = createContext<UseCases | null>(null)

export function UseCasesProvider({ value, children }: { value: UseCases; children: ReactNode }) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useUseCases(): UseCases {
  const value = useContext(Ctx)
  if (!value) throw new Error('useUseCases must be used inside <UseCasesProvider>')
  return value
}
