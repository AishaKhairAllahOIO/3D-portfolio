import { useEffect } from 'react'
import { useUseCases } from '../di/UseCasesContext'
import { useNotesStore } from './notesStore'

const REFRESH_MS = 30_000

/** Loads the notes through the use case and puts them on the wall. Renders nothing. */
export function NotesLoader() {
  const { listGuestNotes } = useUseCases()
  const setNotes = useNotesStore((s) => s.setNotes)

  useEffect(() => {
    let cancelled = false
    let inFlight = false
    const load = () => {
      if (inFlight) return // don't stack slow requests on top of each other
      inFlight = true
      listGuestNotes
        .execute()
        .then((notes) => !cancelled && setNotes(notes))
        .catch(() => undefined) // an empty wall is better than a broken page
        .finally(() => {
          inFlight = false
        })
    }

    load()
    // keep the wall in sync so notes other visitors stick show up without a reload
    const timer = window.setInterval(load, REFRESH_MS)
    const onFocus = () => document.visibilityState === 'visible' && load()
    document.addEventListener('visibilitychange', onFocus)
    return () => {
      cancelled = true
      window.clearInterval(timer)
      document.removeEventListener('visibilitychange', onFocus)
    }
  }, [listGuestNotes, setNotes])

  return null
}
