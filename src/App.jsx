import { useEffect, useState, useCallback } from 'react'
import './App.css'

import { Mock } from './Mockups'

const BASE = import.meta.env.BASE_URL
const LOGO = `${BASE}assets/logo.png`

/* ------------------------------------------------------------------ */
/*  Project data — reviewed from each repository                      */
/* ------------------------------------------------------------------ */

const PROJECTS = [
  {
    id: 'pyxeeradio',
    name: 'PyxeeRadio',
    tag: 'Twitch · OBS',
    status: 'Windows · Linux',
    blurb: 'Song requests from Twitch chat, played into OBS.',
    description:
      'Viewers type !sr with a song name or YouTube link; the bot queues it and plays it through OBS alongside a now-playing overlay. It runs on your own PC, serves on 127.0.0.1 only, and has no account, cloud service or telemetry.',
    stack: ['Python 3.11+', 'Tauri desktop app', 'yt-dlp', 'ffmpeg', 'Opus'],
    repo: 'https://github.com/Pylxyr/PyxeeRadio',
    highlights: [
      {
        title: 'One continuous stream',
        text: 'The OBS Media Source points at http://127.0.0.1:8098/stream.opus. The stream stays live while the bot runs: silence when nothing plays, no disconnect, and a gapless hand-over between songs.',
      },
      {
        title: 'Now-playing overlay',
        text: 'A Browser Source at /overlay with a transparent background, about 420 px wide; size it in OBS. The overlay and dashboard trail the player by an adjustable delay (default 3 s) so they match what you hear.',
      },
      {
        title: 'Resource use',
        text: 'Lookups run in separate processes that exit after two idle minutes. The Python process stays well under 100 MB while nothing plays; the Opus encoder feeding silence costs roughly 1% of one CPU core.',
      },
      {
        title: 'Desktop app',
        text: 'The Windows installer bundles ffmpeg. The dashboard has a search bar for queuing without chat, a radio lookahead of 1–15 songs, light and dark themes, and closes to the tray without leaving a hidden browser running. Linux: from source or the portable tarball.',
      },
    ],
    commandsLabel: 'Chat commands',
    commands: [
      ['!sr', 'Queue a YouTube song by link or search by name'],
      ['!sq', 'Show what is coming up (also !songqueue)'],
      ['!skip', 'Mods, the broadcaster or the song’s requester'],
      ['!radio', 'Check auto-radio; the broadcaster sets on or off'],
    ],
    previews: [
      { m: 'dash', wide: true, cap: 'Illustrative sketch of the desktop dashboard: stats, now playing, queue, connection health and the two OBS source addresses with copy buttons. Not a screenshot.' },
      { m: 'overlay', wide: false, cap: 'Illustrative sketch of the overlay Browser Source: the current track and its progress.' },
    ],
    quickstart: [
      '# Windows: run the installer, PyxeeRadio Setup x.y.z.exe, from the repo’s Releases page',
      '# Linux, from source (needs ffmpeg and a JS runtime such as Deno on PATH):',
      'git clone https://github.com/Pylxyr/PyxeeRadio.git',
      'cd PyxeeRadio',
      'python3 -m venv .venv && .venv/bin/pip install -r requirements.txt',
      'cp .env.example .env   # fill in the four Twitch values',
      '.venv/bin/python bot.py',
      'OBS Media Source   http://127.0.0.1:8098/stream.opus',
      'OBS Browser Source http://127.0.0.1:8098/overlay',
    ],
    facts: [
      ['Needs', 'A free Twitch developer app, a second Twitch account for the bot (made a mod), and OBS'],
      ['OAuth redirect', 'http://localhost:4343/oauth/callback, category Chat Bot'],
      ['Network', 'Listens on 127.0.0.1 only. Connects out to Twitch, YouTube and GitHub (update checks)'],
      ['Desktop app data', '%APPDATA%\\TwitchRadio — the folder keeps its old name on purpose'],
      ['Limits', 'YouTube only. It feeds OBS locally and does not stream to Twitch itself'],
    ],
    specs: [
      ['127.0.0.1', 'Local only'],
      ['160 kbps', 'Opus default'],
      ['8098', 'Default port'],
      ['< 100 MB', 'Python process, idle'],
    ],
  },
  {
    id: 'pyxee',
    name: 'Pyxee',
    tag: 'Desktop',
    status: 'Milestones 1–5 done',
    statusClass: 'wip',
    blurb: 'Standalone music player for Windows 10 and 11.',
    description:
      'A desktop music player modeled on YouTube Music for Android. Audio, queue and library are written in Rust; the interface is Svelte in a Tauri 2 (WebView2) window. It is for personal use and is not a chat bot.',
    caveat:
      'Milestones 1–5 are done. The audio, yt-dlp and library code is covered by automated tests with local files, but has not yet been run against YouTube, a real sound card or a real Windows profile. The README lists what to verify on Windows.',
    stack: ['Rust', 'Tauri 2', 'Svelte', 'TypeScript', 'Tailwind', 'yt-dlp'],
    repo: 'https://github.com/Pylxyr/Pyxee',
    prompt: '> ',
    highlights: [
      {
        title: 'Audio decoded in-process',
        text: 'A built-in, audio-only libav build decodes, resamples and plays gaplessly inside the app. No ffmpeg is needed, and the check script confirms none is ever started.',
      },
      {
        title: 'Search and queue',
        text: 'yt-dlp finds and resolves streams, paced by the app: one run at a time, one second apart, with a two-minute pause after a rate limit. The queue and state machine live in a crate with no I/O.',
      },
      {
        title: 'Library',
        text: 'A SQLite library with likes, playlists, history and a Home screen.',
      },
      {
        title: 'Themes',
        text: 'Ten built-in themes, including Dark, Light, YT Music and OLED black. Match system picks one theme for light Windows and another for dark; Customize edits seven colors with a readability check, and themes export and import as text.',
      },
    ],
    commandsLabel: 'Environment variables',
    commands: [
      ['PYXEE_YTDLP', 'Path to yt-dlp'],
      ['PYXEE_COOKIES', 'Path to a Netscape-format cookies.txt'],
      ['PYXEE_COOKIES_FROM_BROWSER', 'yt-dlp browser cookie source, e.g. firefox'],
      ['PYXEE_LOG', 'error, warn, info (default), debug or trace'],
    ],
    previews: [
      { m: 'player', wide: false, cap: 'Illustrative sketch of the layout: Home, Search and Library, a queue, and a player bar. Placeholder text, not a screenshot.' },
      { m: 'themes', wide: false, cap: 'Illustrative sketch of the theme list in Settings, Appearance.' },
    ],
    quickstart: [
      'git clone https://github.com/Pylxyr/Pyxee.git',
      'cd Pyxee',
      'get-tools.cmd   # downloads yt-dlp and checks its SHA-256',
      'dev.cmd         # installs UI packages, starts the dev server and the app',
      '# build-installer.cmd makes an unsigned NSIS .exe and .msi',
    ],
    facts: [
      ['Prerequisites', 'Rust 1.91 (MSVC), Visual Studio Build Tools (C++), Node 22+, WebView2 runtime'],
      ['Installer', 'Unsigned, so Windows SmartScreen warns on first run: More info, then Run anyway'],
      ['Planned', 'In-app yt-dlp updater with rollback, portable build and code signing (milestone 7)'],
      ['Logs', 'Settings, Diagnostics, Open log folder: %LOCALAPPDATA%\\dev.pyxee.app\\logs\\pyxee.log'],
      ['Licences', 'MIT. FFmpeg parts are LGPL-2.1; yt-dlp is bundled separately (Unlicense)'],
    ],
    specs: [
      ['1–5', 'Milestones done'],
      ['10', 'Built-in themes'],
      ['0', 'ffmpeg processes started'],
      ['MIT', 'Licence'],
    ],
  },
  {
    id: 'pyxeetb',
    name: 'PyxeeTB',
    tag: 'Twitch · Chat',
    status: 'Linux',
    blurb: 'Twitch chat bot: moderation, points and custom commands.',
    description:
      'A standalone Twitch chat bot for moderation, viewer engagement and optional stream alerts. It serves a public /commands page, a /settings dashboard behind your reverse proxy’s sign-in, and a chat overlay. It is not a song-request radio; that is PyxeeRadio.',
    stack: ['Python 3.11+', 'TwitchIO 3.3.2', 'SQLite', 'systemd'],
    repo: 'https://github.com/Pylxyr/PyxeeTB',
    highlights: [
      {
        title: 'Points and ranks',
        text: 'Passive points and watch-time, ranks from Newcomer to Legend, !daily, !give, and opt-in !gamble and !duel. Subscribers can earn at a higher rate.',
      },
      {
        title: 'Chat filters',
        text: 'Links, excessive caps and a blocked-terms list, with !permit, an allowed-domain list, VIP and sub exemptions, rate-limited warnings, optional message deletion and warn-then-timeout escalation.',
      },
      {
        title: 'Custom commands',
        text: 'Mod-managed, with {user}, {touser}, {args}, {count} and {channel} variables, per-command cooldown and role, and a reserved-name list so they never clash with another bot. They appear on the public /commands page.',
      },
      {
        title: 'Alerts and tools',
        text: 'Follow, sub, cheer and raid announcements are optional and off by default. Also Hype Train, native Predictions and polls, timers, counters, quotes, !8ball, a viewer queue and giveaways. Features that need extra OAuth scopes degrade gracefully without them.',
      },
    ],
    commandsLabel: 'Chat commands (selection)',
    commands: [
      ['!daily', 'Claim the daily points bonus'],
      ['!give', 'Give points to another chatter'],
      ['!duel', 'PvP points wager, when enabled'],
      ['!quote', 'A random or specific quote'],
      ['!permit', 'Mods: let a chatter post links briefly'],
      ['!addcom', 'Mods: add a custom command'],
      ['!counter', 'Mods: manage named counters'],
      ['!predict', 'Mods: run a native Twitch Prediction'],
    ],
    previews: [
      { m: 'chat', wide: false, cap: 'Illustrative chat: points, counters and a link permit, with the bot answering as its own account.' },
      { m: 'console', wide: false, cap: 'Simplified sketch of the public /commands page, which lists built-in and custom commands.' },
    ],
    quickstart: [
      'git clone https://github.com/Pylxyr/PyxeeTB.git pyxeetb',
      'cd pyxeetb',
      'bash ./deploy/setup.sh   # packages, virtualenv, systemd unit, .env wizard',
      '.venv/bin/python bot.py --check-config   # validates .env, never touches Twitch',
    ],
    facts: [
      ['Required config', 'TWITCH_CLIENT_ID, TWITCH_CLIENT_SECRET, TWITCH_BOT_ID, TWITCH_OWNER_ID'],
      ['Twitch app', 'Category Chat Bot, Client Type Confidential, redirect http://localhost:4343/oauth/callback'],
      ['HTTP', '127.0.0.1:8098 by default; publish it through a reverse proxy such as Caddy'],
      ['Health', '/healthz reports chat, live state and database; 503 when the database is unreachable'],
      ['Backups', 'community.db daily, newest 7 kept — on the same disk, so copy them elsewhere'],
      ['Chat overlay', '/chat-overlay Browser Source: the last 10 messages or 10 minutes'],
    ],
    specs: [
      ['Linux', 'Platform'],
      ['/commands', 'Public reference'],
      ['/settings', 'Dashboard behind your proxy'],
      ['7', 'Daily backups kept'],
    ],
  },
]

