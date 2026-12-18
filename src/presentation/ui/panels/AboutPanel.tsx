import { useLocale } from '../../hooks/useLocale'
import { usePortfolio } from '../../state/PortfolioContext'

/* Rose SVG stamp illustration */
function RoseStamp() {
  return (
    <div className="about__stamp" aria-hidden="true">
      <svg viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg" className="about__stamp-rose">
        {/* leaves */}
        <ellipse cx="22" cy="52" rx="10" ry="5" fill="#b9cdb3" transform="rotate(-30 22 52)" />
        <ellipse cx="50" cy="52" rx="10" ry="5" fill="#b9cdb3" transform="rotate(30 50 52)" />
        {/* stem */}
        <path d="M36 56 Q34 48 36 38" stroke="#8aaa84" strokeWidth="2" strokeLinecap="round" fill="none" />
        {/* outer petals */}
        <ellipse cx="36" cy="30" rx="10" ry="7" fill="#e8b4b8" transform="rotate(0 36 30)" />
        <ellipse cx="36" cy="30" rx="10" ry="7" fill="#e8b4b8" transform="rotate(60 36 30)" />
        <ellipse cx="36" cy="30" rx="10" ry="7" fill="#e8b4b8" transform="rotate(120 36 30)" />
        {/* inner petals */}
        <ellipse cx="36" cy="30" rx="7" ry="5" fill="#d4818a" transform="rotate(30 36 30)" />
        <ellipse cx="36" cy="30" rx="7" ry="5" fill="#d4818a" transform="rotate(90 36 30)" />
        <ellipse cx="36" cy="30" rx="7" ry="5" fill="#d4818a" transform="rotate(150 36 30)" />
        {/* center */}
        <circle cx="36" cy="30" r="5" fill="#b5546b" />
        <circle cx="36" cy="30" r="2.5" fill="#e8b4b8" opacity="0.6" />
      </svg>
    </div>
  )
}

export function AboutPanel() {
  const { portfolio } = usePortfolio()
  const { t, locale } = useLocale()
  const { about, profile } = portfolio

  const chips =
    locale === 'ar'
      ? ['دمشق', 'طالبة هندسة ذكاء اصطناعي', 'مطوّرة واجهات أمامية']
      : ['Damascus', 'AI Engineering student', 'Frontend developer']

  return (
    <div className="about">
      <div className="about__envelope">
        {/* airmail border drawn with CSS */}
        <div className="about__airmail-border" aria-hidden="true" />

        <div className="about__envelope-body">
          {/* top row: eyebrow + stamp */}
          <div className="about__envelope-top">
            <span className="about__eyebrow">
              {locale === 'ar' ? 'حكايتي مع الواجهات' : 'A LITTLE STORY IN UI'}
            </span>
            <RoseStamp />
          </div>

          {/* tagline */}
          <p className="about__tagline">{t(profile.tagline)}</p>

          {/* first paragraph */}
          <p className="about__para">{t(about.paragraphs[0])}</p>

          {/* chips row */}
          <div className="about__divider" aria-hidden="true" />
          <div className="about__chips">
            {chips.map((chip) => (
              <span key={chip} className="about__chip">{chip}</span>
            ))}
          </div>
          <div className="about__divider" aria-hidden="true" />

          {/* remaining paragraphs */}
          {about.paragraphs.slice(1).map((paragraph, index) => (
            <p key={index} className="about__para about__para--secondary">{t(paragraph)}</p>
          ))}
        </div>
      </div>
    </div>
  )
}
