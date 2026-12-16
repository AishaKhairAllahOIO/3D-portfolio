import { useRef } from 'react'
import { Html } from '@react-three/drei'
import { Flower } from '@phosphor-icons/react'

/** The small card hanging on a nail on the door. */
export function DoorNote({ onOpen, onHover }: { onOpen: () => void; onHover: (v: boolean) => void }) {
  return (
    <Html center className="door-sign-anchor" position={[0.5, 1.6, -0.09]} zIndexRange={[19, 0]} style={{ direction: 'ltr' }}>
      <div className="door-note">
        <p>Come see what I've been building</p>
        <button type="button" onClick={onOpen}
          onPointerEnter={() => onHover(true)} onPointerLeave={() => onHover(false)}
          onFocus={() => onHover(true)} onBlur={() => onHover(false)}>
          Open the door
        </button>
      </div>
    </Html>
  )
}

/** The house nameplate beside the door. Clicking it opens a floating card. */
export function NamePlate() {
  const dialog = useRef<HTMLDialogElement>(null)
  return (
    <Html center className="door-sign-anchor" position={[0.98, 1.45, -0.08]} zIndexRange={[19, 0]} style={{ direction: 'ltr' }}>
      <button type="button" className="nameplate" aria-haspopup="dialog" onClick={() => dialog.current?.showModal()}>
        <strong>Aisha Khairallah</strong>
        <span>Frontend Developer</span>
      </button>
      <dialog ref={dialog} className="namecard" aria-labelledby="namecard-title"
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}>
        <div>
          <Flower size={28} weight="fill" aria-hidden />
          <h2 id="namecard-title">Aisha Khairallah</h2>
          <p><b>Frontend Developer</b></p>
          {/* TODO: write your own two lines, and add your GitHub and LinkedIn links */}
          <p>I turn ideas into friendly, accessible interfaces.</p>
          <p>React · TypeScript · Three.js</p>
          <button type="button" onClick={() => dialog.current?.close()}>Close</button>
        </div>
      </dialog>
    </Html>
  )
}