const LINKS = [
  [
    'PyxeeTB',
    'PyxeeRadio',
    'PyxeeTB runs the chat: moderation, points, custom commands, alerts. PyxeeRadio takes song requests and feeds OBS. They are separate programs and neither needs the other. Both default to port 8098, so change one if they share a machine. PyxeeRadio’s queue command is !sq because !queue is commonly taken, and PyxeeTB can reserve command names another bot answers to.',
  ],
  [
    'PyxeeRadio',
    'Pyxee',
    'Related by name, different jobs. PyxeeRadio feeds a Twitch stream through OBS; Pyxee is a player for your own listening, with a library, playlists and themes. Both use yt-dlp to find audio and both play gaplessly. Pyxee is not a bot.',
  ],
  [
    'PyxeeTB',
    'Pyxee',
    'Share a name and an author, not code or features. PyxeeTB runs on a Linux server for a Twitch channel; Pyxee runs on a Windows PC.',
  ],
]

/* Hero preview data (illustrative sketches, shaped like each project's real interface) */
const PV = {
  pyxeeradio: { chip: 'Desktop dashboard + OBS overlay · sketch', hero: ['dashLite', 'overlay'] },
  pyxee: { chip: 'Desktop player · sketch', hero: ['player'] },
  pyxeetb: { chip: 'Twitch chat · sketch', hero: ['chat'] },
}

