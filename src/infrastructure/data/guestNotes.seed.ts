import type { GuestNote } from '@/domain'

const DAY = 86_400_000
const base = 1_767_000_000_000

/**
 * Sample notes so the wall is not empty on the first visit.
 * Replace them with your own, or delete them all (set the array to []).
 */
export const guestNotesSeed: readonly GuestNote[] = [
  { id: 'seed-3', author: 'لين', message: 'شغل مرتّب ونظيف، بالتوفيق دايماً.', accent: 'mint', createdAt: base - 2 * DAY },
]
