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
    title: { ar: 'خبرات اجتمعت بمكان واحد', en: 'Experiences brought together' },
    caption: { ar: 'ملصق يجمع شركاء ومبادرات التعلّم والعمل الحر.', en: 'A poster bringing together partners and learning and freelancing initiatives.' },
  },
  {
    image: '2.webp',
    group: 'community',
    title: { ar: 'جلسة عمل برمجية', en: 'A coding work session' },
    caption: { ar: 'من مكان التعلم إلى الشاشة ولحظات الجلسة نفسها.', en: 'From the learning space to the screen during the session.' },
  },
  {
    image: '3.webp',
    group: 'community',
    title: { ar: 'ذكرى من مسار التعلّم', en: 'A learning journey keepsake' },
    caption: { ar: 'بطاقة تعريفية وملصق Upgrade على معدات ومكان العمل.', en: 'An identity card and Upgrade artwork on the workspace equipment.' },
  },
  {
    image: '4.webp',
    group: 'community',
    title: { ar: 'مشروع روبوتيك وتطوير برمجي', en: 'Robotics and software project' },
    caption: { ar: 'أجهزة ولابتوبات ومكونات مشروع تعمل معًا ضمن جلسة التطبيق.', en: 'Devices, laptops and project components together in a hands-on session.' },
  },
  {
    image: '5.webp',
    group: 'community',
    title: { ar: 'تجربة تعليمية عملية', en: 'A hands-on learning experience' },
    caption: { ar: 'مكونات إلكترونية ولوحات عمل ضمن نشاط عملي جماعي.', en: 'Electronic components and work boards during a group activity.' },
  },
  {
    image: '6.webp',
    group: 'community',
    title: { ar: 'شخصية تعليمية صغيرة', en: 'A small learning character' },
    caption: { ar: 'تفصيل صغير من بيئة تجربة الروبوتيك والتعليم العملي.', en: 'A small detail from the robotics and hands-on learning setup.' },
  },
  {
    image: '7.webp',
    group: 'community',
    title: { ar: 'بوستر Freelancers Hub', en: 'Freelancers Hub poster' },
    caption: { ar: 'هوية بصريّة من مبادرة العمل الحر والتطوير إلى المستوى التالي.', en: 'A visual from the freelancing initiative and moving to the next level.' },
  },
  {
    image: '8.webp',
    group: 'community',
    title: { ar: 'شركاء مسار التعلّم', en: 'Learning journey partners' },
    caption: { ar: 'لافتة تجمع سند للشباب وشركاء مبادرات التطوير والعمل الحر.', en: 'A banner featuring Sanad Youth and partners in development and freelancing initiatives.' },
  },
  {
    image: '9.webp',
    group: 'community',
    title: { ar: 'مبنى Digit', en: 'Digit building' },
    caption: { ar: 'من موقع أو بيئة مرتبطة بمبادرات التدريب والتعلّم.', en: 'A location connected to training and learning initiatives.' },
  },
  {
    image: '10.webp',
    group: 'training',
    title: { ar: 'شهادة حضور Spike Prime', en: 'Spike Prime attendance certificate' },
    caption: { ar: 'شهادة حضور دورة Spike Prime من الجمعية السورية للبحث والنشر العلمي.', en: 'A Spike Prime attendance certificate from the Syrian Research and Publication Society.' },
  },
  {
    image: '11.webp',
    group: 'training',
    title: { ar: 'Python (Basic)', en: 'Python (Basic)' },
    caption: { ar: 'شهادة HackerRank في أساسيات Python، حصلت عليها في 29 أبريل 2026.', en: 'HackerRank Python (Basic) certificate earned on April 29, 2026.' },
  },
  {
    image: '12.webp',
    group: 'training',
    title: { ar: 'ورشة Git وGitHub', en: 'Git & GitHub Workshop' },
    caption: { ar: 'شهادة إتمام برنامج Git وGitHub من Qafza Tech، 18 أغسطس 2025.', en: 'Git & GitHub course certificate from Qafza Tech, August 18, 2025.' },
  },
  {
    image: '13.webp',
    group: 'training',
    title: { ar: 'ورشة تصميم قواعد البيانات', en: 'Database Design Workshop' },
    caption: { ar: 'شهادة إتمام ورشة Design Your First Database من Qafza Tech، 29 أغسطس 2025.', en: 'Design Your First Database workshop certificate from Qafza Tech, August 29, 2025.' },
  },
  {
    image: '14.webp',
    group: 'training',
    title: { ar: 'بطاقة مطوّرة واجهات أمامية', en: 'Front-End Developer badge' },
    caption: { ar: 'بطاقة هوية من مسار ومبادرات تطوير الواجهات الأمامية.', en: 'An identity badge from the front-end development track and initiatives.' },
  },
  {
    image: '15.webp',
    group: 'training',
    title: { ar: 'شهادة تدريب Front-End لمدة 120 ساعة', en: '120-hour Front-End training certificate' },
    caption: { ar: 'شهادة إتمام مسار Front-End Development ضمن مشروع Freelancers Hub بالشراكة مع صندوق عبد العزيز الغرير.', en: 'Certificate for completing the 120-hour Front-End Development track through Freelancers Hub in partnership with the Abdul Aziz Al Ghurair Refugee Education Fund.' },
  },
  {
    image: '16.webp',
    group: 'training',
    title: { ar: 'نتائج مشروع التخرج', en: 'Graduation project results' },
    caption: { ar: 'ملخص تقييم مشروع التخرج في مهارات العرض وتجربة المستخدم.', en: 'A summary of the graduation project evaluation for presentation skills and user experience.' },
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
