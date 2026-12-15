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

/** The notes currently on the wall. Shared by the form (outside the canvas) and the wall (inside it). */
export const useNotesStore = create<NotesState>((set) => ({
  notes: [],
  freshId: null,
  setNotes: (notes) => set({ notes }),
  stick: (note) => set((s) => ({ notes: [note, ...s.notes.filter((n) => n.id !== note.id)], freshId: note.id })),
}))
