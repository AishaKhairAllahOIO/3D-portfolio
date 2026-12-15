import type { GuestNote } from '@/domain'
import type { GuestNoteRepository } from '../ports/GuestNoteRepository'

/** All notes on the wall, newest first. */
export class ListGuestNotes {
  constructor(private readonly repository: GuestNoteRepository) {}

  async execute(): Promise<GuestNote[]> {
    const notes = await this.repository.list()
    return [...notes].sort((a, b) => b.createdAt - a.createdAt)
  }
}
