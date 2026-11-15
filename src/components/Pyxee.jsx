import { useEffect, useRef, useState } from 'react'
import { PYXEE, THEMES } from '../data'
import { useInView } from '../lib/hooks'
import { reducedMotion } from '../lib/motion'
import { navigate } from '../lib/route'
import Term from './Term'
import '../styles/pyxee.css'

const BASE = import.meta.env.BASE_URL
const LOGO = `${BASE}assets/logo-pyxee.png`

/* Text colour for each theme scheme. Background and accent are the real
   values from the app's built-in theme list. */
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
  queue: <Icon fill={false}><path d="M4 6h16M4 12h10M4 18h7M17 14v6l4-3z" /></Icon>,
  gear: <Icon fill={false}><circle cx="12" cy="12" r="3" /><path d="M12 2.5v3M12 18.5v3M2.5 12h3M18.5 12h3M5.3 5.3l2.1 2.1M16.6 16.6l2.1 2.1M5.3 18.7l2.1-2.1M16.6 7.4l2.1-2.1" /></Icon>,
}

const TABS = [
  ['Home', I.home],
  ['Explore', I.explore],
  ['Library', I.library],
  ['Queue', I.queue],
]
const UPNEXT = [
  ['Salt Light', 'Harbour Hands'],
  ['Long Division', 'Paper Moons'],
  ['Weather Report', 'The Lowlands'],
]

/* ---------------------------------------------------------------- the app */
function AppSketch({ mode, playing, onToggle, t, skin }) {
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
    <div className="app" data-mode={mode} style={skin} role="group" aria-label="Sketch of the Pyxee window">
      {!compact && (
        <div className="app-mast" aria-hidden="true">
          <img src={LOGO} alt="" width="22" height="22" />
          <ul className="app-tabs">
            {TABS.map(([n], i) => (
              <li key={n} className={i === 0 ? 'on' : undefined}>{n}</li>
            ))}
          </ul>
          <span className="app-search">{I.search}<span>Search songs, artists</span></span>
          <span className="app-gear">{I.gear}</span>
        </div>
      )}

      <div className="app-body">
        <div className="app-page">
          {compact && (
            <div className="app-top" aria-hidden="true">
              <span className="app-search">{I.search}<span>Search songs, artists</span></span>
              <span className="app-gear">{I.gear}</span>
            </div>
          )}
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

/* ---------------------------------------------------------------- panels */
function Themes({ themeIdx, setThemeIdx }) {
  const [mode, setMode] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 700 ? 'compact' : 'wide'))
  const [playing, setPlaying] = useState(true)
  const [t, setT] = useState(4)
  const sketch = useRef(null)
  const live = useInView(sketch)
  const [name, scheme] = THEMES[themeIdx]

  /* The sketch is a sizeable area, so a new theme is applied at most once
     every 800 ms, however fast the swatches are pressed. */
  const [applied, setApplied] = useState(themeIdx)
  const lastApply = useRef(0)
  useEffect(() => {
    const wait = Math.max(0, lastApply.current + 800 - performance.now())
    const id = setTimeout(() => {
      lastApply.current = performance.now()
      setApplied(themeIdx)
    }, wait)
    return () => clearTimeout(id)
  }, [themeIdx])
  const [, aScheme, aBg, aAccent] = THEMES[applied]
  const skin = { '--bg': aBg, '--ink': FG[aScheme], '--accent': aAccent }

  useEffect(() => {
    if (!live || !playing || reducedMotion()) return
    const id = setInterval(() => setT((v) => v + 0.4), 400)
    return () => clearInterval(id)
  }, [live, playing])

  return (
    <div className="themes-wrap">
      <div className="themes">
        <h3 className="block-title">Pick a theme</h3>
        <p className="soft" style={{ fontSize: 'var(--t-s)', margin: '8px 0 18px', maxWidth: '36em' }}>
          These are Pyxee’s 22 built-in themes. The window sketch below follows your pick. Match system, Color from album art and your
          own themes are in the app, under Settings, then Appearance.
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
              onClick={() => setThemeIdx(i)}
            />
          ))}
        </div>
        <p className="theme-name display" aria-live="polite">
          {name} <span>{scheme}</span>
        </p>
      </div>

      <div ref={sketch}>
        <div className="modes" role="group" aria-label="Window size in the sketch">
          {PYXEE.modes.map((m) => (
            <button key={m.id} type="button" aria-pressed={mode === m.id} onClick={() => setMode(m.id)}>
              {m.label}
            </button>
          ))}
        </div>
        <AppSketch mode={mode} playing={playing} onToggle={() => setPlaying((p) => !p)} t={t} skin={skin} />
        <p className="soft sketch-note">
          A sketch, not a screenshot. The layout follows the app: tabs for Home, Explore, Library and Queue, the page, and a
          player deck, with a queue lane on very wide windows and a dock above a bottom bar on narrow ones.
        </p>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------ the station */
export default function Pyxee({ tab, themeIdx, setThemeIdx }) {
  if (tab === 'themes') return <Themes themeIdx={themeIdx} setThemeIdx={setThemeIdx} />

  if (tab === 'install') {
    return (
      <div className="py-lower">
        <div>
          <h3 className="block-title">Windows</h3>
          <p className="prose" style={{ margin: '14px 0 10px' }}>{PYXEE.windows}</p>
          <p className="prose soft" style={{ fontSize: 'var(--t-s)' }}>{PYXEE.smartscreen}</p>
          <div className="btn-row" style={{ marginTop: 20 }}>
            <a className="btn solid" href={PYXEE.releases} target="_blank" rel="noopener noreferrer">
              Latest release<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </div>

          <h3 className="block-title" style={{ marginTop: 48 }}>Linux</h3>
          <p className="prose" style={{ margin: '14px 0 14px' }}>{PYXEE.linux}</p>
          <Term lines={PYXEE.linuxCmds} label="Build Pyxee on Arch Linux or CachyOS" />
          <p className="prose soft" style={{ fontSize: 'var(--t-s)', marginTop: 16 }}>
            {PYXEE.linuxOther}{' '}
            <a href={PYXEE.linuxDocs} target="_blank" rel="noopener noreferrer">
              Pyxee on Linux<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
          </p>
        </div>
        <div>
          <h3 className="block-title">If something goes wrong</h3>
          <div style={{ marginTop: 16 }}>
            <Term lines={PYXEE.help} prompt=">" label="Troubleshooting commands" />
          </div>
          <h3 className="block-title" style={{ marginTop: 44 }}>Good to know</h3>
          <ul className="pending" style={{ marginTop: 16 }}>
            {PYXEE.limits.map((n) => (
              <li key={n}>{n}</li>
            ))}
          </ul>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="chapter-grid">
        <div>
          <div className="py-head">
            <img className="py-logo" src={LOGO} alt="" width="92" height="92" />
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
            <button type="button" className="btn" onClick={() => navigate('pyxee', 'install')}>
              Build it on Linux
            </button>
          </div>
          <p className="prose soft" style={{ marginTop: 22, fontSize: 'var(--t-s)' }}>{PYXEE.disclaimer}</p>
        </div>
        <dl className="facts">
          {PYXEE.facts.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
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
    </>
  )
}
