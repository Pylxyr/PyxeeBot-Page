import { createContext, useContext, useEffect, useState } from 'react'

const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
const abs = new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short' })
const day = new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric' })
const dayYear = new Intl.DateTimeFormat('en', { year: 'numeric', month: 'short', day: 'numeric' })
const UNITS = [['year', 31536000], ['month', 2592000], ['week', 604800], ['day', 86400], ['hour', 3600], ['minute', 60]]

export function relative(iso, now) {
  if (!iso) return null
  const s = (new Date(iso).getTime() - now) / 1000
  const a = Math.abs(s)
  if (a < 45) return 'just now'
  for (const [unit, n] of UNITS) if (a >= n || unit === 'minute') return rtf.format(Math.round(s / n), unit)
}
export const absolute = (iso) => abs.format(new Date(iso))
export const shortDate = (d) => day.format(d)
export const longDate = (d) => dayYear.format(d)

/* One clock for the whole page: every relative time re-renders from it, twice a minute. */
const Now = createContext(Date.now())
export function NowProvider({ children }) {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const tick = () => setNow(Date.now())
    const id = setInterval(tick, 30000)
    const vis = () => document.visibilityState === 'visible' && tick()
    document.addEventListener('visibilitychange', vis)
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', vis) }
  }, [])
  return <Now.Provider value={now}>{children}</Now.Provider>
}
export const useNow = () => useContext(Now)

export function RelTime({ iso, fallback = 'unknown' }) {
  const now = useNow()
  if (!iso) return <span>{fallback}</span>
  return <time dateTime={iso} title={absolute(iso)}>{relative(iso, now)}</time>
}
