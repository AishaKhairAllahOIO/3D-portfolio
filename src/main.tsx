import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { UseCasesProvider } from '@/presentation/di/UseCasesContext'
import { App } from '@/app/App'
import { createUseCases } from '@/app/container'
import '@/presentation/styles/global.css'

const useCases = createUseCases()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <UseCasesProvider value={useCases}>
      <App />
    </UseCasesProvider>
  </StrictMode>,
)
