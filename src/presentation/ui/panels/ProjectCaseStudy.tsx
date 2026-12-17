import { ArrowLeftIcon, ArrowRightIcon, ArrowUpRightIcon, FilePdfIcon, ImageIcon } from '@phosphor-icons/react'
import { useEffect, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import type { Project } from '@/domain'
import { useLocale } from '../../hooks/useLocale'
import { PROJECT_ACCENT_HEX } from '../../scene/palette'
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
    features: 'نطاق المشروع والميزات',
    gallery: 'لقطات من المشروع',
    requirements: 'ملف المتطلبات',
    requirementsOpen: 'فتح الملف',
    requirementsDownload: 'تنزيل PDF',
    galleryImage: 'لقطة من واجهة المشروع',
    openDemo: 'جرّبه مباشرة',
    video: 'فيديو المشروع',
  },
  en: {
    back: 'Back to projects',
    overview: 'About the project',
    approach: 'Implementation',
    features: 'Project scope and features',
    gallery: 'Project previews',
    requirements: 'Requirements document',
    requirementsOpen: 'Open document',
    requirementsDownload: 'Download PDF',
    galleryImage: 'Project interface preview',
    openDemo: 'Try it live',
    video: 'Project video',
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
  // images only when the study actually declares them; a video-only project skips the gallery
  const galleryCount = study.galleryImages?.length ?? study.galleryLimit ?? 0
  const imageFiles = study.galleryImages ?? Array.from({ length: galleryCount }, (_, index) => `${index + 1}.webp`)
  const [availableImages, setAvailableImages] = useState<string[]>([])
  // batch probe results into one setState instead of one per image
  const probeRef = useRef<{ ok: Set<string>; fail: Set<string>; total: number }>({ ok: new Set(), fail: new Set(), total: 0 })

  useEffect(() => {
    setAvailableImages([])
    probeRef.current = { ok: new Set(), fail: new Set(), total: imageFiles.length }
  }, [project.id, galleryCount, imageFiles.length])

  const onProbeLoad = (filename: string) => {
    const p = probeRef.current
    p.ok.add(filename)
    if (p.ok.size + p.fail.size >= p.total) {
      setAvailableImages([...p.ok].sort((a, b) => Number.parseInt(a, 10) - Number.parseInt(b, 10)))
    }
  }
  const onProbeError = (filename: string) => {
    const p = probeRef.current
    p.fail.add(filename)
    if (p.ok.size + p.fail.size >= p.total) {
      setAvailableImages([...p.ok].sort((a, b) => Number.parseInt(a, 10) - Number.parseInt(b, 10)))
    }
  }

  return createPortal((
    <article className="project-case-study" dir={dir} style={{ ['--accent' as string]: PROJECT_ACCENT_HEX[project.id] ?? '#e8b4b8', ['--chip-accent' as string]: '#f1d0d2' }}>
      <div className="project-case-study__content">
        <button type="button" className="project-case-study__back" onClick={onBack}>
          {locale === 'ar' ? <ArrowRightIcon size={18} aria-hidden /> : <ArrowLeftIcon size={18} aria-hidden />}
          {copy.back}
        </button>

        <header className="project-case-study__hero" style={{ ['--accent' as string]: PROJECT_ACCENT_HEX[project.id] ?? '#e8b4b8', ['--chip-accent' as string]: '#f1d0d2' }}>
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
          <h2>{copy.features}</h2>
          <ol className="project-case-study__features">
            {study.features.map((feature) => {
              const text = t(feature)
              const separator = text.indexOf(':')
              const label = separator >= 0 ? text.slice(0, separator) : text
              const description = separator >= 0 ? text.slice(separator + 1).trim() : ''
              return (
                <li key={feature.en}>
                  <strong>{label}</strong>
                  {description && <p>{description}</p>}
                </li>
              )
            })}
          </ol>
        </section>

        {(study.folder && (imageFiles.length > 0 || study.video)) && (
          <section className="project-case-study__media">
            {imageFiles.length > 0 && (
            <>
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
                  onLoad={() => onProbeLoad(filename)}
                  onError={() => onProbeError(filename)}
                />
              ))}
            </div>
            {availableImages.length > 0 ? (
              <div className="project-case-study__gallery-board">
                <span className="project-case-study__ribbon" aria-hidden="true" />
                {availableImages.map((filename) => (
                  <figure className="project-case-study__board-note" key={filename}>
                    <span className="project-case-study__pin" aria-hidden="true" />
                    {study.demoUrl ? (
                      <a
                        href={study.demoUrl}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={copy.openDemo}
                        className="project-case-study__preview-link"
                      >
                        <img src={`${galleryBase}${filename}`} alt={`${t(project.title)} — ${copy.galleryImage}`} loading="lazy" />
                      </a>
                    ) : (
                      <img src={`${galleryBase}${filename}`} alt={`${t(project.title)} — ${copy.galleryImage}`} loading="lazy" />
                    )}
                  </figure>
                ))}
              </div>
            ) : (
              <div className="project-case-study__gallery-board project-case-study__gallery-board--empty">
                <ImageIcon size={34} weight="duotone" aria-hidden />
                <span>{copy.gallery}</span>
              </div>
            )}
            </>
            )}
            {study.video && (
              <figure className="project-case-study__video">
                <video controls preload="metadata" playsInline src={`${galleryBase}${study.video}`} aria-label={copy.video} />
                <figcaption>{copy.video}</figcaption>
              </figure>
            )}
            {study.demoUrl && (
              <a className="project-case-study__gallery-demo" href={study.demoUrl} target="_blank" rel="noreferrer">
                {copy.openDemo}
                <ArrowUpRightIcon size={15} weight="bold" aria-hidden />
              </a>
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
