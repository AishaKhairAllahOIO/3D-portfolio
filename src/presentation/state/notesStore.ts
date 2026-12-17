import { create } from 'zustand'
import type { GuestNote } from '@/domain'

interface NotesState {
  /** Newest first. */
  notes: readonly GuestNote[]
  /** The note that was just stuck on the wall, so the wall can animate it. */
  freshId: string | null
  setNotes: (notes: readonly GuestNote[]) => void
  stick: (note: GuestNote) => void
}

const sameNote = (a: GuestNote, b: GuestNote) =>
  a.id === b.id && a.createdAt === b.createdAt && a.author === b.author && a.message === b.message && a.accent === b.accent

const sameNotes = (a: readonly GuestNote[], b: readonly GuestNote[]) =>
  a.length === b.length && a.every((n, i) => sameNote(n, b[i]))

/**
 * The notes currently on the wall. Shared by the form (outside the canvas) and the wall (inside it).
 * `setNotes` swallows refreshes that did not actually change anything, so periodic background
 * reloads never rebuild note textures or flicker the wall.
 */
export const useNotesStore = create<NotesState>((set, get) => ({
  notes: [],
  freshId: null,
  setNotes: (notes) => {
    const prev = get().notes
    if (sameNotes(prev, notes)) return
    const prevIds = new Set(prev.map((n) => n.id))
    const landed = notes.find((n) => !prevIds.has(n.id)) // newest-first, so the newest arrival
    set(landed ? { notes, freshId: landed.id } : { notes })
  },
  stick: (note) => set((s) => ({ notes: [note, ...s.notes.filter((n) => n.id !== note.id)], freshId: note.id })),
}))
