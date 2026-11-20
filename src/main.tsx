import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { startErrorReporting } from './services/error-reporting'
import { recordFailedImports } from './services/stale-build'
import './assets/styles/index.css'

// Before the first render, so even the first page's failed import is recognised.
recordFailedImports()
// Loads in the background; errors from before it's ready are sent once it is.
startErrorReporting()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
