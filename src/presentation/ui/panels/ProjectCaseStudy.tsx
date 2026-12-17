import { ArrowLeftIcon, ArrowRightIcon, FilePdfIcon, ImageIcon } from '@phosphor-icons/react'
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
    requirements: 'ملف المتطلبات',
    requirementsHint: 'أضيفي ملف PDF باسم requirements.pdf داخل public/projects/school-management/',
    addImage: 'أضيفي الصورة بهذا الاسم داخل public/projects/school-management/',
  },
  en: {
    back: 'Back to projects',
    overview: 'About the project',
    approach: 'Implementation',
    features: 'Features and scope',
    gallery: 'Project gallery',
    requirements: 'Requirements document',
    requirementsHint: 'Add a PDF named requirements.pdf inside public/projects/school-management/',
    addImage: 'Add an image with this name inside public/projects/school-management/',
  },
} as const

export function ProjectCaseStudy({ project, onBack }: Props) {
  const { locale, dir, t } = useLocale()
  const copy = COPY[locale]
  const study = PROJECT_CASE_STUDIES[project.id]

  if (!study) throw new Error(`Missing case study content for project "${project.id}"`)

  const galleryBase = `${import.meta.env.BASE_URL}projects/school-management/`

  return (
    <article className="project-case-study" dir={dir}>
      <button type="button" className="project-case-study__back" onClick={onBack}>
        {locale === 'ar' ? <ArrowRightIcon size={18} aria-hidden /> : <ArrowLeftIcon size={18} aria-hidden />}
        {copy.back}
      </button>

      <header className="project-case-study__hero" style={{ ['--accent' as string]: ACCENT_HEX[project.accent] }}>
        <span className="project-case-study__eyebrow">{copy.overview}</span>
        <h3>{t(project.title)}</h3>
        <p>{t(project.summary)}</p>
        <div className="chips">
          {project.tags.map((tag) => <span className="chip" key={tag}>{tag}</span>)}
        </div>
      </header>

      <section className="project-case-study__section">
        <h4>{copy.overview}</h4>
        <p>{t(study.context)}</p>
      </section>

      <section className="project-case-study__section">
        <h4>{copy.approach}</h4>
        <p>{t(study.approach)}</p>
      </section>

      <section className="project-case-study__section">
        <h4>{copy.features}</h4>
        <ul className="project-case-study__features">
          {study.features.map((feature) => <li key={feature.en}>{t(feature)}</li>)}
        </ul>
      </section>

      {study.gallery && (
        <section className="project-case-study__section">
          <h4><ImageIcon size={20} weight="duotone" aria-hidden /> {copy.gallery}</h4>
          <div className="project-case-study__gallery">
            {study.gallery.map((filename, index) => (
              <figure className="project-case-study__gallery-item" key={filename}>
                <img
                  src={`${galleryBase}${filename}`}
                  alt={`${t(project.title)} — ${filename}`}
                  loading="lazy"
                  onLoad={(event) => event.currentTarget.parentElement?.classList.add('has-image')}
                  onError={(event) => {
                    const item = event.currentTarget.parentElement
                    event.currentTarget.remove()
                    item?.classList.add('is-empty')
                  }}
                />
                <div className="project-case-study__image-placeholder">
                  <ImageIcon size={26} weight="duotone" aria-hidden />
                  <span>{filename}</span>
                  <small>{copy.addImage}</small>
                </div>
                <figcaption>{String(index + 1).padStart(2, '0')} · {filename}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      )}

      {study.requirementsPdf && (
        <section className="project-case-study__requirements">
          <div>
            <h4><FilePdfIcon size={21} weight="duotone" aria-hidden /> {copy.requirements}</h4>
            <p>{copy.requirementsHint}</p>
          </div>
          <a href={`${galleryBase}${study.requirementsPdf}`} target="_blank" rel="noreferrer">
            {study.requirementsPdf}
          </a>
        </section>
      )}
    </article>
  )
}