const GITHUB = 'https://github.com/Pylxyr'

const APPROACH = [
  [
    'Local first',
    'PyxeeRadio runs on the PC you stream from and listens on 127.0.0.1 only. PyxeeTB runs on a Linux server you control, and you decide how to publish its web pages. Pyxee is a desktop app. None of them needs a Pyxee account.',
  ],
  [
    'Gapless playback',
    'PyxeeRadio prepares the next song before the current one ends. Pyxee’s audio engine is built around gapless playback.',
  ],
  [
    'Small footprint',
    'PyxeeRadio’s Python process stays well under 100 MB while idle, and its lookup processes exit when unused. PyxeeTB ships a systemd unit with memory and CPU caps and a tight sandbox.',
  ],
]

/* ------------------------------------------------------------------ */
/*  Small pieces                                                      */
/* ------------------------------------------------------------------ */
function ThemeToggle({ theme, onToggle }) {
  return (
    <button
      className="theme-toggle"
      onClick={onToggle}
      aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
    >
      {theme === 'dark' ? 'Light' : 'Dark'}
    </button>
  )
}

function Brand({ logo = true }) {
  return (
    <a className="brand" href="#top">
      {logo && <img className="brand-logo" src={LOGO} alt="" width="22" height="22" />}
      <span>
        Pyxee<span>Suite</span>
      </span>
    </a>
  )
}

