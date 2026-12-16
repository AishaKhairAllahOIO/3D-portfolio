import { useLocale } from '../../hooks/useLocale'

interface Memory {
  image: string
  title: { ar: string; en: string }
  caption: { ar: string; en: string }
}

const MEMORIES: readonly Memory[] = [
  {
    image: '1.webp',
    title: { ar: 'مجتمع سند للشباب', en: 'Sanad Youth community' },
    caption: { ar: 'خبرات اجتمعت في رحلة التعلّم والعمل المشترك.', en: 'A community brought together by learning and collaboration.' },
  },
  {
    image: '2.webp',
    title: { ar: 'جلسة عمل وتعلّم', en: 'A day of coding and learning' },
    caption: { ar: 'وقت للمناقشة والعمل على مشاريع الويب.', en: 'Time spent discussing ideas and building web projects.' },
  },
  {
    image: '3.webp',
    title: { ar: 'تقييم مشروع التخرّج', en: 'Graduation project evaluation' },
    caption: { ar: 'تقييم 29 من 30، مع درجات مميزة في تجربة المستخدم والتدفق والعرض.', en: 'Scored 29/30, with strong marks for UX, experience flow, and presentation.' },
  },
  {
    image: 'badge.webp',
    title: { ar: 'شارة مطوّرة واجهات أمامية', en: 'Frontend Developer badge' },
    caption: { ar: 'تصميم تذكاري لاهتمامي بتطوير الواجهات الأمامية.', en: 'A personal keepsake celebrating my interest in frontend development.' },
  },
  {
    image: 'gitgithub.webp',
    title: { ar: 'ورشة Git وGitHub', en: 'Git & GitHub Workshop' },
    caption: { ar: 'شهادة إتمام الورشة، أغسطس 2025.', en: 'Workshop completion certificate, August 2025.' },
  },
  {
    image: 'python.webp',
    title: { ar: 'Python Basic', en: 'Python (Basic)' },
    caption: { ar: 'شهادة HackerRank، أبريل 2026.', en: 'HackerRank certificate, April 2026.' },
  },
  {
    image: 'project-indiv.webp',
    title: { ar: 'عرض مشاريع التخرّج', en: 'Graduation projects showcase' },
    caption: { ar: 'لحظة من تقييم المشروع ومهارات العرض.', en: 'A snapshot from the project and presentation evaluation.' },
  },
  {
    image: 'sanad-front.webp',
    title: { ar: 'تدريب Front-End Development', en: 'Front-End Development training' },
    caption: { ar: 'شهادة إتمام مسار تدريبي لمدة 120 ساعة مع سند للشباب.', en: 'Certificate for completing Sanad Youth’s 120-hour training track.' },
  },
  {
    image: 'sql.webp',
    title: { ar: 'ورشة تصميم قواعد البيانات', en: 'Database Design Workshop' },
    caption: { ar: 'شهادة ورشة Design Your First Database، أغسطس 2025.', en: 'Design Your First Database workshop certificate, August 2025.' },
  },
]

export function MemoryPanel() {
  const { locale, dir } = useLocale()
  const rows = Array.from({ length: Math.ceil(MEMORIES.length / 3) }, (_, index) =>
    MEMORIES.slice(index * 3, index * 3 + 3),
  )

  return (
    <div className="memory-wall" dir={dir}>
      <header className="memory-wall__intro">
        <div>
          <span className="memory-wall__eyebrow">{locale === 'ar' ? 'صندوق الذكريات' : 'A LITTLE MEMORY WALL'}</span>
          <h2>{locale === 'ar' ? 'لحظات وشهادات' : 'Moments & milestones'}</h2>
          <p>
            {locale === 'ar'
              ? 'صور من رحلتي في التعلّم، والتدريب، وإنجازات أعتز بها.'
              : 'Snapshots from my learning journey, training, and milestones I’m proud of.'}
          </p>
        </div>
        <span className="memory-wall__count">{String(MEMORIES.length).padStart(2, '0')}</span>
      </header>
      <div className="memory-wall__gallery">
        {rows.map((row, rowIndex) => (
          <div className="memory-row" key={rowIndex}>
            {row.map((memory, itemIndex) => {
              const tilt = (rowIndex + itemIndex) % 3
              const title = locale === 'ar' ? memory.title.ar : memory.title.en
              const caption = locale === 'ar' ? memory.caption.ar : memory.caption.en
              return (
                <figure className={`memory-card memory-card--tilt-${tilt}`} key={memory.image}>
                  <span className="memory-card__hanger" aria-hidden="true" />
                  <span className="memory-card__pin" aria-hidden="true" />
                  <img
                    className="memory-card__image"
                    src={`${import.meta.env.BASE_URL}${memory.image}`}
                    alt={title}
                    loading="lazy"
                    decoding="async"
                  />
                  <figcaption className="memory-card__caption">
                    <h3>{title}</h3>
                    <p>{caption}</p>
                  </figcaption>
                </figure>
              )
            })}
          </div>
        ))}
      </div>
    </div>
  )
}
