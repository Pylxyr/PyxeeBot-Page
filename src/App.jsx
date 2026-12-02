import { useCallback, useEffect, useRef, useState } from 'react'
import { MAP } from './tabs'
import { navigate, useRoute } from './lib/route'
import { GITHUB, LICENCES, REPOS } from './data'
import Hero from './components/Hero'
import Radio from './components/Radio'
import Pyxee from './components/Pyxee'
import TB from './components/TB'
import Relate from './components/Relate'
import Station from './components/Station'
import Title from './components/Title'
import Tuner from './components/Tuner'

function Together() {
  return (
    <section className="station-page" aria-labelledby="station-title">
      <div className="shell">
        <Title id="station-title" maxVh={17}>How they relate</Title>
        <div className="panel together" id="panel" tabIndex={-1}>
          <p className="back">
            <a
              href="#"
              onClick={(e) => {
                e.preventDefault()
                navigate('suite')
              }}
            >
              Back to the overview
            </a>
          </p>
          <Relate />
        </div>
      </div>
    </section>
  )
}

export default function App() {
  const route = useRoute()
  const { station, tab } = route
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || 'light')
  const [themeIdx, setThemeIdx] = useState(0)
  const lastToggle = useRef(0)
  const [announce, setAnnounce] = useState('')
  const first = useRef(true)

  /* The page changes colour as a whole, so the toggle waits a moment
     between presses. Nobody can strobe it by clicking quickly. */
  const toggleTheme = useCallback(() => {
    const now = performance.now()
    if (now - lastToggle.current < 700) return
    lastToggle.current = now
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark'
      /* On the Pyxee page the theme is Pyxee's own: Ink for dark, Frost for light. */
      if (document.documentElement.dataset.world === 'pyxee') setThemeIdx(next === 'dark' ? 0 : 1)
      document.documentElement.setAttribute('data-theme', next)
      try {
        localStorage.setItem('pyxeebot-theme', next)
      } catch {
        /* storage can be blocked; the toggle still works for this visit */
      }
      return next
    })
  }, [])

  /* Each project has its own accent colour. Nothing else changes. */
  useEffect(() => {
    document.documentElement.dataset.world = station
  }, [station])

  /* Name the page for the tab strip, history and screen readers. */
  useEffect(() => {
    const s = MAP[station]
    const t = s.tabs.find((x) => x.id === tab)
    const together = station === 'suite' && tab === 'together'
    const where = together ? 'How they relate' : station === 'suite' ? 'Pyxee Suite' : `${t.label} · ${s.name}`
    document.title = station === 'suite' && !together ? 'Pyxee Suite: PyxeeRadio, Pyxee and PyxeeTB' : `${where} · Pyxee Suite`
    if (first.current) {
      first.current = false
      return
    }
    if (station === 'suite') {
      window.scrollTo(0, 0)
      const a = document.activeElement
      if (!a || a === document.body || !document.body.contains(a)) document.getElementById('main')?.focus({ preventScroll: true })
    }
    setAnnounce(together ? 'How they relate' : station === 'suite' ? 'Pyxee Suite overview' : `${s.name}, ${t.label}`)
  }, [station, tab])

  const source = REPOS[station]

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="chrome">
        <div className="chrome-in">
          <p className="brand display" aria-hidden="true">Pyxee Suite</p>
          <Tuner station={station} />
          <div className="chrome-end">
            <button
              type="button"
              className="theme-toggle"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Switch to the light theme' : 'Switch to the dark theme'}
            >
              {theme === 'dark' ? 'Light' : 'Dark'}
            </button>
            {source && (
              <a className="theme-toggle" href={source} target="_blank" rel="noopener noreferrer">
                Source<span className="visually-hidden"> on GitHub (opens in a new tab)</span>
              </a>
            )}
          </div>
        </div>
      </header>

      <main id="main" tabIndex={-1}>
        <h1 className="visually-hidden">Pyxee Suite</h1>
        {station === 'suite' && tab === 'overview' && <Hero theme={theme} />}
        {station === 'suite' && tab === 'together' && <Together />}
        {station === 'radio' && (
          <Station station="radio" tab={tab}>
            <Radio tab={tab} />
          </Station>
        )}
        {station === 'pyxee' && <Pyxee tab={tab} themeIdx={themeIdx} setThemeIdx={setThemeIdx} />}
        {station === 'tb' && (
          <Station station="tb" tab={tab}>
            <TB tab={tab} />
          </Station>
        )}
      </main>

      <footer className="foot">
        <div className="shell foot-row">
          <p>Open-source projects by Pylxyr. Vibe coded with AI. {LICENCES}</p>
          <p>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer">
              All repositories on GitHub<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
      </footer>

      <p className="visually-hidden" role="status" aria-live="polite">
        {announce}
      </p>
    </>
  )
}
