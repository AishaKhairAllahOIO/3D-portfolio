import { Flower, Sparkle } from '@phosphor-icons/react'
import { useLocale } from '../../hooks/useLocale'
import { usePortfolio } from '../../state/PortfolioContext'

export function AboutPanel() {
  const { portfolio } = usePortfolio()
  const { t, locale } = useLocale()
  const { about, profile } = portfolio
  return (
    <div className="about">
      <header className="about__intro">
        <span className="about__intro-mark" aria-hidden="true">
          <Flower size={25} weight="duotone" />
          <Sparkle className="about__sparkle" size={15} weight="fill" />
        </span>
        <span className="about__eyebrow">{locale === 'ar' ? 'حكايتي مع الواجهات' : 'A LITTLE STORY IN UI'}</span>
        <p className="about__tagline">{t(profile.tagline)}</p>
      </header>
      <div className="about__story">
        {about.paragraphs.map((paragraph, index) => (
          <p key={index}>{t(paragraph)}</p>
        ))}
      </div>
    </div>
  )
}
