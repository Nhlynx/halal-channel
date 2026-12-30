import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/newsreader'
import 'leaflet/dist/leaflet.css'
import './index.css'
import './styles/admin.css'
import './styles/home.css'
import './styles/detail.css'
import './styles/catalog.css'
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
