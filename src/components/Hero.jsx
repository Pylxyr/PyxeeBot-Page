import { useEffect, useRef } from 'react'
import { ago, pad, reduced } from '../fmt'

/* The heading gets heavier toward the pointer: each letter's weight follows
   its distance to the cursor. */
function Prox({ text }) {
  const root = useRef(null)
  useEffect(() => {
    if (reduced()) return
    const chars = [...root.current.querySelectorAll('[data-c]')]
    let pts = []
    let px = -9999
    let py = -9999
    let raf = 0
    const measure = () => { pts = chars.map((c) => { const r = c.getBoundingClientRect(); return [r.left + r.width / 2 + scrollX, r.top + r.height / 2 + scrollY] }) }
    const paint = () => {
      raf = 0
      chars.forEach((c, i) => {
        const d = Math.hypot(px + scrollX - pts[i][0], py + scrollY - pts[i][1])
        c.style.fontVariationSettings = `'wght' ${Math.round(300 + 500 * Math.exp(-((d / 160) ** 2)))}`
      })
    }
    const move = (e) => { px = e.clientX; py = e.clientY; raf ||= requestAnimationFrame(paint) }
    const id = setTimeout(() => document.fonts.ready.then(measure), 1500)
    addEventListener('pointermove', move)
    addEventListener('resize', measure)
    return () => { clearTimeout(id); removeEventListener('pointermove', move); removeEventListener('resize', measure); cancelAnimationFrame(raf) }
  }, [])

  let n = 0
  return (
    <h1 className="prox" ref={root} aria-label={text}>
      {text.split(' ').map((w, wi) => (
        <span className="word" aria-hidden="true" key={wi}>
          {[...w].map((ch, ci) => <span data-c key={ci} style={{ '--n': n++ }}>{ch}</span>)}
        </span>
      ))}
    </h1>
  )
}

const sum = (a) => (a ?? []).reduce((x, y) => x + y, 0)
const squeeze = (w) => (w ? Array.from({ length: 26 }, (_, i) => w[i * 2] + w[i * 2 + 1]) : null)

export default function Hero({ list }) {
  const commits = list.reduce((n, p) => n + sum(p.weeks), 0)
  const langs = [...new Set(list.map((p) => p.language).filter(Boolean))]
  const latest = list.map((p) => p.pushed).filter(Boolean).sort().at(-1)
  return (
    <header className="hero">
      <p className="hero-top"><b>Pylxyr</b><span>github.com/Pylxyr</span></p>
      <div className="hero-main">
        <div>
          <Prox text="Software written with AI, published as it is." />
          <p className="hero-sub">{list.length} open source projects, written with an AI assistant and published on GitHub.</p>
        </div>
        <dl className="stats">
          <div><dt>Projects</dt><dd>{list.length}</dd></div>
          {commits > 0 && <div><dt>Commits, last 52 weeks</dt><dd>{commits}</dd></div>}
          {langs.length > 0 && <div><dt>Languages</dt><dd>{langs.length}</dd></div>}
          {latest && <div><dt>Last push</dt><dd>{ago(latest)}</dd></div>}
        </dl>
      </div>
      <nav className="index" aria-label="Projects">
        <ol>
          {list.map((p, i) => (
            <li key={p.name} style={{ '--hue': p.hue, '--k': i }}>
              <a href={`#${p.name}`}>
                <i aria-hidden="true" />
                <span className="ix-n">{pad(i + 1)}</span>
                <span className="ix-name">{p.name}</span>
                <span className="ix-spark" aria-hidden="true">{squeeze(p.weeks)?.map((v, k) => <b key={k} style={{ '--v': Math.min(1, 0.12 + v / 16), '--j': k }} />)}</span>
                <span className="ix-lang">{p.language ?? ''}</span>
                <span className="ix-when">{ago(p.pushed)}</span>
              </a>
            </li>
          ))}
        </ol>
      </nav>
    </header>
  )
}
