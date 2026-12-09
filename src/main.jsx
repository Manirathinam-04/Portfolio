import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './lumora/lumora.css'
import App from './lumora/App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