/* Label rail (cols 1–3) + content (cols 4–12) */
function Section({ n, label, className = '', children, ...rest }) {
  return (
    <section className={`section shell ${className}`} {...rest}>
      <div className="rail">
        <span className="idx">{n}</span>
        <span>{label}</span>
      </div>
      <div className="body">{children}</div>
    </section>
  )
}

/* ------------------------------------------------------------------ */
/*  App                                                               */
/* ------------------------------------------------------------------ */
export default function App() {
  const [theme, setTheme] = useState(() => {
    try {
      return document.documentElement.getAttribute('data-theme') || 'dark'
    } catch {
      return 'dark'
    }
  })
  const [activeProject, setActiveProject] = useState('pyxeeradio')
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeSection, setActiveSection] = useState('')
  const [copied, setCopied] = useState(false)
  const [tabVisible, setTabVisible] = useState(true)

  const project = PROJECTS.find((p) => p.id === activeProject) || PROJECTS[0]

  const toggleTheme = useCallback(() => {
    setTheme((t) => {
      const next = t === 'dark' ? 'light' : 'dark'
      document.documentElement.setAttribute('data-theme', next)
      try {
        localStorage.setItem('pyxeebot-theme', next)
      } catch {}
      return next
    })
  }, [])

  /* Section observer (nav highlight) */
  useEffect(() => {
    let raf = 0
    const calc = () => {
      raf = 0
      const els = [...document.querySelectorAll('[data-section]')]
      const line = window.innerHeight * 0.35
      let cur = ''
      els.forEach((el) => { if (el.getBoundingClientRect().top <= line) cur = el.dataset.section })
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && els.length) cur = els[els.length - 1].dataset.section
      setActiveSection(cur)
    }
    const on = () => { if (!raf) raf = requestAnimationFrame(calc) }
    calc()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => { cancelAnimationFrame(raf); window.removeEventListener('scroll', on); window.removeEventListener('resize', on) }
  }, [])

  /* Reveal on scroll */
  useEffect(() => {
    const els = document.querySelectorAll('.reveal')
    const obs = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) e.target.classList.add('in')
        })
      },
      { threshold: 0, rootMargin: '0px 0px 160px 0px' },
    )
    els.forEach((el) => obs.observe(el))
    return () => obs.disconnect()
  }, [activeProject])

  /* Mobile menu */
  useEffect(() => {
    if (!menuOpen) return
    const onKey = (e) => e.key === 'Escape' && setMenuOpen(false)
    const onPointer = (e) => {
      if (!e.target.closest('.nav-mobile') && !e.target.closest('.menu-toggle')) setMenuOpen(false)
    }
    window.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      window.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [menuOpen])

  /* One path for every project control. scroll:false keeps the viewer on the hero preview. */
  const selectProject = (id, { scroll = true } = {}) => {
    setActiveProject(id)
    if (!scroll) return
    setTabVisible(false)
    requestAnimationFrame(() => {
      setTabVisible(true)
      document.getElementById('project-detail')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
    })
  }

  const copyClone = () => {
    navigator.clipboard?.writeText(`git clone ${project.repo}.git`)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      {/* ── Nav ─────────────────────────────────────────────── */}
      <nav className="nav" aria-label="Primary">
        <div className="nav-inner shell">
          <Brand />
          <div className="links">
            <a href="#projects" className={activeSection === 'projects' ? 'active' : ''}>
              Projects
            </a>
            <a href="#project-detail" className={activeSection === 'detail' ? 'active' : ''}>
              Details
            </a>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer">
              GitHub ↗
            </a>
          </div>
          <div className="nav-right">
            <ThemeToggle theme={theme} onToggle={toggleTheme} />
            <a className="nav-cta" href={project.repo} target="_blank" rel="noopener noreferrer">
              {project.name} on GitHub ↗
            </a>
            <button
              className={`menu-toggle${menuOpen ? ' open' : ''}`}
              onClick={() => setMenuOpen((v) => !v)}
              aria-label={menuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={menuOpen}
            >
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </nav>

      <nav className={`nav-mobile${menuOpen ? ' open' : ''}`} aria-label="Mobile">
        <a href="#projects" onClick={() => setMenuOpen(false)}>
          Projects
        </a>
        <a href="#project-detail" onClick={() => setMenuOpen(false)}>
          Details
        </a>
        {PROJECTS.map((p) => (
          <button
            key={p.id}
            className={p.id === activeProject ? 'active' : ''}
            onClick={() => {
              selectProject(p.id)
              setMenuOpen(false)
            }}
          >
            {p.name}
          </button>
        ))}
        <a href={GITHUB} target="_blank" rel="noopener noreferrer" onClick={() => setMenuOpen(false)}>
          GitHub ↗
        </a>
      </nav>

      <main id="main">
      {/* ── Hero ────────────────────────────────────────────── */}
      <section className="hero shell" id="top" data-section="hero" aria-labelledby="hero-title">
        <div className="hero-head reveal">
          <div className="label">Open source · Self-hosted</div>
          <h1 id="hero-title">Self-hosted tools for Twitch streams and desktop music.</h1>
        </div>

        <div className="hero-side reveal">
          <p className="lede">
            Three open-source projects. PyxeeRadio plays Twitch chat’s song requests into OBS.
            PyxeeTB moderates and runs a Twitch chat. Pyxee is a music player for Windows. Each runs
            on hardware you control.
          </p>
          <div className="hero-actions">
            <a className="button" href="#projects">
              View projects
            </a>
            <a className="button ghost" href={GITHUB} target="_blank" rel="noopener noreferrer">
              GitHub ↗
            </a>
          </div>
        </div>

        <div className="hero-visual reveal">
          <div className="hero-switch" role="group" aria-label="Preview project">
            {PROJECTS.map((p) => (
              <button
                key={p.id}
                aria-pressed={p.id === activeProject}
                className={p.id === activeProject ? 'on' : ''}
                onClick={() => selectProject(p.id, { scroll: false })}
              >
                {p.name}
              </button>
            ))}
          </div>
          <div className="preview" key={project.id}>
            <div className="pv-head">
              <span>{PV[project.id].chip}</span>
              <a className="pv-demo" href="#project-detail">Details ↓</a>
            </div>
            <div className="pv-body">
              {PV[project.id].hero.map((id) => (
                <Mock key={id} id={id} cmds={project.commands} />
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Projects ────────────────────────────────────────── */}
      <Section n="01" label="Projects" id="projects" data-section="projects" className="projects">
        <div className="section-head reveal">
          <h2>Three projects</h2>
          <p className="prose">
            Self-hosted and open source. None of them needs a Pyxee account or a cloud service run by the author.
          </p>
        </div>

        <div className="index reveal">
          {PROJECTS.map((p, i) => (
            <button
              key={p.id}
              className={`index-row${p.id === activeProject ? ' active' : ''}`}
              onClick={() => selectProject(p.id)}
            >
              <span className="ix-n">{String(i + 1).padStart(2, '0')}</span>
              <span className="ix-main">
                <b>{p.name}</b>
                <span>{p.blurb}</span>
              </span>
              <span className="ix-stack">{p.stack.slice(0, 3).join(' · ')}</span>
              <span className={`status ${p.statusClass || 'plain'}`}>{p.status}</span>
              <span className="ix-go">Details →</span>
            </button>
          ))}
        </div>
      </Section>

      {/* ── Project detail ──────────────────────────────────── */}
      <section
        className={`section detail shell${tabVisible ? ' visible' : ''}`}
        id="project-detail"
        data-section="detail"
        key={activeProject}
      >
        <div className="rail">
          <div>
            <span className="idx">02</span> <span>Details</span>
          </div>
          <div className="detail-tabs" role="group" aria-label="Project">
            {PROJECTS.map((p) => (
              <button
                key={p.id}
                className={p.id === activeProject ? 'active' : ''}
                aria-current={p.id === activeProject ? 'true' : undefined}
                onClick={() => selectProject(p.id)}
              >
                {p.name}
              </button>
            ))}
          </div>
        </div>

        <div className="body">
          <div className="detail-head reveal">
            <div className="label">
              {project.tag} · {project.status}
            </div>
            <h2>{project.name}</h2>
            <p className="detail-lede">{project.description}</p>
            {project.caveat && <p className="detail-caveat">{project.caveat}</p>}
            <div className="detail-actions">
              <a className="button" href={project.repo} target="_blank" rel="noopener noreferrer">
                GitHub ↗
              </a>
              <button className="button ghost" onClick={copyClone}>
                {copied ? 'Copied' : 'Copy clone command'}
              </button>
              <span className="visually-hidden" role="status">
                {copied ? 'Clone command copied to clipboard' : ''}
              </span>
            </div>
            <div className="stack-row">
              {project.stack.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
          </div>

          <div className="specs reveal">
            {project.specs.map(([val, label]) => (
              <div key={label} className="spec">
                <b>{val}</b>
                <span>{label}</span>
              </div>
            ))}
          </div>

          <div className="highlights">
            {project.highlights.map((h) => (
              <div key={h.title} className="highlight reveal">
                <h3>{h.title}</h3>
                <p>{h.text}</p>
              </div>
            ))}
          </div>

          <div className="sub reveal">
            <span className="label">Setup</span>
            <div className="ops">
              <div>
                <h3>Quickstart</h3>
                <div className="terminal">
                  <pre>{project.quickstart.map((l, i) => (
                    <div key={i} className={l.startsWith('#') ? 'dim' : undefined}>
                      {!l.startsWith('#') && !l.startsWith('OBS') && <b>{project.prompt || '$ '}</b>}{l}
                    </div>
                  ))}</pre>
                </div>
              </div>
              <div>
                <h3>Facts</h3>
                <dl className="facts">
                  {project.facts.map(([k, v]) => (
                    <div key={k}><dt>{k}</dt><dd>{v}</dd></div>
                  ))}
                </dl>
              </div>
            </div>
          </div>

          {project.previews && (
            <div className="sub shots reveal">
              <span className="label">Interface · illustrative sketches, not screenshots</span>
              <div className="shots-grid">
                {project.previews.map((pv) => (
                  <figure key={pv.m} className={pv.wide ? 'wide' : undefined}>
                    <Mock id={pv.m} cmds={project.commands} />
                    <figcaption>{pv.cap}</figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}

          <div className="sub reveal">
            <span className="label">{project.commandsLabel || 'Commands'}</span>
            <div className="cmd-grid">
              {project.commands.map(([cmd, desc]) => (
                <div key={cmd} className="cmd-row">
                  <code>{cmd}</code>
                  <span>{desc}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ── Relationships ───────────────────────────────────── */}
      <Section n="03" label="Relationships" data-section="lineage" className="lineage">
        <div className="section-head reveal">
          <h2>How the projects relate</h2>
        </div>
        <div className="lineage-grid reveal">
          {LINKS.map(([a, b, why]) => (
            <div key={a + b} className="link-row">
              <div className="link-pair">
                <button className="link" onClick={() => selectProject(PROJECTS.find((p) => p.name === a).id)}>{a}</button>
                <span className="link-arrow">↔</span>
                <button className="link" onClick={() => selectProject(PROJECTS.find((p) => p.name === b).id)}>{b}</button>
              </div>
              <p>{why}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ── Approach ────────────────────────────────────────── */}
      <Section n="04" label="Approach" data-section="philosophy" className="approach">
        <div className="section-head reveal">
          <h2>Runs on hardware you already have</h2>
        </div>
        <div className="reveal">
          {APPROACH.map(([title, text]) => (
            <div key={title} className="principle">
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </Section>

      {/* ── Closing ─────────────────────────────────────────── */}
      <Section n="05" label="Source" className="closing reveal">
        <div className="section-head">
          <h2>Get the code</h2>
          <p className="prose">Clone a repository and follow its README. Licensed MIT or Unlicense, depending on the project.</p>
        </div>
        <div className="actions">
          <a className="button" href={project.repo} target="_blank" rel="noopener noreferrer">
            Open {project.name} ↗
          </a>
          <a className="button ghost" href={GITHUB} target="_blank" rel="noopener noreferrer">
            All repositories ↗
          </a>
        </div>
      </Section>

      </main>

      <footer className="footer shell">
        <Brand />
        <span>Open-source projects by Pylxyr. Vibe coded with AI.</span>
        <div>
          <a href={GITHUB} target="_blank" rel="noopener noreferrer">
            GitHub ↗
          </a>
          <a href={`${PROJECTS[0].repo}#license`} target="_blank" rel="noopener noreferrer">
            PyxeeRadio licence ↗
          </a>
          <a href={`${PROJECTS[1].repo}#licences`} target="_blank" rel="noopener noreferrer">
            Pyxee licence ↗
          </a>
          <a href={`${PROJECTS[2].repo}#license`} target="_blank" rel="noopener noreferrer">
            PyxeeTB licence ↗
          </a>
        </div>
      </footer>
    </>
  )
}
