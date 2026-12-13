import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { startSync } from './lib/sync'
import { applyTheme, loadTheme } from './lib/theme'
import './styles.css'

const root = document.getElementById('root')
if (!root) throw new Error('Elemento #root não encontrado no index.html')

applyTheme(loadTheme())

createRoot(root).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

startSync()
