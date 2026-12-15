import { checkNoteDraft, type GuestNote, type GuestNoteDraft, type NoteProblem } from '@/domain'
import type { GuestNoteRepository } from '../ports/GuestNoteRepository'

/** Thrown when a draft cannot become a note. `problem` says why. */
export class InvalidNoteError extends Error {
  constructor(readonly problem: NoteProblem) {
    super(`Invalid note: ${problem}`)
  }
}

/** Validates what the visitor wrote, turns it into a note and stores it. */
export class AddGuestNote {
  constructor(
    private readonly repository: GuestNoteRepository,
    private readonly now: () => number = () => Date.now(),
    private readonly newId: () => string = () => `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`,
  ) {}

  async execute(draft: GuestNoteDraft): Promise<GuestNote> {
    const checked = checkNoteDraft(draft)
    if (!checked.ok) throw new InvalidNoteError(checked.problem)
    const note: GuestNote = { id: this.newId(), createdAt: this.now(), ...checked.value }
    await this.repository.add(note)
    return note
  }
}
