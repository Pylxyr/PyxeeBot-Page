import { useEffect, useLayoutEffect, useRef } from 'react'
import { gsap, reducedMotion } from '../lib/motion'
import { navigate } from '../lib/route'
import { measureEm } from '../lib/hooks'
import { STATIONS, SUITE } from '../data'
import Field from './Field'
import '../styles/hero.css'

const LINES = ['Pyxee', 'Suite']
/* Without a hovering pointer the letters never reach full stretch, so on
   touch screens the wordmark is sized to a narrower ceiling and fills more. */
const coarse = () => typeof window !== 'undefined' && window.matchMedia('(pointer: coarse)').matches
const MAX = { wdth: coarse() ? 120 : 150, wght: 900 }

/* Each letter of the wordmark swells toward the pointer. With no pointer
   (touch, keyboard) a slow wave travels through the letters instead. */
function Wordmark({ pointer }) {
  const root = useRef(null)
  const chars = useRef([])

  useLayoutEffect(() => {
    const el = root.current
    if (!el) return
    let raf = 0
    const fit = () => {
      const w = el.clientWidth
      const em = Math.max(...LINES.map((l) => measureEm(l, MAX.wdth, MAX.wght)))
      if (!em || !w) return
      const byW = (w / em) * 0.985
      const byH = window.innerHeight * 0.3
      el.style.fontSize = `${Math.floor(Math.min(byW, byH))}px`
    }
    const run = () => {
      cancelAnimationFrame(raf)
      raf = requestAnimationFrame(fit)
    }
    fit()
    const ro = new ResizeObserver(run)
    ro.observe(el)
    window.addEventListener('resize', run)
    document.fonts?.load(`${MAX.wght} 100px "Anybody Variable"`).then(run)
    document.fonts?.ready.then(run)
    return () => {
      cancelAnimationFrame(raf)
      ro.disconnect()
      window.removeEventListener('resize', run)
    }
  }, [])

  useEffect(() => {
    const els = chars.current.filter(Boolean)
    if (!els.length) return
    const still = reducedMotion()
    const set = (el, wdth, wght, rise = 0) => {
      el.style.fontVariationSettings = `'wdth' ${wdth.toFixed(1)}, 'wght' ${wght.toFixed(0)}`
      if (rise !== 0 || el.dataset.rise) {
        el.style.transform = rise ? `translateY(${(rise * 38).toFixed(1)}%)` : ''
        el.style.opacity = String(1 - rise)
        el.dataset.rise = rise ? '1' : ''
      }
    }
    if (still) {
      els.forEach((el) => {
        set(el, 100, 700)
        el.style.opacity = '1'
      })
      return
    }
    let t = 0
    let intro = 0
    let visible = true
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting))
    io.observe(root.current)
    const centers = new Array(els.length).fill(null)
    let measureAt = 0
    const tick = (_, dtMs) => {
      if (!visible) return
      const dt = dtMs / 1000
      t += dt
      intro = Math.min(1, intro + dt / 1.5)
      const p = pointer.current
      const now = performance.now()
      const live = p.active && now - p.moved < 2200
      if (now > measureAt) {
        els.forEach((el, i) => {
          const r = el.getBoundingClientRect()
          centers[i] = [r.left + r.width / 2, r.top + r.height / 2]
        })
        measureAt = now + 90
      }
      els.forEach((el, i) => {
        const wave = Math.sin(t * 0.95 + i * 0.75)
        let wdth = 88 + wave * 20
        let wght = 560 + wave * 130
        if (live && centers[i]) {
          const dx = (centers[i][0] - p.x) / (window.innerWidth * 0.17)
          const dy = (centers[i][1] - p.y) / (window.innerHeight * 0.28)
          const k = Math.exp(-(dx * dx + dy * dy))
          wdth += (MAX.wdth - wdth) * k
          wght += (MAX.wght - wght) * k
        }
        const local = Math.min(1, Math.max(0, (intro * 1.9 - i * 0.09) / 1))
        const e = 1 - Math.pow(1 - local, 3)
        wdth = 40 + (wdth - 40) * e
        wght = 100 + (wght - 100) * e
        set(el, wdth, wght, 1 - e)
      })
    }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      io.disconnect()
    }
  }, [pointer])

  let k = 0
  return (
    <p className="wordmark display" ref={root} aria-hidden="true">
      {LINES.map((line, li) => (
        <span className={`wm-line wm-${li}`} key={line} aria-hidden="true">
          {line.split('').map((c) => {
            const i = k++
            return (
              <span className="ch" key={i} ref={(n) => (chars.current[i] = n)}>
                {c}
              </span>
            )
          })}
        </span>
      ))}
    </p>
  )
}

export default function Hero({ theme }) {
  const pointer = useRef({ x: -999, y: -999, active: false, moved: 0 })
  const host = useRef(null)

  useEffect(() => {
    const el = host.current
    const move = (e) => {
      const p = pointer.current
      p.x = e.clientX
      p.y = e.clientY
      p.active = true
      p.moved = performance.now()
    }
    const leave = () => (pointer.current.active = false)
    el.addEventListener('pointermove', move)
    el.addEventListener('pointerdown', move)
    el.addEventListener('pointerleave', leave)
    return () => {
      el.removeEventListener('pointermove', move)
      el.removeEventListener('pointerdown', move)
      el.removeEventListener('pointerleave', leave)
    }
  }, [])

  const go = (e, id) => {
    e.preventDefault()
    if (id === 'relate') navigate('suite', 'together')
    else navigate(id)
  }

  return (
    <div className="hero" ref={host}>
      <Field pointer={pointer} theme={theme} />
      <div className="shell hero-inner">
        <Wordmark pointer={pointer} />
        <div className="hero-foot">
          <p className="hero-lede">{SUITE.lede}</p>
          <nav className="stations" aria-label="Projects">
            {STATIONS.map((s) => (
              <a key={s.id} href={`#${s.id}`} className={`station st-${s.id}`} onClick={(e) => go(e, s.id)}>
                <span className="st-name display">{s.name}</span>
                <span className="st-job">{s.job}</span>
              </a>
            ))}
            <a href="#relate" className="station st-relate" onClick={(e) => go(e, 'relate')}>
              <span className="st-name display">How they relate</span>
              <span className="st-job">What connects them, and what does not</span>
            </a>
          </nav>
        </div>
      </div>
    </div>
  )
}
