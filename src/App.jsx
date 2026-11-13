import { useCallback, useEffect, useRef, useState } from 'react'
import { startSmoothScroll, ScrollTrigger } from './lib/motion'
import { useFit } from './lib/hooks'
import { GITHUB, LICENCES } from './data'
import Hero from './components/Hero'
import Radio from './components/Radio'
import Pyxee from './components/Pyxee'
import TB from './components/TB'
import Relate from './components/Relate'
import Dial from './components/Dial'
import Grain from './components/Grain'

function Footer() {
  const mark = useRef(null)
  useFit(mark, 'Pyxee Suite', { wdth: 150, wght: 900, maxVh: 30 })
  return (
    <footer className="foot" id="end">
      <div className="shell">
        <p className="foot-mark display" ref={mark} aria-hidden="true">
          Pyxee Suite
        </p>
        <div className="foot-row">
          <p>Open-source projects by Pylxyr. Vibe coded with AI. {LICENCES}</p>
          <p>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer">
              All repositories on GitHub<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}

export default function App() {
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || 'light')

  useEffect(() => {
    startSmoothScroll()
    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener('load', refresh)
    document.fonts?.ready.then(refresh)
    return () => window.removeEventListener('load', refresh)
  }, [])

  const toggleTheme = useCallback(() => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark'
      document.documentElement.setAttribute('data-theme', next)
      try {
        localStorage.setItem('pyxeebot-theme', next)
      } catch {
        /* storage can be blocked; the toggle still works for this visit */
      }
      return next
    })
  }, [])

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>
      <Hero theme={theme} />
      <main id="main">
        <Radio />
        <Pyxee />
        <TB />
        <Relate />
      </main>
      <Footer />
      <Dial theme={theme} onToggleTheme={toggleTheme} />
      <Grain />
    </>
  )
}
