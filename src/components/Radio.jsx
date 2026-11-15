import { useEffect, useLayoutEffect, useReducer, useRef, useState } from 'react'
import { gsap, reducedMotion } from '../lib/motion'
import { RADIO } from '../data'
import { copyText, useInView } from '../lib/hooks'
import { navigate } from '../lib/route'
import Term from './Term'
import '../styles/radio.css'

/* ------------------------------------------------------------------ */
/*  The request line: a working sketch of !sr, !sq, !skip and !radio    */
/*  The wording of the bot's replies is illustrative.                   */
/* ------------------------------------------------------------------ */

const BOT = 'pyxeeradio'
const RELATED = ['Slow Harbour', 'Paper Moons', 'Green Line Home', 'Afterglow Radio']
const SCRIPT = [
  ['mira', '!sr paper moons'],
  ['kenji', '!sq'],
  ['sol', '!sr green line home'],
  ['drifter', '!skip'],
  ['mira', '!sq'],
  ['kenji', '!sr afterglow radio'],
]

const titleCase = (s) => s.replace(/\b\w/g, (c) => c.toUpperCase())
const clock = (sec) => `${Math.floor(sec / 60)}:${String(Math.floor(sec % 60)).padStart(2, '0')}`
const DURATION = 214

const initial = {
  next: 6,
  chat: [
    { id: 1, u: 'kenji', t: '!sr night signal' },
    { id: 2, u: BOT, bot: true, t: '@kenji queued "Night Signal" at position 1' },
    { id: 3, u: 'mira', t: '!sr late night drive' },
    { id: 4, u: BOT, bot: true, t: '@mira queued "Late Night Drive" at position 1' },
  ],
  now: { title: 'Night Signal', by: 'kenji' },
  queue: [{ title: 'Late Night Drive', by: 'mira' }],
  prog: 0.28,
  radio: true,
  rel: 0,
  script: 0,
}

function advance(s) {
  if (s.queue.length) return { ...s, now: s.queue[0], queue: s.queue.slice(1), prog: 0 }
  if (s.radio) {
    const title = RELATED[s.rel % RELATED.length]
    return { ...s, now: { title, by: 'auto-radio', radio: true }, prog: 0, rel: s.rel + 1 }
  }
  return { ...s, now: null, prog: 0 }
}

function say(s, u, text) {
  let id = s.next
  const lines = [{ id: id++, u, t: text }]
  const bot = (t) => lines.push({ id: id++, u: BOT, bot: true, t })
  const you = u === 'you'
  let out = { ...s }
  const [cmd, ...rest] = text.trim().split(/\s+/)
  const arg = rest.join(' ')

  if (cmd === '!sr') {
    if (!arg) bot('Usage: !sr <song or YouTube link>')
    else if (s.queue.length >= 50) bot(`@${u} the queue is full`)
    else {
      const song = { title: titleCase(arg), by: u }
      out.queue = [...s.queue, song]
      bot(`@${u} queued "${song.title}" at position ${out.queue.length + (s.now ? 0 : 0)}`)
    }
  } else if (cmd === '!sq' || cmd === '!songqueue') {
    if (!s.queue.length) bot('The queue is empty.')
    else bot(`Up next (${s.queue.length}): ${s.queue.slice(0, 3).map((q) => q.title).join(', ')}`)
  } else if (cmd === '!skip') {
    /* mods and the broadcaster skip anything; others only their own song */
    if (s.now && (you || s.now.by === u)) {
      bot(`Skipped "${s.now.title}".`)
      out = { ...advance(out) }
    }
  } else if (cmd === '!radio') {
    const a = arg.toLowerCase()
    if (!a) bot(`Auto-radio is ${s.radio ? 'on' : 'off'}.`)
    else if (you && (a === 'on' || a === 'off')) {
      out.radio = a === 'on'
      bot(`Auto-radio is ${out.radio ? 'on' : 'off'}.`)
    }
  }
  /* any other command is ignored, so other bots keep every other name */

  out.chat = [...s.chat, ...lines].slice(-40)
  out.next = id
  return out
}

