import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { PYXEE, THEMES } from '../data'
import { reducedMotion } from '../lib/motion'
import { useMedia } from '../lib/hooks'
import Term from './Term'
import '../styles/pyxee.css'

const BASE = import.meta.env.BASE_URL
const FG = { dark: '#e9eef5', light: '#14171c' }
const SECTIONS = [
  ['overview', 'xl'],
  ['playback', 'wide'],
  ['themes', 'xl'],
  ['install', 'compact'],
]
const SHOTS = { xl: [1440, 900], wide: [1100, 720], compact: [420, 860] }
const shot = (mode, id) => `${BASE}assets/app/${mode}-${id}.webp`

/* ------------------------------------------------------- the app window */
/* Real captures of the Pyxee interface (Playwright against the app's own UI,
   with its demo songs), one per layout and theme. The window changes layout
   as the sections pass, and a new theme fades in once its images are loaded. */
function Stage({ mode, id, label }) {
  const [shown, setShown] = useState({ cur: id, prev: null })
  const box = useRef(null)

  useEffect(() => {
    if (id === shown.cur) return
    let live = true
    let n = 0
    const done = () => {
      if (!live || ++n < 3) return
      setShown((s) => ({ cur: id, prev: s.cur }))
      setTimeout(() => live && setShown((s) => ({ ...s, prev: null })), 900)
    }
    Object.keys(SHOTS).forEach((m) => {
      const im = new Image()
      im.onload = im.onerror = done
      im.src = shot(m, id)
    })
    return () => { live = false }
  }, [id, shown.cur])

  /* The window leans a little toward the pointer. Transform only. */
  const lean = (e) => {
    if (reducedMotion() || !box.current) return
    const r = box.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    box.current.style.setProperty('--ry', `${(x * 5).toFixed(2)}deg`)
    box.current.style.setProperty('--rx', `${(-y * 4).toFixed(2)}deg`)
  }
  const rest = () => box.current?.style.setProperty('--rx', '0deg') || box.current?.style.setProperty('--ry', '0deg')

  return (
    <div className="win" data-mode={mode} ref={box} onPointerMove={lean} onPointerLeave={rest} role="group" aria-label={label}>
      <div className="win-glow" aria-hidden="true" />
      {Object.entries(SHOTS).map(([m, [w, h]]) => (
        <figure key={m} className={`shot shot-${m}`} aria-hidden={m !== mode}>
          {shown.prev && <img src={shot(m, shown.prev)} alt="" width={w} height={h} />}
          <img key={shown.cur} className={shown.prev ? 'fresh' : undefined} src={shot(m, shown.cur)} width={w} height={h} decoding="async"
            alt={m === mode ? `The Pyxee window at the ${m} layout, in the ${label} theme` : ''} loading={m === 'xl' ? 'eager' : 'lazy'} />
        </figure>
      ))}
    </div>
  )
}

/* ----------------------------------------------------- crossfade sketch */
const BARS = 44
const amp = (i, k) => 0.28 + 0.72 * Math.abs(Math.sin(i * 0.9 + k) * Math.cos(i * 0.37 + k * 2))

/* Two songs on one timeline. The overlap is the crossfade length, so with
   crossfade off the second starts exactly where the first ends. */
function Join() {
  const [cf, setCf] = useState(6)
  const total = 30
  const half = 15
  const step = 100 / total
  const bars = useMemo(() => {
    const out = []
    for (let i = 0; i < BARS; i++) {
      const w = (half / BARS)
      const aT = i * w
      const bT = half - cf + i * w
      const aEnd = half - cf
      const aGain = aT < aEnd || cf === 0 ? 1 : Math.max(0, 1 - (aT - aEnd) / cf)
      const bGain = i * w < cf ? i * w / cf : 1
      out.push({ i, ax: aT * step, bx: bT * step, ah: amp(i, 1) * aGain, bh: amp(i, 4) * bGain })
    }
    return out
  }, [cf, step])
  const label = cf === 0 ? 'Off' : `${cf} s`
  const from = (half - cf) * step
  return (
    <figure className="join">
      <svg viewBox="0 0 100 40" preserveAspectRatio="none" role="img" aria-label={`Two songs on a timeline. Crossfade ${label}.`}>
        <rect className="ov" x={from} y="0" width={cf * step} height="40" style={{ transition: 'x .5s, width .5s' }} />
        {bars.map((b) => (
          <g key={b.i}>
            <rect className="ba" x={b.ax} width={step * half / BARS * 0.62} y="4" height="32" style={{ transform: `scaleY(${b.ah})` }} />
            <rect className="bb" x={b.bx} width={step * half / BARS * 0.62} y="4" height="32" style={{ transform: `scaleY(${b.bh})` }} />
          </g>
        ))}
      </svg>
      <figcaption>
        <label htmlFor="px-cf">Crossfade</label>
        <input id="px-cf" type="range" min="0" max="12" step="1" value={cf} onChange={(e) => setCf(Math.max(0, e.target.value < 2 ? 0 : Number(e.target.value)))} aria-valuetext={label} />
        <output htmlFor="px-cf">{label}</output>
      </figcaption>
    </figure>
  )
}

