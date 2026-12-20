import { useLocale } from '../../hooks/useLocale'
import { usePortfolio } from '../../state/PortfolioContext'

function RichText({ text }: { text: string }) {
  const parts = text.split(/(\*\*[^*]+\*\*)/g)
  return (
    <>
      {parts.map((part, index) =>
        part.startsWith('**') && part.endsWith('**')
          ? <strong key={index}>{part.slice(2, -2)}</strong>
          : <span key={index}>{part}</span>,
      )}
    </>
  )
}

function AvatarStamp() {
  return (
    <div className="about__stamp" aria-hidden="true">
      <img src={`${import.meta.env.BASE_URL}AISHA-Brand-Kit/avatar1.webp`} alt="" loading="lazy" />
    </div>
  )
}

export function AboutPanel() {
  const { portfolio } = usePortfolio()
  const { t, locale } = useLocale()
  const { about, profile } = portfolio

  const chips =
    locale === 'ar'
      ? ['دمشق', 'هندسة ذكاء اصطناعي', 'مطوّرة واجهات']
      : ['Damascus', 'AI Engineering', 'Frontend Developer']

  const chipOffsets = [
    { y: 2,  r: -2 },
    { y: -3, r: 1.5 },
    { y: 3,  r: -1.5 },
  ]

  return (
    <div className="about">
      <div className="about__envelope">
        <div className="about__airmail-border" aria-hidden="true" />

        <div className="about__envelope-body">
          <div className="about__envelope-top">
            <AvatarStamp />
          </div>

          <p className="about__tagline">{t(profile.tagline)}</p>

          <p className="about__para"><RichText text={t(about.paragraphs[0])} /></p>

          <div className="about__divider" aria-hidden="true" />
          <div className="about__chips">
            {chips.map((chip, i) => {
              const offset = chipOffsets[i % chipOffsets.length]
              return (
                <span
                  key={chip}
                  className="about__chip"
                  style={{
                    ['--chip-y' as string]: `${offset.y}px`,
                    ['--chip-r' as string]: `${offset.r}deg`,
                  }}
                >
                  {chip}
                </span>
              )
            })}
          </div>
          <div className="about__divider" aria-hidden="true" />

          {about.paragraphs.slice(1).map((paragraph, index) => (
            <p key={index} className="about__para about__para--secondary">
              <RichText text={t(paragraph)} />
            </p>
          ))}
        </div>
      </div>
    </div>
  )
}