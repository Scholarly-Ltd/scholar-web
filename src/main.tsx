import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { recordFailedImports } from './services/stale-build'
import './assets/styles/index.css'

// Before the first render, so even the first page's failed import is recognised.
recordFailedImports()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
