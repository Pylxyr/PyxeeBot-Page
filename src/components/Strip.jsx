import { useRef } from 'react'
import Meter from './Meter.jsx'
import { RelTime } from '../lib/time.jsx'
import { useReveal } from '../lib/motion.js'

/* One featured project: a unit of the rack. The name is the button that opens the detail; the
   whole unit is its hit area, and the GitHub link sits above it. */
export default function Strip({ p, generated, onOpen }) {
  const ref = useRef(null)
  useReveal(ref)
  const commits = (p.commits ?? []).slice(0, p.first ? 4 : 3)
  const feats = p.features.slice(0, p.first ? 4 : 3)
  return (
    <article ref={ref} className="strip reveal" data-flip={p.name} data-first={p.first || undefined} style={{ '--h': p.hue }}>
      <div className="strip-id">
        <p className="lamp-line"><span className="lamp" aria-hidden="true" />{p.pinned ? 'Pinned' : p.language ?? 'Project'}</p>
        <h3>
          <button type="button" className="strip-open" onClick={(e) => onOpen(p.name, e.currentTarget)}>
            {p.name}
          </button>
        </h3>
        <p className="blurb">{p.blurb}</p>
        <dl className="meta">
          {p.language && <div><dt>Language</dt><dd>{p.language}</dd></div>}
          <div><dt>Updated</dt><dd><RelTime iso={p.pushed} fallback="not yet" /></dd></div>
          {p.release && <div><dt>Release</dt><dd>{p.release.tag}</dd></div>}
        </dl>
        <a className="repo-link" href={p.url} target="_blank" rel="noreferrer noopener" aria-label={`${p.name} on GitHub`}>GitHub</a>
      </div>

      <div className="strip-meter">
        <Meter weeks={p.weeks} generated={generated} size={p.first ? 'md' : 'sm'} label={`${p.name}: commits per week, last 52 weeks`} />
      </div>

      <div className="strip-more">
        {commits.length > 0 && (
          <section aria-label={`Latest commits of ${p.name}`}>
            <h4>Latest commits</h4>
            <ol className="commits">
              {commits.map((c) => (
                <li key={c.sha ?? c.msg}><span className="msg">{c.msg}</span> <span className="when"><RelTime iso={c.date} /></span></li>
              ))}
            </ol>
          </section>
        )}
        {feats.length > 0 && (
          <section aria-label={`Key features of ${p.name}`}>
            <h4>Key features</h4>
            <ul className="feats">{feats.map((f) => <li key={f.title}>{f.title}</li>)}</ul>
          </section>
        )}
        {p.topics?.length > 0 && <ul className="topics" aria-label="Topics">{p.topics.slice(0, 5).map((t) => <li key={t}>{t}</li>)}</ul>}
      </div>

    </article>
  )
}
