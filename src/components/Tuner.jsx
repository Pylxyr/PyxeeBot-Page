import { useCallback, useLayoutEffect, useRef, useState } from 'react'
import { MAP, STATION_ORDER } from '../tabs'
import { href, navigate } from '../lib/route'

/* The station switcher. These are links, because each station has its own
   address (#radio, #pyxee, #tb) and the page changes when you follow one.
   On a wide screen it sits in the top bar. On a phone it moves to the bottom
   edge, where a thumb can reach it.

   A needle slides to the open station, like the needle on a radio dial. It
   is positioned from measurements, so it follows the layout at any size. */

export default function Tuner({ station }) {
  const list = useRef(null)
  const [pos, setPos] = useState({ x: 0, w: 0, ready: false })

  const measure = useCallback(() => {
    const el = list.current?.querySelector('[aria-current="page"]')
    if (el) setPos({ x: el.offsetLeft, w: el.offsetWidth, ready: true })
  }, [])

  useLayoutEffect(() => {
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(list.current)
    document.fonts?.ready.then(measure)
    return () => ro.disconnect()
  }, [station, measure])

  const follow = (e, id) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return
    e.preventDefault()
    navigate(id)
  }

  return (
    <nav className="tuner" aria-label="Projects" ref={list}>
      {STATION_ORDER.map((id) => (
        <a
          key={id}
          href={href(id)}
          className="stop"
          aria-current={id === station ? 'page' : undefined}
          data-label={MAP[id].name}
          aria-label={MAP[id].name}
          onClick={(e) => follow(e, id)}
        >
          <span className="long">{MAP[id].name}</span>
          <span className="short" aria-hidden="true">{MAP[id].short}</span>
        </a>
      ))}
      <span className={`needle${pos.ready ? ' ready' : ''}`} aria-hidden="true" style={{ '--nx': `${pos.x}px`, '--nw': `${pos.w}px` }} />
    </nav>
  )
}
