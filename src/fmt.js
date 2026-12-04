const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' })
export function ago(iso) {
  if (!iso) return ''
  const d = Math.round((new Date(iso) - Date.now()) / 864e5)
  if (d > -1) return 'today'
  if (d > -30) return rtf.format(d, 'day')
  if (d > -365) return rtf.format(Math.round(d / 30), 'month')
  return rtf.format(Math.round(d / 365), 'year')
}
export const pad = (n) => String(n).padStart(2, '0')
export const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches
