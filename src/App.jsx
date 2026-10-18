import { useState, useCallback } from 'react'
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

const GITHUB = 'https://github.com/Pylxyr'

const EXTRA = {
  pyxeeradio: {
    job: 'Take song requests from Twitch chat and play them into OBS.',
    runsOn: 'Windows 10/11 as a desktop app or from source; Linux from source or the portable tarball',
  },
  pyxee: {
    job: 'Play music on a Windows PC, with a library and playlists.',
    runsOn: 'Windows 10 (22H2) and Windows 11',
  },
  pyxeetb: {
    job: 'Moderate Twitch chat and run points and custom commands.',
    runsOn: 'A Linux server; deploy/setup.sh assumes Ubuntu or Debian',
  },
}

function Brand() {
  return (
    <a className="brand" href="#top">
      <img src={LOGO} alt="" width="24" height="24" />
      <span>Pyxee Suite</span>
    </a>
  )
}

function Terminal({ lines, prompt = '$ ' }) {
  return (
    <pre className="terminal" tabIndex={0} aria-label="Commands">
      {lines.map((l, i) => {
        const note = l.startsWith('#')
        const plain = note || l.startsWith('OBS')
        return (
          <code key={i} className={note ? 'note' : undefined}>
            {!plain && <b aria-hidden="true">{prompt}</b>}
            {l}
            {'\n'}
          </code>
        )
      })}
    </pre>
  )
}

function Project({ p, copied, onCopy }) {
  const x = EXTRA[p.id]
  const meta = [
    ['Runs on', x.runsOn],
    ['Built with', p.stack.join(', ')],
    ...(p.statusClass === 'wip' ? [['Status', p.status]] : []),
    ...p.facts,
  ]
  return (
    <section className="project" id={p.id} aria-labelledby={`${p.id}-title`}>
      <div className="p-intro">
        <h2 id={`${p.id}-title`}>{p.name}</h2>
        <p className="p-desc">{p.description}</p>
        {p.caveat && <p className="p-caveat">{p.caveat}</p>}
        <p className="p-actions">
          <a href={p.repo} target="_blank" rel="noopener noreferrer">
            {p.name} on GitHub<span className="visually-hidden"> (opens in a new tab)</span>
          </a>
          <button type="button" onClick={() => onCopy(p)}>
            {copied ? 'Copied' : 'Copy git clone command'}
          </button>
          <span className="visually-hidden" role="status">
            {copied ? 'Clone command copied to clipboard' : ''}
          </span>
        </p>
      </div>

      <div className="p-art">
        {p.previews.map((pv) => (
          <figure key={pv.m} className={pv.wide ? 'wide' : undefined}>
            <Mock id={pv.m} cmds={p.commands} />
            <figcaption>{pv.cap}</figcaption>
          </figure>
        ))}
      </div>

      <div className="p-notes">
        {p.highlights.map((h) => (
          <div key={h.title}>
            <h3>{h.title}</h3>
            <p>{h.text}</p>
          </div>
        ))}
      </div>

      <div className="p-setup">
        <h3>Install and run</h3>
        <Terminal lines={p.quickstart} prompt={p.prompt} />
        <h3>Details</h3>
        <dl className="meta">
          {meta.map(([k, v]) => (
            <div key={k}>
              <dt>{k}</dt>
              <dd>{v}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div className="p-cmds">
        <h3>{p.commandsLabel}</h3>
        <table>
          <tbody>
            {p.commands.map(([c, d]) => (
              <tr key={c}>
                <th scope="row">
                  <code>{c}</code>
                </th>
                <td>{d}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

export default function App() {
  const [theme, setTheme] = useState(() => document.documentElement.getAttribute('data-theme') || 'dark')
  const [copiedId, setCopiedId] = useState('')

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

  const copyClone = (p) => {
    navigator.clipboard?.writeText(`git clone ${p.repo}.git`)
    setCopiedId(p.id)
    setTimeout(() => setCopiedId(''), 2000)
  }

  return (
    <>
      <a className="skip-link" href="#main">
        Skip to content
      </a>

      <header className="top shell" id="top">
        <Brand />
        <nav aria-label="Primary">
          {PROJECTS.map((p) => (
            <a key={p.id} href={`#${p.id}`}>
              {p.name}
            </a>
          ))}
          <a href={GITHUB} target="_blank" rel="noopener noreferrer">
            GitHub<span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </nav>
        <button
          type="button"
          className="theme"
          onClick={toggleTheme}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {theme === 'dark' ? 'Light' : 'Dark'}
        </button>
      </header>

      <main id="main">
        <section className="hero shell" aria-labelledby="hero-title">
          <h1 id="hero-title">Song requests, chat moderation and a music player. All self-hosted.</h1>
          <p className="lede">
            Three open-source projects by one developer. Each does one job, runs on hardware you
            control, and needs no Pyxee account or cloud service. Pick the job you need.
          </p>
          <ul className="chooser">
            {PROJECTS.map((p) => (
              <li key={p.id}>
                <a href={`#${p.id}`}>
                  <span className="cn">{p.name}</span>
                  <span className="cj">{EXTRA[p.id].job}</span>
                </a>
              </li>
            ))}
          </ul>
        </section>

        <div className="shell projects">
          {PROJECTS.map((p) => (
            <Project key={p.id} p={p} copied={copiedId === p.id} onCopy={copyClone} />
          ))}
        </div>

        <section className="shell relate" aria-labelledby="relate-title">
          <h2 id="relate-title">How the three relate</h2>
          {LINKS.map(([a, b, why]) => (
            <div key={a + b}>
              <h3>
                {a} and {b}
              </h3>
              <p>{why}</p>
            </div>
          ))}
          <p className="licences">
            PyxeeRadio is under the Unlicense; Pyxee and PyxeeTB are MIT. Each repository’s README
            has the licence details and third-party notices.
          </p>
        </section>
      </main>

      <footer className="shell foot">
        <Brand />
        <p>Open-source projects by Pylxyr. Vibe coded with AI.</p>
        <p>
          <a href={GITHUB} target="_blank" rel="noopener noreferrer">
            All repositories on GitHub<span className="visually-hidden"> (opens in a new tab)</span>
          </a>
        </p>
      </footer>
    </>
  )
}
