import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, FilePdfIcon, ImageIcon, PlayIcon } from '@phosphor-icons/react'
import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Project } from '@/domain'
import { useLocale } from '../../hooks/useLocale'
import { ACCENT_HEX } from '../../scene/palette'
import { PROJECT_CASE_STUDIES } from './projectCaseStudies'

interface Props {
  project: Project
  onBack: () => void
}

const COPY = {
  ar: {
    back: 'العودة إلى المشاريع',
    overview: 'عن المشروع',
    approach: 'التنفيذ',
    features: 'الميزات والنطاق',
    gallery: 'معرض صور المشروع',
    video: 'فيديو توضيحي',
    videoHint: 'ضع ملف demo.mp4 في مجلد المشروع',
    requirements: 'ملف المتطلبات',
    requirementsOpen: 'فتح الملف',
    requirementsDownload: 'تنزيل PDF',
    galleryImage: 'لقطة من واجهة المشروع',
  },
  en: {
    back: 'Back to projects',
    overview: 'About the project',
    approach: 'Implementation',
    features: 'Features and scope',
    gallery: 'Project gallery',
    video: 'Demo video',
    videoHint: 'Place demo.mp4 inside the project folder',
    requirements: 'Requirements document',
    requirementsOpen: 'Open document',
    requirementsDownload: 'Download PDF',
    galleryImage: 'Project interface preview',
  },
} as const

