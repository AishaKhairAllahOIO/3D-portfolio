import type { Accent } from '../value-objects/accent'

/** How much a visitor may write. One place, so the form, the wall and the rules agree. */
export const NOTE_LIMITS = { author: 24, message: 160 } as const

/** A sticky note a visitor leaves on the wall. */
export interface GuestNote {
  readonly id: string
  readonly author: string
  readonly message: string
  readonly accent: Accent
  /** Milliseconds since 1970. */
  readonly createdAt: number
}

/** What the visitor typed, before it becomes a note. */
export interface GuestNoteDraft {
  readonly author: string
  readonly message: string
  readonly accent: Accent
}

export type NoteProblem = 'empty' | 'too-long'

/** Cleans a draft and says what is wrong with it, if anything. */
export function checkNoteDraft(draft: GuestNoteDraft): { ok: true; value: GuestNoteDraft } | { ok: false; problem: NoteProblem } {
  const message = draft.message.replace(/\s+/g, ' ').trim()
  const author = draft.author.replace(/\s+/g, ' ').trim()
  if (!message) return { ok: false, problem: 'empty' }
  if (message.length > NOTE_LIMITS.message || author.length > NOTE_LIMITS.author) return { ok: false, problem: 'too-long' }
  return { ok: true, value: { author, message, accent: draft.accent } }
}
