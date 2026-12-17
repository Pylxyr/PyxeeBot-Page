import { useEffect, useLayoutEffect, useRef } from 'react'

export const reduced = () => typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches
export const finePointer = () => typeof matchMedia === 'function' && matchMedia('(hover: hover) and (pointer: fine)').matches
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)'

/* Reveal an element once when it scrolls into view (opacity and a small translate, see .reveal). */
export function useReveal(ref) {
  useEffect(() => {
    const el = ref.current
    if (!el) return
    if (reduced() || !('IntersectionObserver' in window)) { el.classList.add('in'); return }
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) { el.classList.add('in'); io.disconnect() }
    }, { rootMargin: '0px 0px -6% 0px' })
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
}

/* FLIP: when the set or order of the [data-flip] children changes, slide each one from where it was
   to where it is (transform only) and fade new ones in. Positions are kept relative to the container. */
export function useFlip(ref, signature) {
  const before = useRef(new Map())
  const measure = () => {
    const box = ref.current?.getBoundingClientRect()
    const map = new Map()
    ref.current?.querySelectorAll('[data-flip]').forEach((el) => {
      const r = el.getBoundingClientRect()
      map.set(el.dataset.flip, { x: r.left - box.left, y: r.top - box.top })
    })
    return map
  }
  useLayoutEffect(() => {
    const after = measure()
    if (!reduced() && before.current.size) {
      ref.current.querySelectorAll('[data-flip]').forEach((el) => {
        const a = before.current.get(el.dataset.flip)
        const b = after.get(el.dataset.flip)
        if (!a) {
          el.animate([{ opacity: 0, transform: 'translateY(8px)' }, { opacity: 1, transform: 'none' }], { duration: 200, easing: EASE })
        } else if (Math.abs(a.x - b.x) > 1 || Math.abs(a.y - b.y) > 1) {
          el.animate([{ transform: `translate(${a.x - b.x}px, ${a.y - b.y}px)` }, { transform: 'none' }], { duration: 300, easing: EASE })
        }
      })
    }
    before.current = after
  }, [signature]) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    let t
    const onResize = () => { clearTimeout(t); t = setTimeout(() => { before.current = measure() }, 150) }
    window.addEventListener('resize', onResize)
    return () => { window.removeEventListener('resize', onResize); clearTimeout(t) }
  }, []) // eslint-disable-line react-hooks/exhaustive-deps
}
