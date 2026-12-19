import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { UseCasesProvider } from '@/presentation/di/UseCasesContext'
import { App } from '@/app/App'
import { createUseCases } from '@/app/container'
import '@fontsource-variable/sora'
import '@fontsource-variable/readex-pro'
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
