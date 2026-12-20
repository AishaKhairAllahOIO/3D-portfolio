import { NotesLoader } from '@/presentation/state/NotesLoader'
import { PortfolioProvider, usePortfolio } from '@/presentation/state/PortfolioContext'
import { Scene } from '@/presentation/scene/Scene'
import { Overlay } from '@/presentation/ui/Overlay'
import { useProgress } from '@react-three/drei'
import { useState } from 'react'
import Splash from '@/components/splash/Splash'

let splashFinishedInSession = false

function Stage() {
  const { skillGroups, portfolio, loading } = usePortfolio()
  
  
  return (
    <div className="stage">
      <Scene
        skillGroups={loading ? [] : skillGroups}
        agenda={loading ? [] : portfolio.agenda}
        experience={loading ? [] : portfolio.experience}
      />
    </div>
  )
}

export function App() {
  return (
    <PortfolioProvider>
      <NotesLoader />
      <AppContent />
    </PortfolioProvider>
  )
}

function AppContent() {
  const { loading } = usePortfolio()
  const { active, progress, loaded, total } = useProgress()
  const [splashDone, setSplashDone] = useState(splashFinishedInSession)
  const assetsReady = progress >= 100 || (!active && (total === 0 || loaded >= total))
  const ready = !loading && assetsReady

  const finishSplash = () => {
    splashFinishedInSession = true
    setSplashDone(true)
  }

  return (
    <>
      <Stage />
      <Overlay />
      {!splashDone && <Splash ready={ready} onDone={finishSplash} />}
    </>
  )
}
