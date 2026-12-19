import { useRef } from 'react'
import { DownloadSimple, FileTextIcon, X } from '@phosphor-icons/react'
import { useLocale } from '../hooks/useLocale'

const CV_URL = `${import.meta.env.BASE_URL}${encodeURIComponent('Aisha Khairallah CV.pdf')}`

export function CVViewerButton() {
  const dialog = useRef<HTMLDialogElement>(null)
  const { ui } = useLocale()

  return (
    <>
      <button className="pill" type="button" onClick={() => dialog.current?.showModal()}>
        <FileTextIcon size={18} weight="duotone" aria-hidden /> {ui.viewCv}
      </button>
      <dialog
        ref={dialog}
        className="cv-modal"
        aria-labelledby="cv-modal-title"
        onClick={(event) => {
          if (event.target === event.currentTarget) dialog.current?.close()
        }}
      >
        <section className="cv-modal__card">
          <header className="cv-modal__header">
            <h2 id="cv-modal-title">{ui.viewCv}</h2>
            <button className="cv-modal__close" type="button" aria-label={ui.close} onClick={() => dialog.current?.close()}>
              <X size={20} aria-hidden />
            </button>
          </header>
          <iframe className="cv-modal__preview" src={`${CV_URL}#view=FitH`} title={ui.viewCv} />
          <a className="cv-download" href={CV_URL} download="Aisha Khairallah CV.pdf">
            <DownloadSimple size={17} weight="bold" aria-hidden /> {ui.downloadCv}
          </a>
        </section>
      </dialog>
    </>
  )
}
