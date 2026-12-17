import { AddGuestNote, GetPortfolio, GetSkillGroups, GetUpcomingAgenda, ListGuestNotes } from '@/application'
import {
  JsonBinGuestNoteRepository,
  LocalStorageGuestNoteRepository,
  StaticPortfolioRepository,
  guestNotesSeed,
  portfolioData,
} from '@/infrastructure'
import type { UseCases } from '@/presentation/di/UseCasesContext'

/** Composition root: the only place that knows which concrete classes are used. */
export function createUseCases(): UseCases {
  const repository = new StaticPortfolioRepository(portfolioData)

  // Shared wall: when the JSONBin env vars exist, every visitor reads/writes the
  // same bin and notes show up for everybody. Without them (local dev, no .env.local
  // yet) we fall back to this-browser-only localStorage so the site never breaks.
  const binId = import.meta.env.VITE_JSONBIN_BIN_ID as string | undefined
  const apiKey = import.meta.env.VITE_JSONBIN_KEY as string | undefined
  const notes =
    binId && apiKey
      ? new JsonBinGuestNoteRepository(binId, apiKey, guestNotesSeed)
      : new LocalStorageGuestNoteRepository(guestNotesSeed)

  return {
    getPortfolio: new GetPortfolio(repository),
    getSkillGroups: new GetSkillGroups(repository),
    getUpcomingAgenda: new GetUpcomingAgenda(repository),
    listGuestNotes: new ListGuestNotes(notes),
    addGuestNote: new AddGuestNote(notes),
  }
}
