/* Shared motion state and helpers.
   One Lenis instance drives scrolling; everything else reads from here. */
import Lenis from 'lenis'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* Scroll velocity, decaying. Waves read this to swell while you scroll. */
export const motion = { velocity: 0, lenis: null }

let started = false

export function startSmoothScroll() {
  if (started || reducedMotion()) return motion
  started = true
  const lenis = new Lenis({ lerp: 0.1, wheelMultiplier: 0.95 })
  motion.lenis = lenis
  lenis.on('scroll', (e) => {
    motion.velocity = e.velocity
    ScrollTrigger.update()
  })
  gsap.ticker.add((t) => lenis.raf(t * 1000))
  gsap.ticker.lagSmoothing(0)
  return motion
}

export function scrollToY(y, immediate = false) {
  if (motion.lenis) motion.lenis.scrollTo(y, { immediate, duration: 1.4 })
  else window.scrollTo({ top: y, behavior: immediate || reducedMotion() ? 'auto' : 'smooth' })
}

export function scrollToEl(el) {
  if (!el) return
  const y = el.getBoundingClientRect().top + window.scrollY
  scrollToY(y)
}

export { gsap, ScrollTrigger }