/* -------------------------------------------------------------- the page */
function Pyxee({ tab, themeIdx, setThemeIdx }) {
  const [mode, setMode] = useState('xl')
  const wide = useMedia('(min-width: 1000px)')
  const refs = useRef({})

  /* Which section is being read decides the window's layout. */
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && setMode(SECTIONS.find((x) => x[0] === e.target.dataset.id)[1])),
      { rootMargin: '-42% 0px -42% 0px' },
    )
    Object.values(refs.current).forEach((el) => el && io.observe(el))
    return () => io.disconnect()
  }, [])

  const first = useRef(true)
  useEffect(() => {
    if (first.current) { first.current = false; return }
    refs.current[tab]?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
  }, [tab])

  /* The page takes the picked theme. A new theme is applied at most once per
     800 ms however fast the swatches are pressed. */
  const [applied, setApplied] = useState(themeIdx)
  const last = useRef(0)
  useEffect(() => {
    const id = setTimeout(() => { last.current = performance.now(); setApplied(themeIdx) }, Math.max(0, last.current + 800 - performance.now()))
    return () => clearTimeout(id)
  }, [themeIdx])
  useEffect(() => {
    const r = document.documentElement.style
    const [, scheme, bg, accent] = THEMES[applied]
    const ink = FG[scheme]
    r.setProperty('--bg', bg); r.setProperty('--ink', ink); r.setProperty('--accent', accent); r.colorScheme = scheme
  }, [applied])
  useEffect(() => () => {
    const r = document.documentElement.style
    ;['--bg', '--ink', '--accent'].forEach((k) => r.removeProperty(k))
    r.colorScheme = ''
  }, [])

  const ref = (id) => (el) => (refs.current[id] = el)
  const [name, scheme, , , , about] = THEMES[themeIdx]
  const words = 'Pyxee plays music found online, one song straight into the next.'.split(' ')

  return (
    <div className="px">
      <div className="px-grid">
        <div className="px-sheet">
          <section className="px-sec px-hero" data-id="overview" ref={ref('overview')} aria-labelledby="px-h1">
            <h1 id="px-h1" className="px-h1 display">
              {words.map((w, i) => <span key={i} className="w" style={{ '--d': `${0.12 + i * 0.07}s` }}><span>{w}</span> </span>)}
            </h1>
            <p className="lead">{PYXEE.lead}</p>
            <div className="btn-row">
              <a className="btn solid" href={PYXEE.releases} target="_blank" rel="noopener noreferrer">Download for Windows<span className="visually-hidden"> (opens in a new tab)</span></a>
              <a className="btn" href="#pyxee/install">Build it on Linux</a>
            </div>
            <p className="px-small">Version {PYXEE.version}. {PYXEE.stack} {PYXEE.disclaimer}</p>
          </section>

          <div className="px-stage">
            <Stage mode={wide ? mode : 'compact'} id={THEMES[applied][4]} label={THEMES[applied][0]} />
            <p className="px-note">Captured from the app with its demo songs, at three window sizes. The window changes size as you read.</p>
          </div>

          <section className="px-sec" data-id="playback" ref={ref('playback')} aria-labelledby="px-h-play">
            <h2 id="px-h-play" className="px-h2 display">No gap between songs</h2>
            <p className="prose">{PYXEE.features[0][1]}</p>
            <Join />
            <p className="px-small">Crossfade is optional and off by default. Set it under Settings, then Playback, from 2 to 12 seconds.</p>
            <dl className="px-list">
              {PYXEE.features.slice(1).map(([k, v]) => (
                <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
              ))}
            </dl>
          </section>

          <section className="px-sec" data-id="themes" ref={ref('themes')} aria-labelledby="px-h-theme">
            <h2 id="px-h-theme" className="px-h2 display">Pick a theme, the page follows</h2>
            <p className="prose">Pyxee ships with 24 themes. Pick one and the window and this page change with it. Match system, Color from album art, your own themes and the editor are in the app, under Settings, then Appearance.</p>
            <div className="px-sw" role="group" aria-label="Built-in themes">
              {THEMES.map(([n, s, b, a], i) => (
                <button key={n} type="button" style={{ '--sb': b, '--sa': a }} aria-pressed={i === themeIdx}
                  aria-label={`${n}, ${s}`} title={n} onClick={() => setThemeIdx(i)} />
              ))}
            </div>
            <p className="px-theme display" aria-live="polite">{name} <span>{scheme}</span></p>
            <p className="px-small">{about}.</p>
          </section>

          <section className="px-sec" data-id="install" ref={ref('install')} aria-labelledby="px-h-install">
            <h2 id="px-h-install" className="px-h2 display">Install</h2>
            <h3 className="px-h3">Windows</h3>
            <p className="prose">{PYXEE.windows}</p>
            <p className="px-small">{PYXEE.smartscreen}</p>
            <div className="btn-row">
              <a className="btn solid" href={PYXEE.releases} target="_blank" rel="noopener noreferrer">Latest release<span className="visually-hidden"> (opens in a new tab)</span></a>
            </div>
            <h3 className="px-h3">Linux</h3>
            <p className="prose">{PYXEE.linux}</p>
            <Term lines={PYXEE.linuxCmds} label="Build Pyxee on Arch Linux or CachyOS" />
            <p className="px-small">{PYXEE.linuxOther} <a href={PYXEE.linuxDocs} target="_blank" rel="noopener noreferrer">Pyxee on Linux<span className="visually-hidden"> (opens in a new tab)</span></a></p>
            <h3 className="px-h3">If something goes wrong</h3>
            <Term lines={PYXEE.help} prompt=">" label="Troubleshooting commands" />
            <h3 className="px-h3">Good to know</h3>
            <ul className="px-limits">{PYXEE.limits.map((x) => <li key={x}>{x}</li>)}</ul>
            <dl className="px-list">
              {PYXEE.facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}
            </dl>
          </section>
        </div>
      </div>
    </div>
  )
}

export default memo(Pyxee)
