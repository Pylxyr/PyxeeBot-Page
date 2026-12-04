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
function useStack(root, setActive) {
  useEffect(() => {
    const cards = [...root.current.querySelectorAll('.card')]
    const narrow = matchMedia('(max-width: 899px)')
    let raf = 0
    let last = -1
    const tick = () => {
      raf = 0
      const vh = innerHeight
      cards.forEach((c, i) => {
        const nx = cards[i + 1]
        const p = !nx || narrow.matches || reduced() ? 0 : 1 - Math.min(1, Math.max(0, nx.getBoundingClientRect().top / vh))
        c.style.setProperty('--p', p.toFixed(3))
        const r = c.getBoundingClientRect()
        if (r.top <= vh * 0.5 && r.bottom > vh * 0.5 && last !== i) { last = i; setActive(i) }
      })
      if (cards[0].getBoundingClientRect().top > vh * 0.5 && last !== -1) { last = -1; setActive(-1) }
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
  const [active, setActive] = useState(-1)
  useStack(stack, setActive)
  const built = generated ? new Date(generated).toLocaleDateString('en', { day: 'numeric', month: 'long', year: 'numeric' }) : null

  return (
    <>
      <Hero list={projects} />
      <main className="stack" ref={stack} id="projects">
        {projects.map((p, i) => <Card key={p.name} p={p} i={i} n={projects.length} />)}
      </main>
      <Rail list={projects} active={active} />
      <footer className="foot">
        <p>Open source, written with AI assistance. Each repository’s README has its licence and what it has been tested on.</p>
        <p>{built ? `Repository data from the GitHub API, ${built}.` : 'Repository data is read from the GitHub API when the site is built.'}</p>
        <a href="https://github.com/Pylxyr" target="_blank" rel="noopener noreferrer">All repositories on GitHub<span className="vh"> (opens in a new tab)</span></a>
      </footer>
    </>
  )
}
