import { useRef } from 'react'
import Meter from './Meter.jsx'
import { RelTime } from '../lib/time.jsx'
import { useReveal } from '../lib/motion.js'

/* A repository in "More": one hairline row, the same opening behaviour as a strip. */
export default function Row({ p, generated, onOpen }) {
  const ref = useRef(null)
  useReveal(ref)
  return (
    <li ref={ref} className="row reveal" data-flip={p.name} style={{ '--h': p.hue }}>
      <h3>
        <button type="button" className="strip-open" onClick={(e) => onOpen(p.name, e.currentTarget)}>
          <span className="lamp" aria-hidden="true" />{p.name}
        </button>
      </h3>
      <p className="blurb">
        {p.blurb}
        {p.archived && <span className="tag">Archived</span>}
      </p>
      <p className="cell"><span className="cell-label">Language</span>{p.language ?? 'Not set'}</p>
      <p className="cell"><span className="cell-label">Updated</span><RelTime iso={p.pushed} fallback="not yet" /></p>
      <div className="row-meter">{p.weeks && <Meter weeks={p.weeks} generated={generated} size="xs" label={`${p.name}: commits per week, last 52 weeks`} />}</div>
      <a className="repo-link" href={p.url} target="_blank" rel="noreferrer noopener" aria-label={`${p.name} on GitHub`}>GitHub</a>
    </li>
  )
}
