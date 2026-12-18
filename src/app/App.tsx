import { NotesLoader } from '@/presentation/state/NotesLoader'
import { PortfolioProvider, usePortfolio } from '@/presentation/state/PortfolioContext'
import { Scene } from '@/presentation/scene/Scene'
import { Overlay } from '@/presentation/ui/Overlay'

function Stage() {
  const { skillGroups, portfolio, loading } = usePortfolio()
  // Pass empty arrays while loading so the Scene/Canvas mounts immediately.
  // The Room renders its content once real data arrives (loading flips to false).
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
      <Stage />
      <Overlay />
    </PortfolioProvider>
  )
}
