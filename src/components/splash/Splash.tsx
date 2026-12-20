import { useCallback, useEffect, useRef, useState } from 'react'
import AishaLogo from './AishaLogo'
import avatar from './avatar.webp'
import './splash.css'

type Props = {
  /** true when the app has finished loading (assets, 3D scene, etc.) */
  ready: boolean
  /** called after the splash has faded out */
  onDone?: () => void
  /** how long the intro animation takes before loading spin may start (ms) */
  introMs?: number
  /** called once the avatar is decoded and the intro really starts (a good moment to begin heavy loading) */
  onStart?: () => void
}

export default function Splash({ ready, onDone, onStart, introMs = 2500 }: Props) {
  const reduce = useRef(
    typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  )
  const [started, setStarted] = useState(false)
  const [introDone, setIntroDone] = useState(false)
  const [spinning, setSpinning] = useState(false)
  const [exiting, setExiting] = useState(false)
  const [gone, setGone] = useState(false)
  const doneRef = useRef(onDone)
  doneRef.current = onDone
  const startRef = useRef(onStart)
  startRef.current = onStart

  // 0) start the intro only when the avatar is decoded and the browser has painted a frame,
  //    otherwise the animation runs while the image is still loading and you never see it
  useEffect(() => {
    let alive = true
    const go = () =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (alive) { setStarted(true); startRef.current?.() }
        }),
      )
    const img = new Image()
    img.src = avatar
    const fallback = setTimeout(go, 1500)
    if (img.decode) img.decode().then(() => { clearTimeout(fallback); go() }, () => { clearTimeout(fallback); go() })
    else img.onload = () => { clearTimeout(fallback); go() }
    return () => { alive = false; clearTimeout(fallback) }
  }, [])

  // 1) intro finishes (counted from the moment it really started)
  useEffect(() => {
    if (!started) return
    const t = setTimeout(() => setIntroDone(true), reduce.current ? 0 : introMs)
    return () => clearTimeout(t)
  }, [started, introMs])

  // 2) intro finished and the app is still loading -> spin the <AI> tag
  useEffect(() => {
    if (introDone && !ready && !reduce.current) setSpinning(true)
  }, [introDone, ready])

  // 3) a spin cycle ended: if the app is ready, stop here (rotateY(360) = identity, so no jump)
  const onSpinIteration = useCallback(() => {
    if (ready) setSpinning(false)
  }, [ready])

  // 4) ready and not spinning -> hold a moment, then fade out
  useEffect(() => {
    if (!introDone || !ready || spinning) return
    const t = setTimeout(() => setExiting(true), 400)
    return () => clearTimeout(t)
  }, [introDone, ready, spinning])

  useEffect(() => {
    if (!exiting) return
    const t = setTimeout(() => {
      setGone(true)
      doneRef.current?.()
    }, 500)
    return () => clearTimeout(t)
  }, [exiting])

  if (gone) return null

  return (
    <div className={`splash${started ? ' play' : ''}${exiting ? ' exit' : ''}`} role="status" aria-busy={!ready}>
      <div className="splash-stack">
        <img className="splash-avatar" src={avatar} alt="" draggable={false} />
        <AishaLogo spinning={spinning} onSpinIteration={onSpinIteration} />
      </div>
      <span className="splash-name">Aisha Khairallah</span>
    </div>
  )
}