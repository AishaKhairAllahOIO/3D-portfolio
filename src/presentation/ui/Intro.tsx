import { useEffect } from 'react'
import { useUiStore } from '../state/uiStore'
import { useLocale } from '../hooks/useLocale'

/** Keeps a skip control available while the visitor walks through the door. */
export function Intro() {
  const entered = useUiStore((s) => s.entered)
  const enter = useUiStore((s) => s.enter)
  const transit = useUiStore((s) => s.transit)
  const entranceStage = useUiStore((s) => s.entranceStage)
  const setEntranceStage = useUiStore((s) => s.setEntranceStage)
  const skipTransit = useUiStore((s) => s.skipTransit)
  const { ui } = useLocale()

  useEffect(() => {
    if (entranceStage === 'ringing') {
      const timer = window.setTimeout(() => setEntranceStage('stretching'), 360)
      return () => window.clearTimeout(timer)
    }
    if (entranceStage === 'stretching') {
      const timer = window.setTimeout(enter, 400)
      return () => window.clearTimeout(timer)
    }
  }, [entranceStage, enter, setEntranceStage])

  return (
    <div className={entered && transit === 'none' ? 'intro is-gone' : 'intro'} aria-hidden={entered && transit === 'none'}>
      {(entranceStage !== 'idle' || transit !== 'none') && (
        <button className="intro__skip" type="button" onClick={skipTransit}>
          {ui.skip}
        </button>
      )}
      {transit === 'entering' && window.matchMedia('(prefers-reduced-motion: reduce)').matches && <div key="entrance-fade" className="intro__fade" />}
    </div>
  )
}
