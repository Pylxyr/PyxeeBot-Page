import { useEffect, useRef, useState } from 'react'
import { projects, generated } from './data/projects'
import { reduced } from './fmt'
import Hero from './components/Hero'
import Card from './components/Card'
import Rail from './components/Rail'

/* Each card sits on the one before it. While the next card slides over, the
   one underneath shrinks and darkens (--p, 0 to 1). The card in the middle of
   the screen is the active one. No React state changes while scrolling,
   except when the active card changes. */
function useStack(root, prog, setActive) {
  useEffect(() => {
    const cards = [...root.current.querySelectorAll('.card')]
    const narrow = matchMedia('(max-width: 899px)')
    let raf = 0
    let last = -1
    const tick = () => {
      raf = 0
      const vh = innerHeight
      let found = -1
      cards.forEach((c, i) => {
        const nx = cards[i + 1]
        const p = !nx || narrow.matches || reduced() ? 0 : 1 - Math.min(1, Math.max(0, nx.getBoundingClientRect().top / vh))
        c.style.setProperty('--p', p.toFixed(3))
        const r = c.getBoundingClientRect()
        if (r.top <= vh * 0.5 && r.bottom > vh * 0.5) found = i
      })
      if (found !== last) { last = found; setActive(found) }
      const max = document.documentElement.scrollHeight - vh
      prog.current.style.transform = `scaleX(${max > 0 ? Math.min(1, scrollY / max).toFixed(4) : 0})`
    }
    const on = () => raf || (raf = requestAnimationFrame(tick))
    addEventListener('scroll', on, { passive: true })
    addEventListener('resize', on)
    tick()
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf) }
  }, [root, setActive])
}

export default function App() {
  const stack = useRef(null)
  const prog = useRef(null)
  const [active, setActive] = useState(-1)
  useStack(stack, prog, setActive)
  const built = generated ? new Date(generated).toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric' }) : null

  return (
    <>
      <i className="prog" ref={prog} style={{ '--hue': projects[Math.max(0, active)]?.hue ?? 30 }} aria-hidden="true" />
      <Hero list={projects} />
      <main className="stack" ref={stack} id="projects">
        {projects.map((p, i) => <Card key={p.name} p={p} i={i} n={projects.length} />)}
      </main>
      <Rail list={projects} active={active} />
      <footer className="foot">
        <p>Open source, written with AI assistance. Each repository’s README has its licence and what it has been tested on.</p>
        <p>{built ? `Repository data from the GitHub API, ${built}.` : 'Repository data is read from the GitHub API when the site is built.'}</p>
        <a className="foot-link" href="https://github.com/Pylxyr" target="_blank" rel="noopener noreferrer">
          <span>All repositories</span>
          <svg viewBox="0 0 24 24" width="1em" height="1em" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="square"><path d="M6 18L18 6M8 6h10v10" /></svg>
          <span className="vh"> on GitHub (opens in a new tab)</span>
        </a>
      </footer>
    </>
  )
}
