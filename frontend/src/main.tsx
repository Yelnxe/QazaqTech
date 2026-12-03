import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css' // loads Tailwind and our colors; without this line the page is unstyled
import App from './App'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
