import type { GuestNote } from '@/domain'

export interface GuestNoteRepository {
  list(): Promise<readonly GuestNote[]>
  add(note: GuestNote): Promise<void>
}
