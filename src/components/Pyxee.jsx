import { useEffect, useRef, useState } from 'react'
import { PYXEE, THEMES } from '../data'
import { useInView, useSeenOnce } from '../lib/hooks'
import { reducedMotion } from '../lib/motion'
import Title from './Title'
import Wave from './Wave'
import Term from './Term'
import '../styles/pyxee.css'

const BASE = import.meta.env.BASE_URL
const LOGO = `${BASE}assets/logo-pyxee.png`

/* Text colour for each theme scheme. The background and accent are the
   real values from the app's built-in theme list. */
const FG = { dark: '#e9eef5', light: '#14171c' }

const LYRICS = [
  'The lights come on along the river',
  'Every window hums in blue',
  'Hold the signal, keep it steady',
  'Nothing here is passing through',
  'Stay a little, let it play',
  'Morning finds us humming too',
]
const LINE_S = 2.6

const Icon = ({ d, fill = true, children }) => (
  <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" focusable="false"
    fill={fill ? 'currentColor' : 'none'} stroke={fill ? 'none' : 'currentColor'} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    {d ? <path d={d} /> : children}
  </svg>
)
const I = {
  play: <Icon d="M8 5v14l11-7z" />,
  pause: <Icon d="M7 5h4v14H7zM13 5h4v14h-4z" />,
  prev: <Icon d="M6 5h2v14H6zM20 5v14L9 12z" />,
  next: <Icon d="M16 5h2v14h-2zM4 5v14l11-7z" />,
  home: <Icon fill={false} d="M4 11l8-7 8 7v9h-5v-6H9v6H4z" />,
  explore: <Icon fill={false}><circle cx="12" cy="12" r="9" /><path d="M15.5 8.5l-2 5-5 2 2-5z" /></Icon>,
  library: <Icon fill={false}><path d="M5 5v14M10 5v14M15 7l4 12" /></Icon>,
  search: <Icon fill={false}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4.5 4.5" /></Icon>,
  gear: <Icon fill={false}><circle cx="12" cy="12" r="3" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" /></Icon>,
}

const TABS = [
  ['Home', I.home],
  ['Explore', I.explore],
  ['Library', I.library],
  ['Search', I.search],
]
const UPNEXT = [
  ['Salt Light', 'Harbour Hands'],
  ['Long Division', 'Paper Moons'],
  ['Weather Report', 'The Lowlands'],
]

/* ---------------------------------------------------------------- the app */
function AppSketch({ mode, playing, onToggle, t }) {
  const total = LYRICS.length * LINE_S
  const idx = Math.floor((t % total) / LINE_S)
  const prog = (t % total) / total
  const compact = mode === 'compact'

  const Controls = (
    <div className="ctl">
      <span className="ctl-b" aria-hidden="true">{I.prev}</span>
      <button type="button" className="ctl-play" onClick={onToggle} aria-pressed={playing} aria-label={playing ? 'Pause the sketch' : 'Play the sketch'}>
        {playing ? I.pause : I.play}
      </button>
      <span className="ctl-b" aria-hidden="true">{I.next}</span>
    </div>
  )

  return (
    <div className="app" data-mode={mode} role="group" aria-label="Sketch of the Pyxee window">
      {!compact && (
        <div className="app-mast">
          <img src={LOGO} alt="" width="22" height="22" />
          <ul className="app-tabs">
            {TABS.map(([n], i) => (
              <li key={n} className={i === 0 ? 'on' : undefined}>{n}</li>
            ))}
          </ul>
          <span className="app-gear" aria-hidden="true">{I.gear}</span>
        </div>
      )}

      <div className="app-body">
        <div className="app-page">
          <p className="np-title">Blue Hours</p>
          <p className="np-by">Nobody in Particular. Placeholder lyrics.</p>
          <div className="lyr" aria-hidden="true">
            <ul style={{ '--i': idx }}>
              {LYRICS.map((l, i) => (
                <li key={l} className={i === idx ? 'cur' : i < idx ? 'past' : undefined}>{l}</li>
              ))}
            </ul>
          </div>
        </div>
        {mode === 'xl' && (
          <aside className="app-lane" aria-hidden="true">
            <p className="lane-h">Up next</p>
            {UPNEXT.map(([a, b]) => (
              <p className="lane-i" key={a}><b>{a}</b><span>{b}</span></p>
            ))}
          </aside>
        )}
      </div>

      {compact ? (
        <>
          <div className="app-dock">
            <span className="dock-t"><b>Blue Hours</b><span>Nobody in Particular</span></span>
            {Controls}
            <i className="dock-prog" style={{ width: `${prog * 100}%` }} />
          </div>
          <ul className="app-bottom" aria-hidden="true">
            {TABS.map(([n, ic], i) => (
              <li key={n} className={i === 0 ? 'on' : undefined}>{ic}<span>{n}</span></li>
            ))}
          </ul>
        </>
      ) : (
        <div className="app-deck">
          <i className="deck-prog" style={{ width: `${prog * 100}%` }} />
          <span className="dock-t"><b>Blue Hours</b><span>Nobody in Particular</span></span>
          {Controls}
          <span className="deck-time" aria-hidden="true">{Math.floor((t % total) / 60)}:{String(Math.floor(t % 60)).padStart(2, '0')}</span>
        </div>
      )}
    </div>
  )
}

