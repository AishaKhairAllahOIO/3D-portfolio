import { PortfolioProvider, usePortfolio } from '@/presentation/state/PortfolioContext'
import { Overlay } from '@/presentation/ui/Overlay'
import { lazy, Suspense, useState } from 'react'
import Splash from '@/components/splash/Splash'

let splashFinishedInSession = false
const Scene = lazy(() => import('@/presentation/scene/Scene').then((module) => ({ default: module.Scene })))

function Stage({ active }: { active: boolean }) {
  const { skillGroups, portfolio, loading } = usePortfolio()

  if (!active) return null

  return (
    <div className="stage">
      <Suspense fallback={null}>
        <Scene
          skillGroups={loading ? [] : skillGroups}
          agenda={loading ? [] : portfolio.agenda}
          experience={loading ? [] : portfolio.experience}
        />
      </Suspense>
    </div>
  )
}

export function App() {
  return (
    <PortfolioProvider>
      <AppContent />
    </PortfolioProvider>
  )
}

function AppContent() {
  const { loading } = usePortfolio()
  const [sceneStarted, setSceneStarted] = useState(splashFinishedInSession)
  const [splashDone, setSplashDone] = useState(splashFinishedInSession)
  const ready = !loading

  const finishSplash = () => {
    splashFinishedInSession = true
    setSplashDone(true)
  }

  const startScene = () => {
    const mountScene = () => setSceneStarted(true)
    if (document.readyState === 'complete') {
      mountScene()
      return
    }
    window.addEventListener('load', mountScene, { once: true })
  }

  return (
    <>
      <Stage active={sceneStarted} />
      <Overlay />
      {!splashDone && (
        <Splash ready={ready} onStart={startScene} onDone={finishSplash} />
      )}
    </>
  )
}
