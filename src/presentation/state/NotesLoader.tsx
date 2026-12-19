import { useEffect } from 'react'
import { useUseCases } from '../di/UseCasesContext'
import { useNotesStore } from './notesStore'

const REFRESH_MS = 30_000


export function NotesLoader() {
  const { listGuestNotes } = useUseCases()
  const setNotes = useNotesStore((s) => s.setNotes)

  useEffect(() => {
    let cancelled = false
    let inFlight = false
    const load = () => {
      if (inFlight) return 
      inFlight = true
      listGuestNotes
        .execute()
        .then((notes) => !cancelled && setNotes(notes))
        .catch(() => undefined) 
        .finally(() => {
          inFlight = false
        })
    }

    load()
    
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
