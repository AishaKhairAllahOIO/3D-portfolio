import type { GuestNote } from '@/domain'

const DAY = 86_400_000
const base = 1_767_000_000_000

/**
 * Sample notes so the wall is not empty on the first visit.
 * Replace them with your own, or delete them all (set the array to []).
 */
export const guestNotesSeed: readonly GuestNote[] = [
  { id: 'seed-noor', author: 'نور', message: 'واجهة موقعك مرتبة وسهلة، وكل قسم بيوصل للمعلومة بسرعة.', accent: 'mint', createdAt: base },
  { id: 'seed-shahd', author: 'شهد', message: 'تطبيق Kanbot مفيد لتنظيم مشاريعي، واهتمامك بالتفاصيل واضح حتى في أصغر التفاعلات.', accent: 'lavender', createdAt: base - DAY },
  { id: 'seed-farah', author: 'فرح', message: 'تنسيق Kanz Tools جميل، والتصفح والبحث عن المنتجات سهلان وواضحان.', accent: 'peach', createdAt: base - 2 * DAY },
]
