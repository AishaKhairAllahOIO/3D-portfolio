import { useEffect, useMemo, useRef } from 'react'
import { Html, RoundedBox } from '@react-three/drei'
import { Flower } from '@phosphor-icons/react'
import * as THREE from 'three'
import { Gold } from '../Pastel'
import { repaintWhenFontsReady } from '../textTexture'
import { useLocale } from '../../hooks/useLocale'

/** The entrance card and the name-plate dialog speak the visitor's language. */
const ENTRANCE = {
  ar: {
    doorLine: 'تعالي شوفي شو عم أبني',
    doorOpen: 'افتح الباب وادخل',
    plateLabel: 'عائشة خيرالله، مطوّرة واجهات أمامية',
    role: 'مطوّرة واجهات أمامية',
    line: 'بحوّل الأفكار لواجهات سهلة، دافئة، وكل واحد يقدر يستخدمها.',
    close: 'إغلاق',
    dir: 'rtl',
  },
  en: {
    doorLine: "Come see what I've been building",
    doorOpen: 'Open the door',
    plateLabel: 'Aisha Khairallah, Frontend Developer',
    role: 'Frontend Developer',
    line: 'I turn ideas into friendly, accessible interfaces.',
    close: 'Close',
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
  useEffect(() => {
    repaintWhenFontsReady(repaint)
    return () => texture.dispose()
  }, [repaint, texture])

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
            <button type="button" className="nameplate-hit-area" aria-label={copy.plateLabel}
              aria-haspopup="dialog" onClick={() => dialog.current?.showModal()} />
            <dialog ref={dialog} className="namecard" aria-labelledby="namecard-title"
              onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
              <div>
                <Flower size={28} weight="fill" aria-hidden />
                <h2 id="namecard-title">Aisha Khairallah</h2>
                <p><b>{copy.role}</b></p>
                {/* TODO: write your own two lines, and add your GitHub and LinkedIn links */}
                <p>{copy.line}</p>
                <button type="button" onClick={() => dialog.current?.close()}>{copy.close}</button>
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
    const wood = ctx.createLinearGradient(0, 0, width, height)
    wood.addColorStop(0, '#80583d')
    wood.addColorStop(0.5, '#a87850')
    wood.addColorStop(1, '#70492f')
    ctx.fillStyle = wood
    ctx.beginPath()
    ctx.roundRect(0, 0, width, height, 28)
    ctx.fill()

    for (let i = 0; i < 22; i++) {
        const y = 18 + i * 34
        ctx.strokeStyle = i % 2 === 0 ? 'rgba(255,235,199,0.1)' : 'rgba(45,25,15,0.1)'
        ctx.lineWidth = i % 3 === 0 ? 3 : 1
        ctx.beginPath()
        ctx.moveTo(20, y)
        ctx.bezierCurveTo(width * 0.3, y - 10, width * 0.65, y + 9, width - 20, y - 2)
        ctx.stroke()
    }

    ctx.strokeStyle = '#e9c779'
    ctx.lineWidth = 5
    ctx.beginPath()
    ctx.arc(width / 2, 145, 24, 0, Math.PI * 2)
    ctx.stroke()
    ctx.fillStyle = '#f6dfa7'
    ctx.beginPath()
    ctx.arc(width / 2, 145, 7, 0, Math.PI * 2)
    ctx.fill()

    ctx.fillStyle = '#fff2d8'
    ctx.textAlign = 'center'
    ctx.textBaseline = 'middle'
    ctx.direction = 'ltr'
    ctx.font = '700 52px "Tajawal", "DM Sans", system-ui, sans-serif'
    ctx.fillText('Aisha', width / 2, 330)
    ctx.fillText('Khairallah', width / 2, 398)
    ctx.fillStyle = '#f3d9a8'
    ctx.font = '500 29px "Tajawal", "DM Sans", system-ui, sans-serif'
    ctx.fillText('Frontend', width / 2, 490)
    ctx.fillText('Developer', width / 2, 530)
    ctx.strokeStyle = 'rgba(239,211,155,0.8)'
    ctx.lineWidth = 3
    ctx.beginPath()
    ctx.moveTo(width * 0.25, 584)
    ctx.lineTo(width * 0.75, 584)
    ctx.stroke()
  }

  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  paint()
  return { texture, repaint: paint }
}
