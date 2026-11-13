import { useEffect, useRef } from 'react'

/* Radio static that rises while a seam between two chapters crosses the
   middle of the screen, and fades once you are tuned in. */
export default function Grain() {
  const el = useRef(null)

  useEffect(() => {
    const node = el.current
    const update = () => {
      const vh = window.innerHeight
      let s = 0
      document.querySelectorAll('.wave').forEach((w) => {
        const r = w.getBoundingClientRect()
        if (r.bottom < -vh || r.top > vh * 2) return
        const d = Math.abs(r.top + r.height * 0.5 - vh * 0.5) / (vh * 0.2)
        s = Math.max(s, Math.exp(-d * d))
      })
      node.style.setProperty('--static', (s * 0.2).toFixed(3))
    }
    update()
    window.addEventListener('scroll', update, { passive: true })
    window.addEventListener('resize', update)
    return () => {
      window.removeEventListener('scroll', update)
      window.removeEventListener('resize', update)
    }
  }, [])

  return <div className="grain" ref={el} aria-hidden="true" />
}
