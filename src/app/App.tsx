import { NotesLoader } from '@/presentation/state/NotesLoader'
import { PortfolioProvider, usePortfolio } from '@/presentation/state/PortfolioContext'
import { Scene } from '@/presentation/scene/Scene'
import { Overlay } from '@/presentation/ui/Overlay'
import { useProgress } from '@react-three/drei'
import { useState } from 'react'
import Splash from '@/components/splash/Splash'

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
  const { active, progress } = useProgress()
  const [splashDone, setSplashDone] = useState(false)
  const ready = !loading && progress >= 100 && !active

  return (
    <>
      <Stage />
      <Overlay />
      {!splashDone && <Splash ready={ready} onDone={() => setSplashDone(true)} />}
    </>
  )
}
