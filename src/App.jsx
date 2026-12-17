import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { loadProjects, sum } from './data/projects.js'
import { NowProvider, RelTime, useNow } from './lib/time.jsx'
import { useTheme } from './lib/theme.js'
import { useFlip } from './lib/motion.js'
import { Brand, ThemeSwitch } from './components/Header.jsx'
import Toolbar, { RECENT } from './components/Toolbar.jsx'
import Meter from './components/Meter.jsx'
import Strip from './components/Strip.jsx'
import Row from './components/Row.jsx'
import Detail from './components/Detail.jsx'

const { projects, generated } = loadProjects()
const PROFILE = 'https://github.com/Pylxyr'

const hay = (p) => [p.name, p.blurb, p.language, ...(p.topics ?? []), ...p.features.map((f) => `${f.title} ${f.text}`)].join(' ').toLowerCase()
const INDEX = new Map(projects.map((p) => [p.name, hay(p)]))
const hashName = () => decodeURIComponent(location.hash.replace(/^#\/?/, '')).toLowerCase()

function Shell() {
  const now = useNow()
  const [theme, setTheme] = useTheme()
  const [q, setQ] = useState('')
  const [lang, setLang] = useState('')
  const [recent, setRecent] = useState('any')
  const [sort, setSort] = useState('featured')
  const [openName, setOpenName] = useState(() => projects.find((p) => p.name.toLowerCase() === hashName())?.name ?? null)
  const searchRef = useRef(null)
  const trigger = useRef(null)
  const listRef = useRef(null)

  const languages = useMemo(() => {
    const count = new Map()
    projects.forEach((p) => p.language && count.set(p.language, (count.get(p.language) ?? 0) + 1))
    return [...count].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([l]) => l)
  }, [])

  const days = RECENT.find(([v]) => v === recent)[2]
  const dirty = Boolean(q || lang || recent !== 'any')
  const reset = () => { setQ(''); setLang(''); setRecent('any') }

  const matches = useMemo(() => {
    const words = q.toLowerCase().split(/\s+/).filter(Boolean)
    return projects.filter((p) => {
      if (lang && p.language !== lang) return false
      if (days !== Infinity && !(p.pushed && now - new Date(p.pushed).getTime() <= days * 864e5)) return false
      const h = INDEX.get(p.name)
      return words.every((w) => h.includes(w))
    })
  }, [q, lang, days, now])

  const featured = matches.filter((p) => p.featured)
  const more = matches.filter((p) => !p.featured)
  const flat = useMemo(() => {
    const by = sort === 'name' ? (a, b) => a.name.localeCompare(b.name) : (a, b) => (b.pushed ?? '').localeCompare(a.pushed ?? '') || a.name.localeCompare(b.name)
    return [...matches].sort(by)
  }, [matches, sort])

  const signature = `${sort}|${(sort === 'featured' ? [...featured, ...more] : flat).map((p) => p.name).join(',')}`
  useFlip(listRef, signature)

  /* "/" focuses the search from anywhere outside a text field. */
  useEffect(() => {
    const onKey = (e) => {
      if (e.key !== '/' || e.ctrlKey || e.metaKey || e.altKey || openName) return
      const t = e.target
      if (t.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)) return
      e.preventDefault()
      searchRef.current?.focus()
      searchRef.current?.select()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [openName])

  /* The detail has its own address (#/Name), so Back closes it and a link can open it. */
  useEffect(() => {
    const sync = () => {
      const p = projects.find((x) => x.name.toLowerCase() === hashName())
      setOpenName(p?.name ?? null)
    }
    window.addEventListener('hashchange', sync)
    window.addEventListener('popstate', sync)
    return () => { window.removeEventListener('hashchange', sync); window.removeEventListener('popstate', sync) }
  }, [])

  useEffect(() => { document.documentElement.classList.toggle('locked', Boolean(openName)) }, [openName])

  const open = useCallback((name, el) => {
    trigger.current = el
    history.pushState({ detail: true }, '', `#/${name}`)
    setOpenName(name)
  }, [])

  /* Opened from a click: Back is the natural way out. Opened from a link: just drop the hash. */
  const close = useCallback(() => {
    if (history.state?.detail) history.back()
    else { history.replaceState(null, '', location.pathname + location.search); setOpenName(null) }
  }, [])

  const wasOpen = useRef(false)
  useEffect(() => {
    if (wasOpen.current && !openName) {
      const el = trigger.current?.isConnected ? trigger.current : null
      ;(el ?? document.getElementById('top'))?.focus({ preventScroll: false })
    }
    wasOpen.current = Boolean(openName)
  }, [openName])

  const current = projects.find((p) => p.name === openName)
  const weeks = useMemo(() => {
    const have = projects.filter((p) => Array.isArray(p.weeks) && p.weeks.length === 52)
    return have.length ? Array.from({ length: 52 }, (_, i) => have.reduce((s, p) => s + p.weeks[i], 0)) : null
  }, [])
  const lastPush = projects.reduce((m, p) => (p.pushed && p.pushed > m ? p.pushed : m), '')
  const yearTotal = weeks ? sum(weeks) : 0
  const none = matches.length === 0

  return (
    <>
      <div className="app" inert={Boolean(current)}>
        <header className="top">
          <div className="page bar">
            <Brand />
            <ThemeSwitch theme={theme} setTheme={setTheme} />
          </div>
        </header>

        <main id="top" tabIndex={-1}>
          <section className="page masthead" aria-labelledby="title">
            <h1 id="title">Pylxyr</h1>
            <p className="lede">Open source projects, written with AI assistance. Each one has its own repository, code and releases.</p>
            {lastPush && (
              <p className="live">
                Last push <RelTime iso={lastPush} />.
                {yearTotal > 0 && <> {yearTotal.toLocaleString('en')} commits in the past year across {projects.length} public repositories.</>}
              </p>
            )}
            <Meter weeks={weeks} generated={generated} size="xl" interactive wave label="All repositories: commits per week, last 52 weeks" />
          </section>

          <div className="page">
            <Toolbar
              q={q} setQ={setQ} searchRef={searchRef} lang={lang} setLang={setLang} languages={languages}
              recent={recent} setRecent={setRecent} sort={sort} setSort={setSort}
              shown={matches.length} total={projects.length} dirty={dirty} reset={reset}
            />

            <div ref={listRef} className="list">
              {projects.length === 0 && (
                <section className="empty">
                  <h2>No projects loaded</h2>
                  <p>The data file is empty. Run <code>npm run snapshot</code>, or read the projects on GitHub.</p>
                  <a className="btn primary" href={PROFILE}>Open GitHub profile</a>
                </section>
              )}

              {projects.length > 0 && none && (
                <section className="empty" data-flip="empty">
                  <h2>No projects match</h2>
                  <p>Try a broader search or reset the filters.</p>
                  <button type="button" className="btn primary" onClick={reset}>Clear all filters</button>
                </section>
              )}

              {sort === 'featured' ? (
                <>
                  {featured.length > 0 && (
                    <section aria-labelledby="h-projects" className="rack-section">
                      <div className="section-head" data-flip="h-projects">
                        <h2 id="h-projects">Projects</h2>
                        <p>{featured.length} of {projects.filter((p) => p.featured).length} featured projects.</p>
                      </div>
                      <div className="rack">
                        {featured.map((p) => <Strip key={p.name} p={p} generated={generated} onOpen={open} />)}
                      </div>
                    </section>
                  )}
                  {more.length > 0 && (
                    <section aria-labelledby="h-more" className="more-section">
                      <div className="section-head" data-flip="h-more">
                        <h2 id="h-more">More</h2>
                        <p>Other public repositories. New ones appear here by themselves.</p>
                      </div>
                      <div className="more-head" aria-hidden="true"><span>Name</span><span>About</span><span>Language</span><span>Updated</span><span>Activity</span><span /></div>
                      <ul className="more-list">
                        {more.map((p) => <Row key={p.name} p={p} generated={generated} onOpen={open} />)}
                      </ul>
                    </section>
                  )}
                </>
              ) : (
                flat.length > 0 && (
                  <section aria-labelledby="h-all" className="more-section">
                    <div className="section-head" data-flip="h-all">
                      <h2 id="h-all">All projects</h2>
                      <p>{sort === 'name' ? 'In alphabetical order.' : 'Most recently pushed first.'}</p>
                    </div>
                    <div className="more-head" aria-hidden="true"><span>Name</span><span>About</span><span>Language</span><span>Updated</span><span>Activity</span><span /></div>
                    <ul className="more-list">
                      {flat.map((p) => <Row key={p.name} p={p} generated={generated} onOpen={open} />)}
                    </ul>
                  </section>
                )
              )}
            </div>
          </div>
        </main>

        <footer className="page foot">
          <p>
            Read from the GitHub API at build time{generated && <> (<RelTime iso={generated} />)</>} and rebuilt every 6 hours.
            Nothing on this page calls GitHub from your browser.
          </p>
          <p><a href={PROFILE}>All repositories on GitHub</a></p>
        </footer>
      </div>

      {current && <Detail key={current.name} project={current} generated={generated} onClose={close} />}
    </>
  )
}

export default function App() {
  return <NowProvider><Shell /></NowProvider>
}