export function ProjectCaseStudy({ project, onBack }: Props) {
  const { locale, dir, t } = useLocale()
  const copy = COPY[locale]
  const study = PROJECT_CASE_STUDIES[project.id]

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onBack()
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [onBack])

  if (!study) throw new Error(`Missing case study content for project "${project.id}"`)

  const galleryBase = `${import.meta.env.BASE_URL}projects/${study.folder ?? project.id}/`
  const galleryLimit = study.galleryLimit ?? 30
  const imageFiles = Array.from({ length: galleryLimit }, (_, index) => `${index + 1}.webp`)
  const [availableImages, setAvailableImages] = useState<string[]>([])
  const [slideIndex, setSlideIndex] = useState(0)

  useEffect(() => {
    setAvailableImages([])
    setSlideIndex(0)
  }, [project.id, galleryLimit])

  const moveSlide = (direction: -1 | 1) => {
    if (availableImages.length === 0) return
    setSlideIndex((current) => (current + direction + availableImages.length) % availableImages.length)
  }

  return createPortal((
    <article className="project-case-study" dir={dir} style={{ ['--accent' as string]: ACCENT_HEX[project.accent] }}>
      <div className="project-case-study__content">
        <button type="button" className="project-case-study__back" onClick={onBack}>
          {locale === 'ar' ? <ArrowRightIcon size={18} aria-hidden /> : <ArrowLeftIcon size={18} aria-hidden />}
          {copy.back}
        </button>

        <header className="project-case-study__hero" style={{ ['--accent' as string]: ACCENT_HEX[project.accent] }}>
          <span className="project-case-study__eyebrow">{copy.overview}</span>
          <h1>{t(project.title)}</h1>
          <p>{t(project.summary)}</p>
          <div className="chips">
            {project.tags.map((tag) => <span className="chip" key={tag}>{tag}</span>)}
          </div>
          {project.links.length > 0 && (
            <div className="links project-case-study__links">
              {project.links.map((link) => (
                <a key={link.href} href={link.href} target="_blank" rel="noreferrer">
                  {t(link.label)}
                  <ArrowUpRightIcon size={15} weight="bold" aria-hidden />
                </a>
              ))}
            </div>
          )}
        </header>

        <div className="project-case-study__story-grid">
          <section className="project-case-study__section project-case-study__section--context">
            <span>01</span>
            <h2>{copy.overview}</h2>
            <p>{t(study.context)}</p>
          </section>

          <section className="project-case-study__section project-case-study__section--approach">
            <span>02</span>
            <h2>{copy.approach}</h2>
            <p>{t(study.approach)}</p>
          </section>
        </div>

        <section className="project-case-study__section project-case-study__section--features">
          <header>
            <span>03</span>
            <h2>{copy.features}</h2>
          </header>
          <ol className="project-case-study__features">
            {study.features.map((feature, index) => (
              <li key={feature.en}>
                <span>{String(index + 1).padStart(2, '0')}</span>
                <p>{t(feature)}</p>
              </li>
            ))}
          </ol>
        </section>

        {study.folder && (
          <section className="project-case-study__media">
            {study.video && (
              <div className="project-case-study__video">
                <video
                  controls
                  preload="metadata"
                  onLoadedData={(event) => event.currentTarget.parentElement?.classList.add('has-video')}
                  onError={(event) => event.currentTarget.classList.add('is-missing')}
                >
                  <source src={`${galleryBase}${study.video}`} type="video/mp4" />
                </video>
                <div className="project-case-study__video-placeholder">
                  <span className="project-case-study__play"><PlayIcon size={30} weight="fill" aria-hidden /></span>
                  <strong>{copy.video}</strong>
                  <small>{copy.videoHint}</small>
                </div>
              </div>
            )}
            <header className="project-case-study__gallery-head">
              <span><ImageIcon size={22} weight="duotone" aria-hidden /></span>
              <h2>{copy.gallery}</h2>
            </header>
            <div className="project-case-study__gallery-preload" aria-hidden="true">
              {imageFiles.map((filename) => (
                <img
                  key={filename}
                  src={`${galleryBase}${filename}`}
                  alt=""
                  onLoad={() => setAvailableImages((current) => current.includes(filename) ? current : [...current, filename].sort((a, b) => Number.parseInt(a, 10) - Number.parseInt(b, 10)))}
                  onError={() => setAvailableImages((current) => current.filter((name) => name !== filename))}
                />
              ))}
            </div>
            {availableImages.length > 0 ? (
              <div className="project-case-study__slider">
                <span className="project-case-study__ribbon" aria-hidden="true" />
                <span className="project-case-study__pin project-case-study__pin--left" aria-hidden="true" />
                <span className="project-case-study__pin project-case-study__pin--right" aria-hidden="true" />
                <button type="button" className="project-case-study__slide-arrow project-case-study__slide-arrow--prev" onClick={() => moveSlide(-1)} aria-label={locale === 'ar' ? 'الصورة السابقة' : 'Previous image'}>
                  <ArrowLeftIcon size={24} weight="bold" aria-hidden />
                </button>
                <figure className="project-case-study__slide">
                  <img src={`${galleryBase}${availableImages[slideIndex]}`} alt={`${t(project.title)} — ${copy.galleryImage}`} />
                </figure>
                <button type="button" className="project-case-study__slide-arrow project-case-study__slide-arrow--next" onClick={() => moveSlide(1)} aria-label={locale === 'ar' ? 'الصورة التالية' : 'Next image'}>
                  <ArrowRightIcon size={24} weight="bold" aria-hidden />
                </button>
              </div>
            ) : (
              <div className="project-case-study__slider project-case-study__slider--empty">
                <ImageIcon size={34} weight="duotone" aria-hidden />
                <span>{copy.gallery}</span>
              </div>
            )}
          </section>
        )}

        {study.requirementsPdf && (
          <section className="project-case-study__requirements">
            <header className="project-case-study__requirements-head">
              <div>
                <h2><FilePdfIcon size={22} weight="duotone" aria-hidden /> {copy.requirements}</h2>
              </div>
              <div className="project-case-study__requirements-actions">
                <a href={`${galleryBase}${study.requirementsPdf}`} target="_blank" rel="noreferrer">
                  {copy.requirementsOpen}
                  <ArrowUpRightIcon size={15} weight="bold" aria-hidden />
                </a>
                <a href={`${galleryBase}${study.requirementsPdf}`} download>
                  {copy.requirementsDownload}
                </a>
              </div>
            </header>
            <iframe
              className="project-case-study__pdf"
              src={`${galleryBase}${study.requirementsPdf}#view=FitH`}
              title={copy.requirements}
              loading="lazy"
            />
          </section>
        )}
      </div>
    </article>
  ), document.body)
}
