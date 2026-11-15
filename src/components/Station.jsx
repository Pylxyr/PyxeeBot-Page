import { useEffect, useRef } from 'react'
import { MAP } from '../tabs'
import { href, navigate } from '../lib/route'
import { useMedia } from '../lib/hooks'
import Title from './Title'
import Tabs from './Tabs'

/* One station: its name, a set of tabs, and the tab that is open.

   Wide screens: the tabs are an index in a column beside the content, each
   with a line saying what is inside. Narrower screens: the same tabs become
   a row that stays under the top bar while you read. Phones: the row scrolls
   sideways. */

export default function Station({ station, tab, children, maxVh = 17 }) {
  const meta = MAP[station]
  const wide = useMedia('(min-width: 1000px)')
  const body = useRef(null)
  const panel = useRef(null)
  const prev = useRef({ station, tab, first: true })

  useEffect(() => {
    const p = prev.current
    if (p.first) {
      p.first = false
      return
    }
    if (p.station !== station) {
      window.scrollTo(0, 0)
    } else if (p.tab !== tab && body.current) {
      const top = body.current.getBoundingClientRect().top + window.scrollY - 70
      if (window.scrollY > top) window.scrollTo(0, Math.max(0, top))
    }
    p.station = station
    p.tab = tab
    /* If the control that was used has gone (a link inside the page), put
       focus on the new content so keyboard and screen reader users are
       not left at the top of the document. */
    const a = document.activeElement
    if (!a || a === document.body || !document.body.contains(a)) panel.current?.focus({ preventScroll: true })
  }, [station, tab])

  /* Keep the open tab in view when the row scrolls sideways. */
  useEffect(() => {
    const el = document.querySelector('.subtabs [aria-selected="true"]')
    const row = el?.parentElement
    if (!el || !row || row.scrollWidth <= row.clientWidth) return
    row.scrollTo({ left: el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2, behavior: 'auto' })
  }, [tab, station])

  const go = (id) => navigate(station, id)

  return (
    <section className="station-page" aria-labelledby="station-title">
      <div className="shell">
        <Title key={station} id="station-title" maxVh={maxVh}>
          {meta.name}
        </Title>
        <div className="station-body" ref={body}>
          <Tabs
            className="subtabs"
            label={`${meta.name} sections`}
            tabs={meta.tabs}
            value={tab}
            onChange={go}
            idPrefix={`sub-${station}`}
            panelId="panel"
            orientation={wide ? 'vertical' : 'horizontal'}
          />
          <div
            className="panel"
            id="panel"
            role="tabpanel"
            tabIndex={-1}
            ref={panel}
            aria-labelledby={`sub-${station}-tab-${tab}`}
            key={`${station}/${tab}`}
          >
            {children}
          </div>
        </div>
      </div>
    </section>
  )
}

export { href }
