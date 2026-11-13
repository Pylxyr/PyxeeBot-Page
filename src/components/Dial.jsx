import { useCallback, useEffect, useRef, useState } from 'react'
import { scrollToEl, scrollToY } from '../lib/motion'
import '../styles/dial.css'

/* The dial is the page's navigation and its scroll bar. The needle sits at
   your place in the page, the stations sit where their chapters sit, and
   you can drag the needle to scrub. */

const STATIONS = [
  { id: 'radio', label: 'PyxeeRadio', short: 'Radio' },
  { id: 'pyxee', label: 'Pyxee', short: 'Pyxee' },
  { id: 'tb', label: 'PyxeeTB', short: 'TB' },
]

const READOUT = {
  top: 'Pyxee Suite',
  radio: 'PyxeeRadio',
  pyxee: 'Pyxee',
  tb: 'PyxeeTB',
  relate: 'Together',
}

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v))

export default function Dial({ theme, onToggleTheme }) {
  const track = useRef(null)
  const [spots, setSpots] = useState({})
  const [active, setActive] = useState('top')
  const activeRef = useRef('top')
  const bounds = useRef([])
  const max = useRef(1)
  const dragging = useRef(false)

  const measure = useCallback(() => {
    const vh = window.innerHeight
    max.current = Math.max(1, document.documentElement.scrollHeight - vh)
    const next = {}
    const list = []
    ;['top', 'radio', 'pyxee', 'tb', 'relate'].forEach((id) => {
      const el = document.getElementById(id)
      if (!el) return
      const top = el.getBoundingClientRect().top + window.scrollY
      list.push({ id, top, bottom: top + el.offsetHeight })
      if (STATIONS.some((s) => s.id === id)) {
        const centre = top + el.offsetHeight / 2 - vh / 2
        next[id] = clamp(centre / max.current)
      }
    })
    bounds.current = list
    setSpots(next)
  }, [])

  const update = useCallback(() => {
    const y = window.scrollY
    const p = clamp(y / max.current)
    track.current?.style.setProperty('--p', p.toFixed(4))
    const mid = y + window.innerHeight * 0.5
    let found = 'top'
    for (const b of bounds.current) if (mid >= b.top && mid < b.bottom) found = b.id
    if (mid >= (bounds.current.at(-1)?.bottom ?? Infinity)) found = 'relate'
    if (found !== activeRef.current) {
      activeRef.current = found
      setActive(found)
    }
  }, [])

  useEffect(() => {
    measure()
    update()
    const onResize = () => {
      measure()
      update()
    }
    const late = setTimeout(onResize, 600)
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', onResize)
    window.addEventListener('load', onResize)
    const ro = new ResizeObserver(onResize)
    ro.observe(document.body)
    document.fonts?.ready.then(onResize)
    return () => {
      clearTimeout(late)
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', onResize)
      window.removeEventListener('load', onResize)
      ro.disconnect()
    }
  }, [measure, update])

  /* Dragging the track scrubs the page. */
  const scrub = (e) => {
    const r = track.current.getBoundingClientRect()
    const p = clamp((e.clientX - r.left) / r.width)
    scrollToY(p * max.current, true)
  }
  const down = (e) => {
    if (e.target.closest('.dial-st')) return
    dragging.current = true
    track.current.setPointerCapture(e.pointerId)
    track.current.classList.add('is-drag')
    scrub(e)
  }
  const move = (e) => dragging.current && scrub(e)
  const up = (e) => {
    dragging.current = false
    track.current?.classList.remove('is-drag')
    try {
      track.current.releasePointerCapture(e.pointerId)
    } catch {
      /* already released */
    }
  }

  const go = (id) => scrollToEl(document.getElementById(id))

  return (
    <nav className="dial" aria-label="Projects">
      <span className="dial-read" aria-hidden="true">
        {READOUT[active]}
      </span>
      <div
        className="dial-track"
        ref={track}
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
      >
        <div className="dial-ticks" aria-hidden="true" />
        {STATIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            className="dial-st"
            style={{ left: `${(spots[s.id] ?? 0.5) * 100}%` }}
            aria-current={active === s.id ? 'true' : undefined}
            aria-label={s.label}
            onClick={() => go(s.id)}
          >
            <span className="long" aria-hidden="true">{s.label}</span>
            <span className="short" aria-hidden="true">{s.short}</span>
          </button>
        ))}
        <div className="dial-needle" aria-hidden="true" />
      </div>
      <button
        type="button"
        className="dial-theme"
        onClick={onToggleTheme}
        aria-label={theme === 'dark' ? 'Switch to the light theme' : 'Switch to the dark theme'}
      >
        {theme === 'dark' ? 'Light' : 'Dark'}
      </button>
    </nav>
  )
}
