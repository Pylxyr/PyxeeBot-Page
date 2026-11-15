import { useEffect, useState } from 'react'
import { MAP, firstTab } from '../tabs'

/* The address is the state: #radio, #radio/try, #pyxee/themes. Back and
   forward work, and a link to a tab opens that tab. The old section links
   from the earlier version of the page still land somewhere sensible. */

export function parse(hash) {
  const raw = (hash || '').replace(/^#\/?/, '')
  const [s, t] = raw.split('/')
  if (s === 'relate') return { station: 'suite', tab: 'together' }
  if (!MAP[s]) return { station: 'suite', tab: 'overview' }
  const ok = MAP[s].tabs.some((x) => x.id === t)
  return { station: s, tab: ok ? t : firstTab(s) }
}

export function href(station, tab) {
  if (station === 'suite') return tab === 'together' ? '#relate' : '#'
  return `#${station}${tab && tab !== firstTab(station) ? `/${tab}` : ''}`
}

export function navigate(station, tab) {
  const next = href(station, tab)
  if (next === '#') {
    if (location.hash) history.pushState(null, '', location.pathname + location.search)
    window.dispatchEvent(new HashChangeEvent('hashchange'))
    return
  }
  if (location.hash !== next) location.hash = next
}

export function useRoute() {
  const [route, setRoute] = useState(() => parse(location.hash))
  useEffect(() => {
    const on = () => setRoute(parse(location.hash))
    window.addEventListener('hashchange', on)
    window.addEventListener('popstate', on)
    return () => {
      window.removeEventListener('hashchange', on)
      window.removeEventListener('popstate', on)
    }
  }, [])
  return route
}
