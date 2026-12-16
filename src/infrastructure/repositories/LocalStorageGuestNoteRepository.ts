import { ACCENTS, type GuestNote } from '@/domain'
import type { GuestNoteRepository } from '@/application'

const KEY = 'cozy-desk-guest-notes-v2'
const MAX_KEPT = 200

const isNote = (x: unknown): x is GuestNote => {
  const n = x as GuestNote
  return (
    !!n &&
    typeof n.id === 'string' &&
    typeof n.author === 'string' &&
    typeof n.message === 'string' &&
    typeof n.createdAt === 'number' &&
    (ACCENTS as readonly string[]).includes(n.accent)
  )
}

/**
 * Keeps notes in this browser's localStorage. Good for a demo: a visitor sees the wall
 * and their own notes, but notes are NOT shared between visitors. For a shared wall,
 * implement `GuestNoteRepository` against a real backend.
 */
export class LocalStorageGuestNoteRepository implements GuestNoteRepository {
  constructor(private readonly seed: readonly GuestNote[] = []) {}

  async list(): Promise<readonly GuestNote[]> {
    return this.read()
  }

  async add(note: GuestNote): Promise<void> {
    const next = [note, ...this.read()].slice(0, MAX_KEPT)
    try {
      localStorage.setItem(KEY, JSON.stringify(next))
    } catch {
      // storage full or blocked: the note still shows for this visit
    }
  }

  private read(): GuestNote[] {
    try {
      const raw = localStorage.getItem(KEY)
      if (raw === null) return [...this.seed]
      const data: unknown = JSON.parse(raw)
      return Array.isArray(data) ? data.filter(isNote) : [...this.seed]
    } catch {
      return [...this.seed]
    }
  }
}
