import { useEffect, useMemo, useRef } from 'react'
import { Html, RoundedBox } from '@react-three/drei'
import { Flower } from '@phosphor-icons/react'
import * as THREE from 'three'
import { Gold } from '../Pastel'
import { repaintWhenFontsReady } from '../textTexture'
import { useLocale } from '../../hooks/useLocale'
import { useUiStore } from '../../state/uiStore'

const CV_URL = `${import.meta.env.BASE_URL}${encodeURIComponent('Aisha Khairallah CV.pdf')}`

/** The entrance card and the name-plate dialog speak the visitor's language. */
const ENTRANCE = {
  ar: {
    doorLine: 'تعالي شوفي شو عم أبني',
    doorOpen: 'افتح الباب وادخل',
    plateLabel: 'عائشة خيرالله، مطوّرة واجهات أمامية',
    role: 'مطوّرة واجهات أمامية',
    line: 'بحوّل الأفكار لواجهات سهلة، دافئة، وكل واحد يقدر يستخدمها.',
    close: 'إغلاق',
    viewCv: 'عرض السيرة الذاتية',
    contact: 'تواصل معي',
    dir: 'rtl',
  },
  en: {
    doorLine: "Come see what I've been building",
    doorOpen: 'Open the door',
    plateLabel: 'Aisha Khairallah, Frontend Developer',
    role: 'Frontend Developer',
    line: 'I turn ideas into friendly, accessible interfaces.',
    close: 'Close',
    viewCv: 'View CV',
    contact: 'Contact me',
    dir: 'ltr',
  },
} as const

/** The small card hanging on a nail on the door. */
export function DoorNote({ onOpen, onHover, visible }: { onOpen: () => void; onHover: (v: boolean) => void; visible: boolean }) {
  const { locale } = useLocale()
  const copy = ENTRANCE[locale]
  return (
    <Html center className="door-sign-anchor" position={[0, 1.62, -0.12]} zIndexRange={[19, 0]}
      style={{ direction: copy.dir, visibility: visible ? 'visible' : 'hidden', pointerEvents: visible ? 'auto' : 'none' }}>
      <div className="door-note" aria-hidden={!visible}>
        <p>{copy.doorLine}</p>
        <button type="button" onClick={onOpen}
          onPointerEnter={() => onHover(true)} onPointerLeave={() => onHover(false)}
          onFocus={() => onHover(true)} onBlur={() => onHover(false)}>
          {copy.doorOpen}
        </button>
      </div>
    </Html>
  )
}

/** A vertical name plaque beside the door. Clicking it opens the profile card. */
export function NamePlate({ visible }: { visible: boolean }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { locale } = useLocale()
  const copy = ENTRANCE[locale]
  const { texture, repaint } = useMemo(() => makeNamePlateTexture(), [])
  const select = useUiStore((s) => s.select)
  const entered = useUiStore((s) => s.entered)

  useEffect(() => {
    repaintWhenFontsReady(repaint)
    return () => texture.dispose()
  }, [repaint, texture])

  // keyboard: Esc closes the dialog (native <dialog> handles this, but we re-expose it for clarity)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') dialog.current?.close()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const handleContact = () => {
    dialog.current?.close()
    if (entered) select('contact')
  }

  return (
    <group position={[0.98, 1.25, -0.08]} rotation={[0, Math.PI, 0]} visible={visible}>
      <RoundedBox args={[0.74, 0.94, 0.055]} radius={0.06} smoothness={5}>
        <Gold />
      </RoundedBox>
      <mesh position={[0, 0, 0.03]}>
        <planeGeometry args={[0.66, 0.86]} />
        <meshBasicMaterial map={texture} toneMapped={false} />
      </mesh>
      <Html center className="door-sign-anchor" position={[0, 0, 0.04]} zIndexRange={[19, 0]}
        style={{ visibility: visible ? 'visible' : 'hidden', pointerEvents: visible ? 'auto' : 'none' }}>
        <div aria-hidden={!visible} dir={copy.dir}>
          <button
            type="button"
            className="nameplate-hit-area"
            aria-label={copy.plateLabel}
            aria-haspopup="dialog"
            onClick={() => dialog.current?.showModal()}
          />
          <dialog
            ref={dialog}
            className="namecard"
            aria-labelledby="namecard-title"
            onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
          >
            <div>
              <Flower size={26} weight="fill" aria-hidden className="namecard__flower" />
              <h2 id="namecard-title">Aisha Khairallah</h2>
              <p className="namecard__role"><b>{copy.role}</b></p>
              <p className="namecard__bio">{copy.line}</p>
              <div className="namecard__actions">
                <a
                  className="namecard__btn namecard__btn--primary"
                  href={CV_URL}
                  target="_blank"
                  rel="noreferrer"
                >
                  {copy.viewCv}
                </a>
                <button
                  type="button"
                  className="namecard__btn namecard__btn--secondary"
                  onClick={handleContact}
                >
                  {copy.contact}
                </button>
              </div>
              <button
                type="button"
                className="namecard__close"
                aria-label={copy.close}
                onClick={() => dialog.current?.close()}
              >
                ×
              </button>
            </div>
          </dialog>
        </div>
      </Html>
    </group>
  )
}

