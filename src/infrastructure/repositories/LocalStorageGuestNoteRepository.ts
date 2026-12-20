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

export class LocalStorageGuestNoteRepository implements GuestNoteRepository {
  constructor(private readonly seed: readonly GuestNote[] = []) {}

  async list(): Promise<readonly GuestNote[]> {
    return this.read()
  }

  async add(note: GuestNote): Promise<void> {
    const next = [note, ...this.read()].slice(0, MAX_KEPT)
    localStorage.setItem(KEY, JSON.stringify(next))
  }

  private read(): GuestNote[] {
    const raw = localStorage.getItem(KEY)
    if (raw === null) return [...this.seed]
    const data: unknown = JSON.parse(raw)
    if (!Array.isArray(data)) throw new TypeError('Stored guest notes must be an array')
    return data.filter(isNote)
  }
}
