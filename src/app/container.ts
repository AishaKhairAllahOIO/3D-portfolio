import { AddGuestNote, GetPortfolio, GetSkillGroups, GetUpcomingAgenda, ListGuestNotes } from '@/application'
import { LocalStorageGuestNoteRepository, StaticPortfolioRepository, guestNotesSeed, portfolioData } from '@/infrastructure'
import type { UseCases } from '@/presentation/di/UseCasesContext'

/** Composition root: the only place that knows which concrete classes are used. */
export function createUseCases(): UseCases {
  const repository = new StaticPortfolioRepository(portfolioData)
  // swap this line for a backend-backed repository to share the notes wall between visitors
  const notes = new LocalStorageGuestNoteRepository(guestNotesSeed)
  return {
    getPortfolio: new GetPortfolio(repository),
    getSkillGroups: new GetSkillGroups(repository),
    getUpcomingAgenda: new GetUpcomingAgenda(repository),
    listGuestNotes: new ListGuestNotes(notes),
    addGuestNote: new AddGuestNote(notes),
  }
}
