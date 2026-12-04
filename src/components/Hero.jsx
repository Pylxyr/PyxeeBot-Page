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

export default function Hero({ list }) {
  return (
    <header className="hero">
      <p className="hero-top"><b>Pylxyr</b><span>github.com/Pylxyr</span></p>
      <Prox text="Software written with AI, published as it is." />
      <p className="hero-sub">{list.length} open source projects, written with an AI assistant and published on GitHub.</p>
      <nav className="index" aria-label="Projects">
        <ol>
          {list.map((p, i) => (
            <li key={p.name} style={{ '--hue': p.hue, '--k': i }}>
              <a href={`#${p.name}`}>
                <i aria-hidden="true" />
                <span className="ix-n">{pad(i + 1)}</span>
                <span className="ix-name">{p.name}</span>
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