/* ------------------------------------------------------------ the chapter */
export default function Pyxee() {
  const sec = useRef(null)
  const [themeIdx, setThemeIdx] = useState(0)
  const [mode, setMode] = useState('wide')
  const [playing, setPlaying] = useState(true)
  const [t, setT] = useState(4)
  const touched = useRef(false)
  const [sweeping, setSweeping] = useState(false)
  const live = useInView(sec)
  const seen = useSeenOnce(sec, 0.25)

  /* The sweep: the first time you arrive, the chapter runs through every
     built-in theme once and settles on Ink, the default. */
  useEffect(() => {
    if (!seen || reducedMotion()) return
    let i = 0
    setSweeping(true)
    const stop = () => setSweeping(false)
    const id = setInterval(() => {
      if (touched.current) {
        clearInterval(id)
        return stop()
      }
      i += 1
      if (i >= THEMES.length) {
        setThemeIdx(0)
        clearInterval(id)
        return setTimeout(stop, 200)
      }
      setThemeIdx(i)
    }, 190)
    return () => {
      clearInterval(id)
      stop()
    }
  }, [seen])

  useEffect(() => {
    if (!live || !playing || reducedMotion()) return
    const id = setInterval(() => setT((v) => v + 0.2), 200)
    return () => clearInterval(id)
  }, [live, playing])

  const [name, scheme, bg, accent] = THEMES[themeIdx]
  const style = { '--bg': bg, '--ink': FG[scheme], '--accent': accent }

  return (
    <section id="pyxee" ref={sec} className={`chapter w-pyxee${sweeping ? ' sweeping' : ''}`} style={style} aria-labelledby="pyxee-title">
      <Wave seed={2.6} />
      <div className="shell">
        <Title id="pyxee-title" maxVh={27}>Pyxee</Title>

        <div className="chapter-grid">
          <div>
            <div className="py-head">
              <img className={`py-logo${playing ? ' spin' : ''}`} src={LOGO} alt="" width="92" height="92" />
              <p className="py-tag display">
                <span>Search it.</span>
                <span>Queue it.</span>
                <span>Let it play.</span>
              </p>
            </div>
            <p className="lead" style={{ marginTop: 28 }}>{PYXEE.lead}</p>
            <p className="prose soft" style={{ marginTop: 14, fontSize: 'var(--t-s)' }}>
              Version {PYXEE.version}. {PYXEE.stack}
            </p>
            <div className="btn-row" style={{ marginTop: 24 }}>
              <a className="btn solid" href={PYXEE.releases} target="_blank" rel="noopener noreferrer">
                Download for Windows<span className="visually-hidden"> (opens in a new tab)</span>
              </a>
              <a className="btn" href="https://github.com/Pylxyr/Pyxee" target="_blank" rel="noopener noreferrer">
                Source on GitHub<span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </div>

            <div className="themes">
              <h3 className="block-title">Pick a theme</h3>
              <p className="soft" style={{ fontSize: 'var(--t-s)', margin: '6px 0 16px' }}>
                These are Pyxee’s 22 built-in themes. This whole chapter follows your pick.
              </p>
              <div className="swatches" role="group" aria-label="Built-in themes">
                {THEMES.map(([n, s, b, a], i) => (
                  <button
                    key={n}
                    type="button"
                    className="sw"
                    style={{ '--sb': b, '--sa': a }}
                    aria-pressed={i === themeIdx}
                    aria-label={`${n}, ${s}`}
                    title={n}
                    onClick={() => {
                      touched.current = true
                      setSweeping(false)
                      setThemeIdx(i)
                    }}
                  />
                ))}
              </div>
              <p className="theme-name display" aria-live="polite">
                {name} <span>{scheme}</span>
              </p>
            </div>
          </div>

          <div>
            <div className="modes" role="group" aria-label="Window size in the sketch">
              {PYXEE.modes.map((m) => (
                <button key={m.id} type="button" aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>
                  {m.label}
                </button>
              ))}
            </div>
            <AppSketch mode={mode} playing={playing} onToggle={() => setPlaying((p) => !p)} t={t} />
            <p className="soft sketch-note">
              A sketch, not a screenshot. The layout follows the app: a masthead, the page and a player deck, with a queue
              lane on very wide windows and a dock above a bottom bar on narrow ones.
            </p>
          </div>
        </div>

        <div className="sub">
          <h3 className="block-title">What it does</h3>
          <div className="feats">
            {PYXEE.features.map(([n, d]) => (
              <div key={n} className="feat">
                <h4 className="feat-title display">{n}</h4>
                <p>{d}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="sub py-lower">
          <div>
            <h3 className="block-title">Install</h3>
            <p className="prose" style={{ margin: '16px 0 12px' }}>{PYXEE.install}</p>
            <p className="prose soft" style={{ fontSize: 'var(--t-s)', marginBottom: 22 }}>{PYXEE.smartscreen}</p>
            <p className="soft" style={{ fontSize: 'var(--t-s)', margin: '0 0 8px' }}>If something goes wrong:</p>
            <Term lines={PYXEE.help} prompt=">" label="Troubleshooting commands" />
            <p className="prose soft" style={{ fontSize: 'var(--t-s)', marginTop: 20 }}>{PYXEE.disclaimer}</p>
            <p className="prose soft" style={{ fontSize: 'var(--t-s)', marginTop: 10 }}>{PYXEE.licence}</p>
          </div>
          <div>
            <h3 className="block-title">Not back yet</h3>
            <p className="prose" style={{ margin: '16px 0 14px' }}>
              Pyxee moved from Tauri and Svelte to Flutter and Rust, and not everything made the trip. These are still on
              the list.
            </p>
            <ul className="pending">
              {PYXEE.notBack.map((n) => (
                <li key={n}>{n}</li>
              ))}
            </ul>
            <h3 className="block-title" style={{ marginTop: 40 }}>Linux</h3>
            <p className="prose" style={{ marginTop: 14 }}>{PYXEE.linux}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
