import { useLocale } from '../../hooks/useLocale'
import { usePortfolio } from '../../state/PortfolioContext'

const COPY = {
  ar: {
    hours: 'ساعة تدريب',
    role: 'الدور',
    period: 'الفترة',
    trainingTitle: 'عن التدريب',
    volunteeringTitle: 'خبرة تطوعية',
    volunteeringCaption: 'مشاركة في مجتمع الذكاء الاصطناعي السوري (SAIC)',
    training:
      'تدريب عملي مكثّف على تطوير الواجهات الأمامية، أُنجز بالشراكة مع صندوق عبد العزيز الغرير لتعليم اللاجئين وGlocalShift.',
  },
  en: {
    hours: 'training hours',
    role: 'Role',
    period: 'Period',
    trainingTitle: 'About',
    volunteeringTitle: 'Volunteering Experience',
    volunteeringCaption: 'Participation in the Syrian Artificial Intelligence Community (SAIC)',
    training:
      'Intensive practical Frontend Development training, completed in partnership with the Abdul Aziz Al Ghurair Refugee Education Fund and GlocalShift.',
  },
} as const

function localizedPeriod(period: string, locale: 'ar' | 'en') {
  if (locale === 'en') return period
  return period
    .replace('Sep', 'سبتمبر')
    .replace('Dec', 'ديسمبر')
    .replace('Jan', 'يناير')
    .replace('Feb', 'فبراير')
    .replace('Mar', 'مارس')
    .replace('Apr', 'أبريل')
    .replace('May', 'مايو')
    .replace('Jun', 'يونيو')
    .replace('Jul', 'يوليو')
    .replace('Aug', 'أغسطس')
    .replace('Oct', 'أكتوبر')
    .replace('Nov', 'نوفمبر')
}

export function ExperiencePanel() {
  const { portfolio } = usePortfolio()
  const { locale, dir, t } = useLocale()
  const copy = COPY[locale]

  return (
    <div className="exp" dir={dir}>
      {portfolio.experience.map((item) => (
        <div className="exp__card" key={item.id}>

          {/* ── header strip ── */}
          <div className="exp__org">{t(item.organization)}</div>

          {/* ── hours hero ── */}
          <div className="exp__hero">
            <span className="exp__hero-num">{item.hours}</span>
            <span className="exp__hero-label">{copy.hours}</span>
          </div>

          {/* ── meta rows ── */}
          <dl className="exp__meta">
            <div className="exp__meta-row">
              <dt>{copy.role}</dt>
              <dd>{t(item.role)}</dd>
            </div>
            <div className="exp__meta-row">
              <dt>{copy.period}</dt>
              <dd>{localizedPeriod(item.period, locale)}</dd>
            </div>
          </dl>

          {/* ── hour dots ── */}
          <div className="exp__dots" role="img" aria-label={`${item.hours} ${copy.hours}`}>
            {Array.from({ length: item.hours }, (_, i) => (
              <span className="exp__dot" key={i} />
            ))}
          </div>

          {/* ── about ── */}
          <div className="exp__about">
            <p className="exp__about-title">{copy.trainingTitle}</p>
            <p className="exp__about-body">{locale === 'ar' ? t(portfolio.experience[0]?.description ?? { ar: copy.training, en: copy.training }) : copy.training}</p>
          </div>

        </div>
      ))}
      <section className="exp__media-card" aria-labelledby="experience-volunteering-title">
        <div className="exp__media-head">
          <h3 id="experience-volunteering-title">{copy.volunteeringTitle}</h3>
        </div>
        <figure className="exp__media">
          <img
            src={`${import.meta.env.BASE_URL}1.webp`}
            alt={copy.volunteeringCaption}
            loading="lazy"
          />
          <figcaption>{copy.volunteeringCaption}</figcaption>
        </figure>
      </section>
    </div>
  )
}
