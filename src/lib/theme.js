import { useEffect, useState } from 'react'

const KEY = 'pylxyr-theme'

/* 'system' follows the OS; 'light' and 'dark' are a manual choice that is remembered.
   The inline script in index.html applies the stored choice before the first paint. */
export function useTheme() {
  const [theme, setTheme] = useState(() => {
    try { const t = localStorage.getItem(KEY); return t === 'light' || t === 'dark' ? t : 'system' } catch { return 'system' }
  })
  useEffect(() => {
    document.documentElement.dataset.theme = theme
    try { theme === 'system' ? localStorage.removeItem(KEY) : localStorage.setItem(KEY, theme) } catch { /* private mode: the choice lasts for this visit */ }
  }, [theme])
  return [theme, setTheme]
}
