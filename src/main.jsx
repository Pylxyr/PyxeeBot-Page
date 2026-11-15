import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/anybody/wdth.css'
import '@fontsource-variable/literata/opsz.css'
import '@fontsource-variable/spline-sans-mono/wght.css'
import './styles/base.css'
import './styles/shell.css'
import { parse } from './lib/route'
import App from './App.jsx'

/* Set the colour world before the first paint so a link straight to a
   station does not fade in from the wrong colours. */
document.documentElement.dataset.world = parse(location.hash).station

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
