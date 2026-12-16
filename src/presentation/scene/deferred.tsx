import { Suspense, useEffect, useState, type ReactNode } from 'react'

/**
 * Opens a little after the browser goes idle, so heavy asset downloads and the
 * main-thread work they cause (GLB parsing) never race the first paint or the
 * entrance animation. Falls back to a short timeout where idle callbacks do not exist.
 */
function useIdleGate(delayMs: number): boolean {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    let timer = 0
    const start = () => {
      timer = window.setTimeout(() => setOpen(true), delayMs)
    }
    if (typeof window.requestIdleCallback === 'function') {
      const handle = window.requestIdleCallback(start, { timeout: 1500 })
      return () => {
        window.cancelIdleCallback(handle)
        window.clearTimeout(timer)
      }
    }
    const fallback = window.setTimeout(start, 300)
    return () => {
      window.clearTimeout(fallback)
      window.clearTimeout(timer)
    }
  }, [delayMs])
  return open
}

/**
 * A local Suspense boundary that shows a cheap stand-in until the browser is idle,
 * then mounts the children (which may suspend while their asset streams in).
 * The boundary is per asset, so one model loading never blanks out the room.
 */
export function Deferred({ delay = 0, fallback = null, children }: { delay?: number; fallback?: ReactNode; children: ReactNode }) {
  const open = useIdleGate(delay)
  return <Suspense fallback={fallback}>{open ? children : fallback}</Suspense>
}
