import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { registerSW, requestInstallPrompt, setupOfflineDetection } from './pwa/registerSW.js'

registerSW();
requestInstallPrompt();
setupOfflineDetection();

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)