import { useId, useMemo, useRef, useState } from 'react'
import { weekStarts, sum } from '../data/projects.js'
import { shortDate, longDate } from '../lib/time.jsx'
import { reduced } from '../lib/motion.js'

const plural = (n, w) => `${n.toLocaleString('en')} ${w}${n === 1 ? '' : 's'}`

/* 52 bars, one per week of commits (oldest first). Bar height follows the square root of the count,
   so a quiet week stays visible next to a busy one; the exact number is in the readout.
   Signature interaction: sweeping the pointer across a meter swells the nearby bars like a graphic
   equalizer (transform only, mouse and pen only, off with reduced motion). */
export default function Meter({ weeks, generated, size = 'sm', interactive = false, wave = false, label }) {
  const id = useId()
  const box = useRef(null)
  const [active, setActive] = useState(null)
  const starts = useMemo(() => weekStarts(generated), [generated])
  const has = Array.isArray(weeks) && weeks.length === 52
  const max = has ? Math.max(...weeks, 1) : 1
  const total = has ? sum(weeks) : 0
  const base = (v) => Math.max(0.05, Math.sqrt(v / max))

  const summary = has
    ? `${plural(total, 'commit')} in the last 52 weeks. Busiest week: ${plural(max, 'commit')}.`
    : 'No weekly activity yet. It appears after the next data refresh.'

  const readout =
    active !== null && has
      ? `Week of ${longDate(starts[active])}: ${plural(weeks[active], 'commit')}`
      : summary

  const swell = (centre) => {
    const bars = box.current?.children
    if (!bars) return
    for (let i = 0; i < bars.length; i++) {
      const g = centre === null ? 0 : Math.exp(-((i - centre) ** 2) / 18)
      const v = weeks[i] > 0 ? base(weeks[i]) : 0.05
      bars[i].style.setProperty('--v', (v + (1 - v) * g * 0.5).toFixed(3))
    }
  }
  const indexAt = (e) => {
    const r = box.current.getBoundingClientRect()
    return Math.min(51, Math.max(0, Math.floor(((e.clientX - r.left) / r.width) * 52)))
  }
  const onMove = (e) => {
    if (!has) return
    const i = indexAt(e)
    setActive(i)
    if (e.pointerType !== 'touch' && !reduced()) swell(((e.clientX - box.current.getBoundingClientRect().left) / box.current.getBoundingClientRect().width) * 52 - 0.5)
  }
  const onLeave = () => { setActive(null); if (has) swell(null) }
  const onKey = (e) => {
    if (!has) return
    const step = { ArrowLeft: -1, ArrowRight: 1, ArrowDown: -1, ArrowUp: 1, PageDown: -4, PageUp: 4 }[e.key]
    if (step !== undefined) { e.preventDefault(); setActive((a) => Math.min(51, Math.max(0, (a ?? 51) + step))) }
    else if (e.key === 'Home') { e.preventDefault(); setActive(0) }
    else if (e.key === 'End') { e.preventDefault(); setActive(51) }
    else if (e.key === 'Escape' && active !== null) { e.stopPropagation(); setActive(null) }
  }

  return (
    <figure className={`meter meter-${size}${wave ? ' wave' : ''}${has ? '' : ' empty'}`}>
      {(size === 'sm' || size === 'md') && <p className="meter-title" aria-hidden="true">Commits per week</p>}
      <div
        ref={box}
        className="bars"
        role="group"
        aria-label={label ?? 'Commits per week, last 52 weeks'}
        aria-describedby={`${id}-r`}
        tabIndex={interactive && has ? 0 : undefined}
        onPointerMove={has ? onMove : undefined}
        onPointerLeave={has ? onLeave : undefined}
        onPointerDown={has ? onMove : undefined}
        onKeyDown={interactive ? onKey : undefined}
        onBlur={interactive ? () => setActive(null) : undefined}
      >
        {(has ? weeks : Array.from({ length: 52 }, () => 0)).map((v, i) => (
          <i
            key={i}
            className={`${v === 0 ? 'zero' : ''}${active === i ? ' on' : ''}`}
            style={{ '--v': has && v > 0 ? base(v).toFixed(3) : 0.05, '--i': i }}
          />
        ))}
      </div>
      <figcaption className="axis" aria-hidden="true">
        <span>{shortDate(starts[0])}</span>
        <span>{shortDate(starts[51])}</span>
      </figcaption>
      <p id={`${id}-r`} className="readout" aria-live={interactive ? 'polite' : 'off'}>
        {readout}
      </p>
    </figure>
  )
}
