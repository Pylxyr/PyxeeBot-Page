/* Shared motion helpers. The page no longer hijacks scrolling: there is no
   smooth-scroll library, and nothing here moves the page by itself. */
import { gsap } from 'gsap'

export const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

export { gsap }
