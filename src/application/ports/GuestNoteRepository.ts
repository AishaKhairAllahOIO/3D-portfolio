import type { GuestNote } from '@/domain'

/**
 * Port: where guest notes are kept. Today they live in the visitor's own browser.
 * To make the wall shared by everyone, write another class that implements this
 * (Firebase, Supabase, your own API...) and swap it in `app/container.ts`.
 */
export interface GuestNoteRepository {
  list(): Promise<readonly GuestNote[]>
  add(note: GuestNote): Promise<void>
}
