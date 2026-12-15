import { useEffect } from 'react'
import { useUseCases } from '../di/UseCasesContext'
import { useNotesStore } from './notesStore'

/** Loads the notes once through the use case and puts them on the wall. Renders nothing. */
export function NotesLoader() {
  const { listGuestNotes } = useUseCases()
  const setNotes = useNotesStore((s) => s.setNotes)
  useEffect(() => {
    let cancelled = false
    listGuestNotes
      .execute()
      .then((notes) => !cancelled && setNotes(notes))
      .catch(() => undefined) // an empty wall is better than a broken page
    return () => {
      cancelled = true
    }
  }, [listGuestNotes, setNotes])
  return null
}
