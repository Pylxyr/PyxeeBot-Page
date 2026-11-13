import { useEffect, useRef } from 'react'
import { gsap, motion, reducedMotion } from '../lib/motion'

/* The seam between two worlds. It fills with the colour of the chapter it
   belongs to, so the new world rises into the old one. It swells with
   scroll speed, as if you were turning the dial. */

const W = 1000
const H = 100
const N = 56

function build(t, amp, seed) {
  let d = `M0,${H} L0,`
  const pts = []
  for (let i = 0; i <= N; i++) {
    const x = (i / N) * W
    const y =
      H * 0.55 +
      amp *
        (Math.sin(x * 0.0062 + t * 0.9 + seed) * 0.55 +
          Math.sin(x * 0.0141 - t * 1.25 + seed * 2.1) * 0.3 +
          Math.sin(x * 0.0293 + t * 2.1 + seed * 0.7) * 0.15)
    pts.push([x, y])
  }
  d += pts[0][1].toFixed(1)
  for (let i = 1; i < pts.length; i++) d += ` L${pts[i][0].toFixed(1)},${pts[i][1].toFixed(1)}`
  return d + ` L${W},${H} Z`
}

export default function Wave({ seed = 0 }) {
  const svg = useRef(null)
  const path = useRef(null)

  useEffect(() => {
    const el = svg.current
    const p = path.current
    if (!el || !p) return
    const still = reducedMotion()
    p.setAttribute('d', build(seed * 3, 16, seed))
    if (still) return
    let visible = false
    let amp = 16
    let t = seed * 3
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting), { rootMargin: '200px' })
    io.observe(el)
    const tick = (_, dtMs) => {
      if (!visible) return
      const target = 14 + Math.min(30, Math.abs(motion.velocity) * 2.2)
      amp += (target - amp) * 0.12
      t += (dtMs / 1000) * (1 + Math.min(3, Math.abs(motion.velocity) * 0.15))
      p.setAttribute('d', build(t, amp, seed))
    }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      io.disconnect()
    }
  }, [seed])

  return (
    <svg
      ref={svg}
      className="wave"
      viewBox={`0 0 ${W} ${H}`}
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      <path ref={path} />
    </svg>
  )
}