function makeNamePlateTexture() {
  const width = 512
  const height = 768
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const ctx = canvas.getContext('2d')
  if (!ctx) throw new Error('2D canvas is not supported')

  const paint = () => {
    ctx.clearRect(0, 0, width, height)
    // cream background
    ctx.fillStyle = '#FFF8F4'
    ctx.beginPath()
    ctx.roundRect(0, 0, width, height, 28)
    ctx.fill()

    // gold border
    ctx.strokeStyle = '#c99a55'
    ctx.lineWidth = 8
    ctx.beginPath()
    ctx.roundRect(10, 10, width - 20, height - 20, 22)
    ctx.stroke()

    // inner thin border
    ctx.strokeStyle = 'rgba(201,154,85,0.4)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.roundRect(22, 22, width - 44, height - 44, 14)
    ctx.stroke()

    // decorative gold divider top
    ctx.strokeStyle = '#e9c779'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(80, 170)
    ctx.lineTo(width - 80, 170)
    ctx.stroke()

    // small diamond at center of divider
    ctx.fillStyle = '#c99a55'
    ctx.beginPath()
    ctx.moveTo(width / 2, 162)
    ctx.lineTo(width / 2 + 8, 170)
    ctx.lineTo(width / 2, 178)
    ctx.lineTo(width / 2 - 8, 170)
    ctx.closePath()
    ctx.fill()

    // name lines
    ctx.fillStyle = '#4A2B3A'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.direction = 'ltr'
    ctx.font = '700 58px "Fraunces", "Cormorant Garamond", Georgia, serif'
    ctx.fillText('Aisha', width / 2, 310)
    ctx.fillText('Khairallah', width / 2, 390)

    // role
    ctx.fillStyle = '#B0456A'
    ctx.font = '500 30px "DM Sans", "Tajawal", system-ui, sans-serif'
    ctx.fillText('Frontend Developer', width / 2, 490)

    // bottom divider
    ctx.strokeStyle = 'rgba(201,154,85,0.6)'
    ctx.lineWidth = 2
    ctx.beginPath()
    ctx.moveTo(80, 560)
    ctx.lineTo(width - 80, 560)
    ctx.stroke()

    // small floral motif bottom
    ctx.fillStyle = 'rgba(201,154,85,0.5)'
    for (let i = 0; i < 3; i++) {
      const cx = width / 2 + (i - 1) * 28
      ctx.beginPath()
      ctx.arc(cx, 594, 5, 0, Math.PI * 2)
      ctx.fill()
    }
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  paint()
  return { texture, repaint: paint }
}
