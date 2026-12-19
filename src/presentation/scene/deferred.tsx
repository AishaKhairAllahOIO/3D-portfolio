import { Suspense, useEffect, useState, type ReactNode } from 'react'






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






export function Deferred({ delay = 0, fallback = null, children }: { delay?: number; fallback?: ReactNode; children: ReactNode }) {
  const open = useIdleGate(delay)
  return <Suspense fallback={fallback}>{open ? children : fallback}</Suspense>
}
