import { useLocale } from '../../hooks/useLocale'

interface Memory {
  image: string
  group: 'community' | 'training'
  title: { ar: string; en: string }
  caption: { ar: string; en: string }
}

const MEMORIES: readonly Memory[] = [
  {
    image: '1.webp',
    group: 'community',
    title: { ar: 'مجتمع سند للشباب', en: 'Sanad Youth community' },
    caption: { ar: 'خبرات اجتمعت في رحلة التعلّم والعمل المشترك.', en: 'A community brought together by learning and collaboration.' },
  },
  {
    image: '2.webp',
    group: 'community',
    title: { ar: 'جلسة عمل وتعلّم', en: 'A day of coding and learning' },
    caption: { ar: 'وقت للمناقشة والعمل على مشاريع الويب.', en: 'Time spent discussing ideas and building web projects.' },
  },
  {
    image: '3.webp',
    group: 'community',
    title: { ar: 'شغف التعلّم والعمل', en: 'Passion for learning and creating' },
    caption: { ar: 'لحظات حماس وشغف.', en: 'Moments filled with excitement and passion.' },
  },
  {
    image: 'badge.webp',
    group: 'training',
    title: { ar: 'شارة مطوّرة واجهات أمامية', en: 'Frontend Developer badge' },
    caption: { ar: 'تصميم تذكاري لاهتمامي بتطوير الواجهات الأمامية.', en: 'A personal keepsake celebrating my interest in frontend development.' },
  },
  {
    image: 'gitgithub.webp',
    group: 'training',
    title: { ar: 'ورشة Git وGitHub', en: 'Git & GitHub Workshop' },
    caption: { ar: 'شهادة إتمام الورشة، أغسطس 2025.', en: 'Workshop completion certificate, August 2025.' },
  },
  {
    image: 'python.webp',
    group: 'training',
    title: { ar: 'Python Basic', en: 'Python (Basic)' },
    caption: { ar: 'شهادة HackerRank، أبريل 2026.', en: 'HackerRank certificate, April 2026.' },
  },
  {
    image: 'project-indiv.webp',
    group: 'training',
    title: { ar: 'عرض مشاريع التخرّج', en: 'Graduation projects showcase' },
    caption: { ar: 'لحظة من تقييم المشروع ومهارات العرض.', en: 'A snapshot from the project and presentation evaluation.' },
  },
  {
    image: 'sanad-front.webp',
    group: 'training',
    title: { ar: 'تدريب Front-End Development', en: 'Front-End Development training' },
    caption: { ar: 'شهادة إتمام مسار تدريبي لمدة 120 ساعة مع سند للشباب.', en: 'Certificate for completing Sanad Youth’s 120-hour training track.' },
  },
  {
    image: 'sql.webp',
    group: 'training',
    title: { ar: 'ورشة تصميم قواعد البيانات', en: 'Database Design Workshop' },
    caption: { ar: 'شهادة ورشة Design Your First Database، أغسطس 2025.', en: 'Design Your First Database workshop certificate, August 2025.' },
  },
]

export function MemoryPanel() {
  const { locale, dir } = useLocale()
  const groups = [
    { id: 'community', ar: 'ذكريات المجتمع', en: 'Community memories' },
    { id: 'training', ar: 'التدريبات والشهادات', en: 'Training & certificates' },
  ] as const

  return (
    <div className="memory-wall" dir={dir}>
      <header className="memory-wall__intro">
        <h2 lang={locale}>
          {locale === 'ar' ? 'لحظات من رحلتي' : 'Moments from my journey'}
        </h2>
      </header>
      <div className="memory-wall__gallery">
        {groups.map((group) => {
          const memories = MEMORIES.filter((memory) => memory.group === group.id)
          const rows = Array.from({ length: Math.ceil(memories.length / 3) }, (_, index) =>
            memories.slice(index * 3, index * 3 + 3),
          )
          return (
            <section className="memory-wall__section" key={group.id} aria-labelledby={`memory-${group.id}`}>
              <header className="memory-wall__section-head">
                <span aria-hidden="true">{group.id === 'community' ? '01' : '02'}</span>
                <h3 id={`memory-${group.id}`} lang={locale}>{locale === 'ar' ? group.ar : group.en}</h3>
              </header>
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
                          loading="eager"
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
            </section>
          )
        })}
      </div>
    </div>
  )
}
