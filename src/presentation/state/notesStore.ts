import { create } from 'zustand'
import type { GuestNote } from '@/domain'

interface NotesState {
  notes: readonly GuestNote[]
  loadFailed: boolean

  freshId: string | null
  setNotes: (notes: readonly GuestNote[]) => void
  setLoadFailed: (failed: boolean) => void
  stick: (note: GuestNote) => void
}

const sameNote = (a: GuestNote, b: GuestNote) =>
  a.id === b.id && a.createdAt === b.createdAt && a.author === b.author && a.message === b.message && a.accent === b.accent

const sameNotes = (a: readonly GuestNote[], b: readonly GuestNote[]) =>
  a.length === b.length && a.every((n, i) => sameNote(n, b[i]))

export const useNotesStore = create<NotesState>((set, get) => ({
  notes: [],
  loadFailed: false,
  freshId: null,
  setNotes: (notes) => {
    const prev = get().notes
    if (sameNotes(prev, notes)) return
    const prevIds = new Set(prev.map((n) => n.id))
    const landed = notes.find((n) => !prevIds.has(n.id))
    set(landed ? { notes, freshId: landed.id } : { notes })
  },
  setLoadFailed: (loadFailed) => set({ loadFailed }),
  stick: (note) => set((s) => ({ notes: [note, ...s.notes.filter((n) => n.id !== note.id)], freshId: note.id })),
}))
