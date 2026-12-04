import { useEffect, useRef } from 'react'
import { ago, pad } from '../fmt'

const link = (href, label) => (
  <a href={href} target="_blank" rel="noopener noreferrer">{label}<span className="vh"> (opens in a new tab)</span></a>
)

export default function Card({ p, i, n }) {
  const ref = useRef(null)
  useEffect(() => {
    const el = ref.current
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { el.classList.add('in'); io.disconnect() } }, { threshold: 0.3 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const spot = (e) => {
    const r = ref.current.getBoundingClientRect()
    ref.current.style.setProperty('--mx', `${e.clientX - r.left}px`)
    ref.current.style.setProperty('--my', `${e.clientY - r.top}px`)
  }
  const weeks = p.weeks?.length ? p.weeks : null
  const top = weeks ? Math.max(1, ...weeks) : 1
  const total = weeks ? weeks.reduce((a, b) => a + b, 0) : 0
  const meta = [p.language, p.release?.tag, p.license, p.archived ? 'Archived' : null, p.pushed ? `Updated ${ago(p.pushed)}` : null].filter(Boolean)

  return (
    <article id={p.name} className="card" ref={ref} style={{ '--hue': p.hue, '--i': Math.min(i, 6), '--len': Math.max(5, p.name.length) }} aria-labelledby={`h-${p.name}`} onPointerMove={spot}>
      <div className="c-main">
        <p className="c-no">{pad(i + 1)}<span> / {pad(n)}</span></p>
        <h2 className="c-name" id={`h-${p.name}`}><span>{p.name}</span></h2>
        {p.blurb && <p className="c-blurb">{p.blurb}</p>}
        <ul className="c-meta">{meta.map((m) => <li key={m}>{m}</li>)}</ul>
        <p className="c-links">
          {link(p.url, 'Repository')}
          {p.release && link(p.release.url, 'Latest release')}
          {p.homepage && link(p.homepage, 'Homepage')}
        </p>
      </div>
      <div className="c-plate">
        {weeks && (
          <figure className="pulse" style={{ '--total': total }}>
            <div className="bars" role="img" aria-label={`${total} commits in the last 52 weeks`}>
              {weeks.map((w, k) => <i key={k} style={{ '--k': k, '--v': Math.max(0.05, w / top) }} />)}
            </div>
            <figcaption><b className="count" aria-hidden="true" /><span>commits in the last 52 weeks</span></figcaption>
          </figure>
        )}
        {p.commits?.length > 0 && (
          <ol className="log" aria-label="Latest commits">
            {p.commits.map((c, k) => (
              <li key={k} style={{ '--k': k }}><time>{ago(c.date)}</time><span>{c.msg}</span></li>
            ))}
          </ol>
        )}
        {!weeks && !p.commits?.length && (
          <a className="open" href={p.url} target="_blank" rel="noopener noreferrer">
            <small>Pylxyr / {p.name}</small>
            <svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.2" strokeLinecap="square"><path d="M5 19L19 5M8 5h11v11" /></svg>
            <span>Open on GitHub<span className="vh"> (opens in a new tab)</span></span>
          </a>
        )}
        {p.topics?.length > 0 && <ul className="tags">{p.topics.slice(0, 6).map((t) => <li key={t}>{t}</li>)}</ul>}
      </div>
    </article>
  )
}
