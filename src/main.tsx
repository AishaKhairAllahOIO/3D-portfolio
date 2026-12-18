import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { UseCasesProvider } from '@/presentation/di/UseCasesContext'
import { App } from '@/app/App'
import { createUseCases } from '@/app/container'
import '@/presentation/styles/global.css'

const useCases = createUseCases()

const root = createRoot(document.getElementById('root')!)
root.render(
  <StrictMode>
    <UseCasesProvider value={useCases}>
      <App />
    </UseCasesProvider>
  </StrictMode>,
)

// Hide the inline splash screen once React has painted its first frame.
// rAF twice = after paint, not just after commit.
requestAnimationFrame(() =>
  requestAnimationFrame(() => {
    const splash = document.getElementById('app-splash')
    if (splash) splash.classList.add('is-hidden')
  }),
)
