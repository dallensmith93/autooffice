import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from './app/App'
import { AppStateProvider } from './app/AppStateContext'
import { FrankProvider } from './frank'
import './styles/index.css'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AppStateProvider>
        <FrankProvider>
          <App />
        </FrankProvider>
      </AppStateProvider>
    </BrowserRouter>
  </StrictMode>,
)
