import { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { gsap, ScrollTrigger, reducedMotion } from './motion'

/* True while the element is on screen. Used to stop timers off screen. */
export function useInView(ref, margin = '120px') {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setSeen(true)
      return
    }
    const io = new IntersectionObserver(([e]) => setSeen(e.isIntersecting), { rootMargin: margin })
    io.observe(el)
    return () => io.disconnect()
  }, [ref, margin])
  return seen
}

/* True the first time the element has been mostly on screen. */
export function useSeenOnce(ref, threshold = 0.35) {
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const el = ref.current
    if (!el || typeof IntersectionObserver === 'undefined') {
      setSeen(true)
      return
    }
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) {
          setSeen(true)
          io.disconnect()
        }
      },
      { threshold },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref, threshold])
  return seen
}

/* ------------------------------------------------------------ text fitting */
let probe
const widthCache = new Map()

/* Width of `text` in em, set in the display face at the given axes. */
export function measureEm(text, wdth, wght) {
  const key = `${text}|${wdth}|${wght}`
  if (widthCache.has(key)) return widthCache.get(key)
  if (!probe) {
    probe = document.createElement('span')
    probe.setAttribute('aria-hidden', 'true')
    probe.style.cssText =
      'position:absolute;left:-9999px;top:0;visibility:hidden;white-space:nowrap;font-size:100px;line-height:1;letter-spacing:-0.015em;font-family:var(--font-display)'
    document.body.appendChild(probe)
  }
  probe.style.fontVariationSettings = `'wdth' ${wdth}, 'wght' ${wght}`
  probe.textContent = text
  const em = probe.getBoundingClientRect().width / 100
  widthCache.set(key, em)
  return em
}

/* Sets the font size so `text` at its widest axes exactly fills the parent. */
export function useFit(ref, text, { wdth = 140, wght = 850, maxVh = 26, fill = 1 } = {}) {
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    let raf = 0
    const fit = () => {
      const parent = el.parentElement
      if (!parent) return
      const cs = getComputedStyle(parent)
      const w = parent.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight)
      const em = measureEm(text, wdth, wght)
      if (!em || !w) return
      const byWidth = (w / em) * 0.992 * fill
      const byHeight = (window.innerHeight * maxVh) / 100
      el.style.fontSize = `${Math.floor(Math.min(byWidth, byHeight))}px`
    }
    const run = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(fit)
    }
    fit()
    const ro = new ResizeObserver(run)
    ro.observe(el.parentElement)
    window.addEventListener('resize', run)
    let alive = true
    const fonts = document.fonts
    if (fonts) {
      fonts.load(`${wght} 100px "Anybody Variable"`).then(() => {
        if (!alive) return
        widthCache.clear()
        run()
      })
      fonts.ready.then(() => alive && (widthCache.clear(), run()))
    }
    return () => {
      alive = false
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('resize', run)
    }
  }, [ref, text, wdth, wght, maxVh, fill])
}

/* A chapter title that widens as it scrolls into the middle of the screen. */
export function useStretch(ref, { from = 56, to = 140, fromW = 500, toW = 850 } = {}) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reducedMotion()) {
      el.style.setProperty('--wd', to)
      el.style.setProperty('--wg', toW)
      return
    }
    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { '--wd': from, '--wg': fromW },
        {
          '--wd': to,
          '--wg': toW,
          ease: 'none',
          scrollTrigger: { trigger: el, start: 'top 98%', end: 'top 38%', scrub: 0.6 },
        },
      )
    })
    return () => ctx.revert()
  }, [ref, from, to, fromW, toW])
}

export function useRefreshOnFonts() {
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, [])
}

export function copyText(text) {
  try {
    if (navigator.clipboard?.writeText) return navigator.clipboard.writeText(text)
  } catch {
    /* fall through */
  }
  return Promise.resolve()
}