function reducer(s, a) {
  switch (a.type) {
    case 'tick': {
      if (!s.now) return s.queue.length ? advance(s) : s
      const prog = s.prog + a.d
      return prog >= 1 ? advance(s) : { ...s, prog }
    }
    case 'say': {
      const r = say(s, a.u, a.text)
      return !r.now && r.queue.length ? advance(r) : r
    }
    case 'script': {
      const [u, text] = SCRIPT[s.script % SCRIPT.length]
      const r = say(s, u, text)
      return { ...r, script: s.script + 1 }
    }
    default:
      return s
  }
}

function RequestLine() {
  const [s, dispatch] = useReducer(reducer, initial)
  const [draft, setDraft] = useState('')
  const host = useRef(null)
  const log = useRef(null)
  const live = useInView(host)

  useEffect(() => {
    if (!live || reducedMotion()) return
    const a = setInterval(() => dispatch({ type: 'tick', d: 0.0125 }), 400)
    const b = setInterval(() => dispatch({ type: 'script' }), 9000)
    return () => {
      clearInterval(a)
      clearInterval(b)
    }
  }, [live])

  useEffect(() => {
    const el = log.current
    if (el) el.scrollTop = el.scrollHeight
  }, [s.chat])

  const send = (text) => {
    const t = text.trim()
    if (t) dispatch({ type: 'say', u: 'you', text: t })
  }

  const elapsed = s.now ? clock(s.prog * DURATION) : '0:00'

  return (
    <div className="slab request" ref={host}>
      <div className="req-chat">
        <ol className="req-log" ref={log} role="log" aria-live="polite" aria-label="Simulated stream chat" tabIndex={0}>
          {s.chat.map((m) => (
            <li key={m.id} className={m.bot ? 'is-bot' : undefined}>
              <b>{m.u}</b>
              <span>{m.t}</span>
            </li>
          ))}
        </ol>
        <form
          className="req-form"
          onSubmit={(e) => {
            e.preventDefault()
            send(draft)
            setDraft('')
          }}
        >
          <label className="visually-hidden" htmlFor="req-input">
            Type a command as the broadcaster
          </label>
          <input
            id="req-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="!sr a song name"
            autoComplete="off"
            spellCheck="false"
          />
          <button type="submit">Send</button>
        </form>
        <div className="req-hints">
          {['!sr late night drive', '!sq', '!skip', '!radio off'].map((h) => (
            <button type="button" key={h} onClick={() => send(h)}>
              {h}
            </button>
          ))}
        </div>
      </div>

      <div className="req-scene" aria-label="Simulated now-playing overlay">
        <div className="overlay">
          <span className={`disc${s.now ? ' spin' : ''}`} aria-hidden="true" />
          <div className="ov-body">
            {s.now ? (
              <>
                <b className="ov-title">{s.now.title}</b>
                <span className="ov-by">{s.now.radio ? 'From the radio mix' : `Requested by ${s.now.by}`}</span>
              </>
            ) : (
              <>
                <b className="ov-title">Nothing playing</b>
                <span className="ov-by">The stream carries silence until a song is queued.</span>
              </>
            )}
            <div className="ov-prog">
              <code>{elapsed}</code>
              <span className="ov-track">
                <i style={{ width: `${s.now ? s.prog * 100 : 0}%` }} />
              </span>
              <code>{s.now ? clock(DURATION) : '0:00'}</code>
            </div>
          </div>
        </div>
        <p className="req-note">
          You are the broadcaster in this sketch. Replies are illustrative, and any other command is ignored so other
          bots keep every other name.
        </p>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  The signal path: a line that draws itself as you scroll             */
/* ------------------------------------------------------------------ */

const PATH = [
  { t: 'Twitch chat', d: 'A viewer types !sr with a song name or a YouTube link.' },
  { t: 'The bot', d: 'It checks the limits: two pending requests per chatter, a queue of 50 and songs up to ten minutes by default.' },
  { t: 'yt-dlp lookup', d: 'A worker process finds the audio stream, then exits after two idle minutes to give its memory back.' },
  { t: 'ffmpeg and Opus', d: 'One decoder per song feeds one encoder at 160 kbps that never stops, so silence is just quiet audio.' },
  { t: 'stream.opus', d: 'One live address on 127.0.0.1, port 8098. Songs hand over without a gap.' },
  { t: 'OBS', d: 'A Media Source plays the audio and a Browser Source draws the now-playing overlay.' },
]

function SignalPath() {
  const ol = useRef(null)
  const path = useRef(null)
  const head = useRef(null)
  const nodes = useRef([])
  const [geo, setGeo] = useState({ d: '', w: 0, h: 0 })
  const fractions = useRef([])

  /* Measure where each dot landed and run one smooth curve through them. */
  useLayoutEffect(() => {
    const build = () => {
      const box = ol.current.getBoundingClientRect()
      const pts = nodes.current.map((n) => {
        const r = n.getBoundingClientRect()
        return [r.left + r.width / 2 - box.left, r.top + r.height / 2 - box.top]
      })
      let d = `M${pts[0][0]},${pts[0][1]}`
      for (let i = 1; i < pts.length; i++) {
        const [x0, y0] = pts[i - 1]
        const [x1, y1] = pts[i]
        const m = (y0 + y1) / 2
        d += ` C${x0},${m} ${x1},${m} ${x1},${y1}`
      }
      const span = pts[pts.length - 1][1] - pts[0][1] || 1
      fractions.current = pts.map((p) => (p[1] - pts[0][1]) / span)
      setGeo({ d, w: box.width, h: box.height })
    }
    build()
    const ro = new ResizeObserver(build)
    ro.observe(ol.current)
    document.fonts?.ready.then(build)
    return () => ro.disconnect()
  }, [])

  const [run, setRun] = useState(0)
  const tween = useRef(null)

  /* The signal travels the path once on arrival, and again on request. */
  useEffect(() => {
    const p = path.current
    if (!p || !geo.d) return
    const len = p.getTotalLength()
    p.style.strokeDasharray = `${len}`
    const paint = (prog) => {
      p.style.strokeDashoffset = `${len * (1 - prog)}`
      const pt = p.getPointAtLength(len * prog)
      head.current?.setAttribute('transform', `translate(${pt.x} ${pt.y})`)
      nodes.current.forEach((n, i) => n.classList.toggle('lit', prog >= fractions.current[i] - 0.001))
    }
    if (reducedMotion()) {
      paint(1)
      return
    }
    const state = { v: 0 }
    paint(0)
    tween.current = gsap.to(state, { v: 1, duration: 3.4, delay: 0.3, ease: 'power1.inOut', onUpdate: () => paint(state.v) })
    return () => tween.current?.kill()
  }, [geo.d, run])

  return (
    <div className="path-wrap">
      <ol className="path" ref={ol}>
        <svg className="path-svg" viewBox={`0 0 ${geo.w || 1} ${geo.h || 1}`} aria-hidden="true" focusable="false">
          <path d={geo.d} className="path-ghost" />
          <path d={geo.d} className="path-line" ref={path} />
          <circle r="8" className="path-head" ref={head} />
        </svg>
        {PATH.map((s, i) => (
          <li key={s.t}>
            <span className="node" ref={(n) => (nodes.current[i] = n)} aria-hidden="true" />
            <h4 className="step-title display">{s.t}</h4>
            <p>{s.d}</p>
          </li>
        ))}
      </ol>
      {!reducedMotion() && (
        <button type="button" className="btn path-replay" onClick={() => setRun((n) => n + 1)}>
          Send it again
        </button>
      )}
    </div>
  )
}

/* ------------------------------------------------------------------ */

function Address({ label, url }) {
  const [done, setDone] = useState(false)
  return (
    <div className="addr">
      <span className="addr-label">{label}</span>
      <code>{url}</code>
      <button
        type="button"
        onClick={() =>
          copyText(url).then(() => {
            setDone(true)
            setTimeout(() => setDone(false), 1600)
          })
        }
      >
        {done ? 'Copied' : 'Copy'}
        <span className="visually-hidden"> address {url}</span>
      </button>
    </div>
  )
}

export default function Radio({ tab }) {
  if (tab === 'try') {
    return (
      <>
        <p className="prose soft" style={{ marginBottom: 24 }}>
          A sketch of the bot in a Twitch chat, running in your browser. Type a request, or press a hint.
        </p>
        <RequestLine />
        <div className="sub">
          <h3 className="block-title">Chat commands</h3>
          <p className="soft prose" style={{ marginBottom: 20 }}>
            Four commands, and nothing else is registered, so other bots in your channel keep every other name.
          </p>
          <dl className="cmds">
            {RADIO.commands.map(([c, who, what]) => (
              <div key={c}>
                <dt>
                  <code>{c}</code>
                </dt>
                <dd>
                  <span className="cmd-who">{who}</span>
                  {what}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </>
    )
  }

  if (tab === 'how') {
    return (
      <>
        <h3 className="block-title">From chat to your stream</h3>
        <p className="prose soft" style={{ margin: '12px 0 8px' }}>
          Six stops, in order. Every request takes this route.
        </p>
        <SignalPath />
      </>
    )
  }

  if (tab === 'setup') {
    return (
      <div className="setup">
        <div>
          <h3 className="block-title">Install and run</h3>
          <Term lines={RADIO.quickstart} label="Install PyxeeRadio from source" />
          <h3 className="block-title" style={{ marginTop: 40 }}>
            Add it to OBS
          </h3>
          <div className="addrs">
            {RADIO.obs.map(([label, url]) => (
              <Address key={url} label={label} url={url} />
            ))}
          </div>
          <p className="soft" style={{ fontSize: 'var(--t-s)', marginTop: 14 }}>
            Change the port in Settings, Network, if 8098 is taken, and update both sources to match.
          </p>
        </div>
        <dl className="facts">
          <div>
            <dt>You need</dt>
            <dd>{RADIO.needs}</dd>
          </div>
          <div>
            <dt>Privacy</dt>
            <dd>{RADIO.privacy}</dd>
          </div>
          <div>
            <dt>Limits</dt>
            <dd>{RADIO.limits}</dd>
          </div>
          <div>
            <dt>Settings folder</dt>
            <dd>{RADIO.folder}</dd>
          </div>
          <div>
            <dt>Licence</dt>
            <dd>{RADIO.licence}</dd>
          </div>
        </dl>
      </div>
    )
  }

  return (
    <>
      <div className="chapter-grid">
        <div>
          <p className="lead">{RADIO.lead}</p>
          <div className="prose" style={{ marginTop: 20 }}>
            <p>{RADIO.second}</p>
            <p className="soft" style={{ fontSize: 'var(--t-s)' }}>
              Version {RADIO.version}. {RADIO.stack}
            </p>
          </div>
          <div className="btn-row" style={{ marginTop: 28 }}>
            <a className="btn solid" href={RADIO.releases} target="_blank" rel="noopener noreferrer">
              Download for Windows<span className="visually-hidden"> (opens in a new tab)</span>
            </a>
            <button type="button" className="btn" onClick={() => navigate('radio', 'try')}>
              Try the request line
            </button>
          </div>
        </div>
        <div className="notes notes-stack">
          {RADIO.notes.map((n) => (
            <div key={n.title}>
              <h4 className="note-title display">{n.title}</h4>
              <p>{n.text}</p>
            </div>
          ))}
        </div>
      </div>
    </>
  )
}
