import { NotesLoader } from '@/presentation/state/NotesLoader'
import { PortfolioProvider, usePortfolio } from '@/presentation/state/PortfolioContext'
import { Scene } from '@/presentation/scene/Scene'
import { Overlay } from '@/presentation/ui/Overlay'

/** The canvas lives in another React tree, so it gets its data through props. */
function Stage() {
  const { skillGroups, portfolio } = usePortfolio()
  return (
    <div className="stage">
      <Scene skillGroups={skillGroups} agenda={portfolio.agenda} experience={portfolio.experience} />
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
