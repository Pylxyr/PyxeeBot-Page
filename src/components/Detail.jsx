import { useEffect, useMemo, useRef, useState } from 'react'
import Meter from './Meter.jsx'
import { Markdown } from '../lib/markdown.jsx'
import { RelTime, absolute } from '../lib/time.jsx'

const dayKey = (iso) => iso.slice(0, 10)
const dayLabel = new Intl.DateTimeFormat('en', { weekday: 'short', month: 'short', day: 'numeric', year: 'numeric' })

function groupByDay(commits) {
  const groups = []
  for (const c of commits) {
    if (!c.date) continue
    const k = dayKey(c.date)
    const g = groups[groups.length - 1]
    if (g?.key === k) g.items.push(c)
    else groups.push({ key: k, date: c.date, items: [c] })
  }
  return groups
}

const FOCUSABLE = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])'

/* The project detail: a panel that slides over the page. It traps focus, closes on Escape,
   and hands focus back to the strip that opened it. */
export default function Detail({ project: p, generated, onClose }) {
  const ref = useRef(null)
  const [state, setState] = useState('enter')
  const groups = useMemo(() => groupByDay(p.commits ?? []), [p])

  useEffect(() => {
    const raf = requestAnimationFrame(() => setState('open'))
    ref.current?.querySelector('h2')?.focus()
    return () => cancelAnimationFrame(raf)
  }, [])

  const close = () => {
    setState('exit')
    setTimeout(onClose, matchMedia('(prefers-reduced-motion: reduce)').matches ? 100 : 150)
  }

  const onKey = (e) => {
    if (e.key === 'Escape') { e.preventDefault(); close() }
    if (e.key !== 'Tab') return
    const items = [...ref.current.querySelectorAll(FOCUSABLE)].filter((el) => el.offsetParent !== null)
    if (!items.length) return
    const first = items[0]
    const last = items[items.length - 1]
    if (e.shiftKey && (document.activeElement === first || document.activeElement === ref.current.querySelector('h2'))) { e.preventDefault(); last.focus() }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
  }

  const rel = p.release

  return (
    <div className="sheet-wrap" data-state={state} onKeyDown={onKey}>
      <div className="scrim" onClick={close} />
      <aside ref={ref} className="sheet" role="dialog" aria-modal="true" aria-labelledby="detail-title" style={{ '--h': p.hue }}>
        <header className="sheet-head">
          <div>
            <p className="lamp-line"><span className="lamp" aria-hidden="true" />{p.pinned ? 'Pinned project' : p.featured ? 'Project' : 'Repository'}</p>
            <h2 id="detail-title" tabIndex={-1}>{p.name}</h2>
          </div>
          <button type="button" className="btn" onClick={close}>Close<kbd aria-hidden="true">Esc</kbd></button>
        </header>

        <div className="sheet-body">
          <p className="lede">{p.blurb}</p>
          <ul className="facts" aria-label="Facts">
            {p.language && <li><span>Language</span>{p.language}</li>}
            {p.license && <li><span>License</span>{p.license}</li>}
            {p.pushed && <li><span>Updated</span><RelTime iso={p.pushed} /></li>}
            {rel && <li><span>Release</span>{rel.tag}</li>}
            {typeof p.stars === 'number' && <li><span>Stars</span>{p.stars}</li>}
          </ul>
          <p className="actions">
            <a className="btn primary" href={p.url} target="_blank" rel="noreferrer noopener">Open on GitHub</a>
            {rel && <a className="btn" href={rel.url} target="_blank" rel="noreferrer noopener">View release {rel.tag}</a>}
            {p.homepage && <a className="btn" href={p.homepage} target="_blank" rel="noreferrer noopener">Visit site</a>}
          </p>

          <section aria-labelledby="d-activity">
            <h3 id="d-activity">Activity</h3>
            <Meter weeks={p.weeks} generated={generated} size="lg" interactive label={`${p.name}: commits per week, last 52 weeks`} />
            {p.weeks && <p className="hint">Focus the chart and use the arrow keys, or hover it. Bar height is the square root of the count, so quiet weeks stay visible.</p>}
          </section>

          {p.features.length > 0 && (
            <section aria-labelledby="d-features">
              <h3 id="d-features">What the code does</h3>
              <ul className="feature-list">
                {p.features.map((f) => (
                  <li key={f.title}>
                    <h4>{f.title}</h4>
                    <p>{f.text}</p>
                    <p className="where"><span className="sr-only">Found in </span>{f.where}</p>
                  </li>
                ))}
              </ul>
            </section>
          )}

          <section aria-labelledby="d-release">
            <h3 id="d-release">Latest release</h3>
            {rel ? (
              <>
                <p className="release-line">
                  <strong>{rel.name && rel.name !== rel.tag ? `${rel.name} (${rel.tag})` : rel.tag}</strong>
                  {rel.prerelease && <span className="tag">Pre-release</span>}
                  {rel.published && <> <RelTime iso={rel.published} /> <span className="muted">({absolute(rel.published)})</span></>}
                </p>
                {rel.body ? <Markdown text={rel.body} /> : <p className="muted">The notes are not in the data yet. They appear after the next refresh, or on the release page.</p>}
              </>
            ) : (
              <p className="muted">No release published yet. Builds come from the repository itself.</p>
            )}
          </section>

          <section aria-labelledby="d-commits">
            <h3 id="d-commits">Commit timeline</h3>
            {groups.length ? (
              <ol className="timeline">
                {groups.map((g) => (
                  <li key={g.key}>
                    <p className="day"><time dateTime={g.key}>{dayLabel.format(new Date(g.date))}</time></p>
                    <ul>
                      {g.items.map((c) => (
                        <li key={c.sha ?? c.msg + c.date}>
                          {c.url ? <a href={c.url} target="_blank" rel="noreferrer noopener">{c.msg}</a> : c.msg}
                          <span className="when"> <RelTime iso={c.date} /></span>
                        </li>
                      ))}
                    </ul>
                  </li>
                ))}
              </ol>
            ) : (
              <p className="muted">No commits in the data yet.</p>
            )}
            {groups.length > 0 && <p className="hint">The latest {p.commits.length} commits. Older ones are on GitHub.</p>}
          </section>

          {p.topics?.length > 0 && (
            <section aria-labelledby="d-topics">
              <h3 id="d-topics">Topics</h3>
              <ul className="topics">{p.topics.map((t) => <li key={t}>{t}</li>)}</ul>
            </section>
          )}
        </div>
      </aside>
    </div>
  )
}
