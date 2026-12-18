import type { Accent } from '../value-objects/accent'

export const NOTE_LIMITS = { author: 24, message: 160 } as const

export interface GuestNote {
  readonly id: string
  readonly author: string
  readonly message: string
  readonly accent: Accent
  readonly createdAt: number
}

export interface GuestNoteDraft {
  readonly author: string
  readonly message: string
  readonly accent: Accent
}

export type NoteProblem = 'empty' | 'too-long'

export function checkNoteDraft(draft: GuestNoteDraft): { ok: true; value: GuestNoteDraft } | { ok: false; problem: NoteProblem } {
  const message = draft.message.replace(/\s+/g, ' ').trim()
  const author = draft.author.replace(/\s+/g, ' ').trim()
  if (!message) return { ok: false, problem: 'empty' }
  if (message.length > NOTE_LIMITS.message || author.length > NOTE_LIMITS.author) return { ok: false, problem: 'too-long' }
  return { ok: true, value: { author, message, accent: draft.accent } }
}
