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
    image: '4.webp',
    group: 'community',
    title: { ar: 'روح الفريق', en: 'Team spirit' },
    caption: { ar: 'لما يجمعك بأناس بنفس الشغف، كل شي يصير أسهل.', en: "When you're surrounded by people who share your passion, everything flows." },
  },
  {
    image: '5.webp',
    group: 'community',
    title: { ar: 'مع الفريق', en: 'With the team' },
    caption: { ar: 'أيام جمعتنا على هدف واحد.', en: 'Days that brought us together around one goal.' },
  },
  {
    image: '6.webp',
    group: 'community',
    title: { ar: 'أفكار صارت مشاريع', en: 'Ideas turning into projects' },
    caption: { ar: 'من نقاش صغير لفكرة نطمح نحققها.', en: 'From a small discussion to an idea worth building.' },
  },
  {
    image: '7.webp',
    group: 'community',
    title: { ar: 'يوم عمل ومتعة', en: 'A day of work and fun' },
    caption: { ar: 'الجد والضحكة سوا.', en: 'Hard work with a smile.' },
  },
  {
    image: '8.webp',
    group: 'community',
    title: { ar: 'تعلّم مشترك', en: 'Learning together' },
    caption: { ar: 'كل جلسة كانت فرصة نتعلم شي جديد.', en: 'Every session was a chance to learn something new.' },
  },
  {
    image: '9.webp',
    group: 'community',
    title: { ar: 'لحظة إنجاز', en: 'A moment of achievement' },
    caption: { ar: 'فرحة نتيجة جهد مشترك.', en: 'The joy of a shared effort paying off.' },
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
  {
    image: 'robotic.webp',
    group: 'training',
    title: { ar: 'ورشة الروبوتيك', en: 'Robotics workshop' },
    caption: { ar: 'لمسة من شغفي بالتقنية والابتكار.', en: 'A glimpse of my love for technology and making.' },
  },
]

export function MemoryPanel() {
  const { locale, dir } = useLocale()

  return (
    <div className="memory-wall" dir={dir}>
      <header className="memory-wall__intro">
        <h2 lang={locale}>
          {locale === 'ar' ? 'لحظات من رحلتي' : 'Moments from my journey'}
        </h2>
      </header>
      <div className="memory-wall__gallery">
        <div className="memory-wall__grid">
          {MEMORIES.map((memory, index) => {
            const title = locale === 'ar' ? memory.title.ar : memory.title.en
            const caption = locale === 'ar' ? memory.caption.ar : memory.caption.en
            return (
              <figure className={`memory-card memory-card--tilt-${index % 3}`} key={memory.image}>
                <img
                  className="memory-card__image"
                  src={`${import.meta.env.BASE_URL}memories/${memory.image}`}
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
      </div>
    </div>
  )
}
