import { useState, type FormEvent } from 'react'
import { PushPinIcon } from '@phosphor-icons/react'
import { AnimatePresence, motion } from 'motion/react'
import { ACCENTS, NOTE_LIMITS, type Accent } from '@/domain'
import { InvalidNoteError } from '@/application'
import { useUseCases } from '../../di/UseCasesContext'
import { useLocale } from '../../hooks/useLocale'
import { useNotesStore } from '../../state/notesStore'
import { ACCENT_HEX } from '../../scene/palette'
import { NotesLoader } from '../../state/NotesLoader'
import { AiTagLoader } from '../AiTag'

export function NotesPanel() {
  const { addGuestNote } = useUseCases()
  const { ui } = useLocale()
  const notes = useNotesStore((s) => s.notes)
  const loadFailed = useNotesStore((s) => s.loadFailed)
  const stick = useNotesStore((s) => s.stick)
  const [author, setAuthor] = useState('')
  const [message, setMessage] = useState('')
  const [accent, setAccent] = useState<Accent>('pink')
  const [feedback, setFeedback] = useState<{ kind: 'ok' | 'error'; text: string } | null>(null)
  const [busy, setBusy] = useState(false)

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    try {
      const note = await addGuestNote.execute({ author, message, accent })
      stick(note)
      setMessage('')
      setFeedback({ kind: 'ok', text: ui.notes.sent })
    } catch (err) {
      const problem = err instanceof InvalidNoteError ? err.problem : null
      setFeedback({ kind: 'error', text: problem === 'empty' ? ui.notes.empty : problem === 'too-long' ? ui.notes.tooLong : ui.notes.failed })
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
    <NotesLoader />
    <div className="notes">
      <p className="muted">{ui.notes.intro}</p>
      <form className="notes__form" onSubmit={submit}>
        <label>
          <span>{ui.notes.name}</span>
          <input value={author} maxLength={NOTE_LIMITS.author} placeholder={ui.notes.namePlaceholder} onChange={(e) => setAuthor(e.target.value)} autoComplete="nickname" />
        </label>
        <label>
          <span>{ui.notes.message}</span>
          <textarea value={message} maxLength={NOTE_LIMITS.message} rows={4} placeholder={ui.notes.messagePlaceholder} onChange={(e) => setMessage(e.target.value)} />
          <small className="notes__count" dir="ltr">
            {message.length} / {NOTE_LIMITS.message}
          </small>
        </label>
        <div className="notes__colors" role="radiogroup" aria-label={ui.notes.color}>
          {ACCENTS.map((a) => (
            <button
              key={a}
              type="button"
              role="radio"
              aria-checked={a === accent}
              aria-label={a}
              className={a === accent ? 'swatch is-on' : 'swatch'}
              style={{ background: ACCENT_HEX[a] }}
              onClick={() => setAccent(a)}
            />
          ))}
        </div>
        <button className="cta cta--block" type="submit" disabled={busy}>
          <PushPinIcon size={18} weight="fill" aria-hidden /> {ui.notes.submit}
        </button>
        <div className="notes__live" aria-live="polite">
          <AnimatePresence mode="wait">
            {feedback && (
              <motion.p key={feedback.text} className={feedback.kind === 'ok' ? 'notes__msg is-ok' : 'notes__msg is-error'} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                {feedback.text}
              </motion.p>
            )}
          </AnimatePresence>
        </div>
      </form>

      <h3>{ui.notes.latest}</h3>
      {loadFailed && <p className="notes__msg is-error" role="status">{ui.notes.loadFailed}</p>}
      {notes.length === 0 ? (
        <div className="panel__empty">
          <AiTagLoader />
          <p className="muted">{ui.notes.none}</p>
        </div>
      ) : (
        <ul className="notes__list">
          {notes.slice(0, 12).map((n) => (
            <li key={n.id} style={{ background: ACCENT_HEX[n.accent] }}>
              <p dir="auto">{n.message}</p>
              <small dir="auto">{n.author || ui.notes.anonymous}</small>
            </li>
          ))}
        </ul>
      )}
    </div>
    </>
  )
}
