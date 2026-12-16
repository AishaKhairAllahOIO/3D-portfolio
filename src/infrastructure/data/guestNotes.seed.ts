import type { GuestNote } from '@/domain'

const DAY = 86_400_000
const base = 1_767_000_000_000

/**
 * Sample notes so the wall is not empty on the first visit.
 * Replace them with your own, or delete them all (set the array to []).
 */
export const guestNotesSeed: readonly GuestNote[] = [
  { id: 'seed-noor', author: 'نور', message: 'واجهة نظام إدارة المدارس مرتبة، وتكامل React مع Laravel واضح وسلس.', accent: 'mint', createdAt: base },
  { id: 'seed-shahd', author: 'شهد', message: 'دعم العربية والإنجليزية باتجاهي RTL وLTR في المشاريع تفصيل مميز.', accent: 'lavender', createdAt: base - DAY },
  { id: 'seed-farah', author: 'فرح', message: 'مشروع Kanz Tools يقدم تجربة عربية عملية مع سلة تسوق وتتبع للطلبات.', accent: 'peach', createdAt: base - 2 * DAY },
  { id: 'seed-rawan', author: 'روان', message: 'Kanbot يجمع لوحة Kanban ومساعد الذكاء الاصطناعي بطريقة ذكية.', accent: 'butter', createdAt: base - 3 * DAY },
  { id: 'seed-bayan', author: 'بيان', message: 'تطبيق Sakan Go مع Flutter وClean Architecture تجربة مميزة.', accent: 'pink', createdAt: base - 4 * DAY },
]
