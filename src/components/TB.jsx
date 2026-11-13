import { useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { TB as DATA, TB_COMMANDS, TB_RANKS, TB_WHO, REPOS } from '../data'
import { useInView } from '../lib/hooks'
import { reducedMotion } from '../lib/motion'
import Title from './Title'
import Wave from './Wave'
import Term from './Term'
import '../styles/tb.css'

const BASE = import.meta.env.BASE_URL
const BOT_LOGO = `${BASE}assets/logo-bot.png`
const BOT = 'pyxeetb'

/* ------------------------------------------------------------------ */
/*  The chat sketch. It follows the bot's real rules (see filters.py    */
/*  and economy.py) but runs in your browser. Replies are illustrative. */
/* ------------------------------------------------------------------ */

const LINK =
  /(?:https?:\/\/|www\.)\S+|\b[a-z0-9-]+(?:\[\.\]|\(dot\)|\.)(?:com|net|org|xyz|gg|tv|io|me|co|ly|ru|top|club|info|link|ws)\b/i
const LOOKALIKE = { а: 'a', е: 'e', о: 'o', р: 'p', с: 'c', х: 'x', у: 'y', і: 'i' }
const normalise = (s) =>
  s
    .normalize('NFKD')
    .replace(/[̀-ͯ​-‍­]/g, '')
    .replace(/[аеорсху і]/g, (c) => LOOKALIKE[c] ?? c)
    .toLowerCase()
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

/* shouting is measured on letters only, and needs ten of them */
function shouting(text) {
  const letters = text.replace(/[^A-Za-z]/g, '')
  if (letters.length < 10) return false
  const upper = letters.replace(/[^A-Z]/g, '').length
  return (upper / letters.length) * 100 >= 70
}

function blocked(text, terms) {
  const t = normalise(text)
  return terms.some((term) => new RegExp(`(?<![a-z0-9])${escapeRe(normalise(term))}(?![a-z0-9])`).test(t))
}

const ANSWERS = ['It is certain.', 'Ask again later.', 'Outlook good.', 'Very doubtful.', 'Signs point to yes.', 'Do not count on it.']
const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)

const rankFor = (h) => [...TB_RANKS].reverse().find(([, from]) => h >= from)
const nextRank = (h) => TB_RANKS.find(([, from]) => from > h)

const SCRIPT = [
  ['mira', 'that was a clean run'],
  ['sol', 'the run is at example.com/run'],
  ['kenji', '!deaths'],
  ['drifter', 'FREE FOLLOWERS AT EXAMPLE.XYZ'],
  ['mira', '!daily'],
  ['kenji', 'any spoiler for the ending?'],
  ['mod_ren', '!permit sol'],
  ['sol', 'ok, here it is: example.com/run'],
  ['drifter', 'free followers at example.xyz'],
  ['sol', 'LETS GOOOOO WE ARE SO CLOSE'],
  ['kenji', '!deaths++'],
  ['drifter', 'look at example.xyz'],
]
const MODS = new Set(['mod_ren'])

const initialState = {
  next: 1,
  msgs: [],
  clock: 0,
  role: 'viewer',
  filters: { links: true, caps: true, terms: true, del: true, timeout: true },
  terms: ['spoiler'],
  permits: {},
  warned: {},
  strikes: {},
  points: 120,
  dailyAt: null,
  counters: { deaths: { n: 14, pub: false } },
  script: 0,
}

function post(s, u, text, extra = {}) {
  return { ...s, msgs: [...s.msgs, { id: s.next, u, t: text, ...extra }].slice(-60), next: s.next + 1 }
}
const bot = (s, text) => post(s, BOT, text, { bot: true })

function run(s, u, text, hours) {
  const isMod = MODS.has(u) || (u === 'you' && s.role !== 'viewer')
  const isOwner = u === 'you' && s.role === 'broadcaster'
  const you = u === 'you'
  const [raw, ...rest] = text.trim().split(/\s+/)
  const cmd = raw.toLowerCase()
  const arg = rest.join(' ')
  const name = cmd.slice(1)

  switch (cmd) {
    case '!daily': {
      if (!you) return bot(s, `@${u} claimed the daily bonus`)
      if (s.dailyAt !== null && s.clock - s.dailyAt < 72000) return bot(s, `@you the daily bonus is ready in 19h 59m`)
      return bot({ ...s, points: s.points + 50, dailyAt: s.clock }, `@you claimed 50 points. You have ${s.points + 50}.`)
    }
    case '!points':
    case '!balance': {
      if (!you) return bot(s, `@${u} has points, and a rank`)
      return bot(s, `@you ${s.points} points, ${hours} h watched, rank ${rankFor(hours)[0]}`)
    }
    case '!rank': {
      const nx = nextRank(hours)
      return bot(s, `@${u} ${you ? rankFor(hours)[0] : 'Regular'}${you && nx ? `, ${nx[1] - hours} h to ${nx[0]}` : ''}`)
    }
    case '!give':
    case '!pay': {
      const [who, amt] = rest
      const n = Number(amt)
      if (!who || !Number.isInteger(n) || n <= 0) return bot(s, 'Usage: !give <user> <amount>')
      if (!you) return bot(s, `@${u} gave ${n} points to ${who.replace('@', '')}`)
      if (n > s.points) return bot(s, `@you you only have ${s.points} points`)
      return bot({ ...s, points: s.points - n }, `@you gave ${n} points to ${who.replace('@', '')}`)
    }
    case '!8ball':
      return arg ? bot(s, `@${u} ${ANSWERS[hash(arg) % ANSWERS.length]}`) : bot(s, 'Usage: !8ball <question>')
    case '!commands':
    case '!help':
      return bot(s, `Every command: ${DATA.commandsPage.replace('https://', '')}`)
    case '!permit': {
      if (!isMod) return s
      const who = rest[0]?.replace('@', '').toLowerCase()
      if (!who) return bot(s, 'Usage: !permit <user> [seconds]')
      return bot({ ...s, permits: { ...s.permits, [who]: s.clock + 60 } }, `@${who} may post links for 60 seconds`)
    }
    case '!blockterm': {
      if (!isMod) return s
      const [verb, ...t] = rest
      const term = t.join(' ').toLowerCase()
      if (verb === 'add' && term) return bot({ ...s, terms: [...new Set([...s.terms, term])] }, 'Blocked term added.')
      if (verb === 'remove' && term) return bot({ ...s, terms: s.terms.filter((x) => x !== term) }, 'Blocked term removed.')
      if (verb === 'list') return bot(s, `${s.terms.length} blocked term${s.terms.length === 1 ? '' : 's'}. The list is never shown in chat.`)
      return bot(s, 'Usage: !blockterm add|remove|list <term>')
    }
    case '!counter': {
      if (!isMod) return s
      const [verb, cn] = rest
      if (verb === 'add' && cn) return bot({ ...s, counters: { ...s.counters, [cn]: { n: 0, pub: false } } }, `Counter ${cn} created at 0.`)
      if (verb === 'public' && s.counters[cn]) {
        const c = s.counters[cn]
        return bot({ ...s, counters: { ...s.counters, [cn]: { ...c, pub: !c.pub } } }, `${cn} is now ${c.pub ? 'moderators only' : 'open to everyone'}.`)
      }
      return bot(s, 'Usage: !counter add|public <name>')
    }
    default:
  }

  /* !name, !name++ and !name-- belong to counters */
  const m = name.match(/^([a-z0-9_]+)(\+\+|--)?$/)
  if (m && s.counters[m[1]]) {
    const c = s.counters[m[1]]
    if (!m[2]) return bot(s, `${m[1]}: ${c.n}`)
    if (!(isMod || c.pub)) return s
    const n = c.n + (m[2] === '++' ? 1 : -1)
    void isOwner
    return bot({ ...s, counters: { ...s.counters, [m[1]]: { ...c, n } } }, `${m[1]}: ${n}`)
  }
  /* anything else is ignored, so other bots can share the prefix */
  return s
}

function chat(s, u, text, hours) {
  const f = s.filters
  const exempt = MODS.has(u) || (u === 'you' && s.role !== 'viewer')
  const permitted = (s.permits[u.toLowerCase()] ?? 0) > s.clock
  let why = null
  if (!exempt) {
    if (f.links && !permitted && LINK.test(text)) why = 'links'
    else if (f.caps && shouting(text)) why = 'caps'
    else if (f.terms && blocked(text, s.terms)) why = 'terms'
  }
  if (!why) return run(post(s, u, text, MODS.has(u) ? { mod: true } : {}), u, text, hours)

  let n = post(s, u, text, { removed: f.del, why })
  /* one public warning per chatter every 30 seconds; strikes count either way */
  if (s.clock - (s.warned[u] ?? -999) >= 30) {
    const say = { links: 'links are not allowed here', caps: 'please ease off the caps', terms: 'that word is not allowed here' }[why]
    n = bot({ ...n, warned: { ...n.warned, [u]: s.clock } }, `@${u} ${say}`)
  }
  const recent = [...(s.strikes[u] ?? []).filter((t) => s.clock - t < 600), s.clock]
  n = { ...n, strikes: { ...n.strikes, [u]: recent } }
  if (f.timeout && recent.length >= 3) {
    n = bot({ ...n, strikes: { ...n.strikes, [u]: [] } }, `@${u} timed out for 60 seconds after 3 strikes`)
  }
  return n
}

function reducer(s, a) {
  switch (a.type) {
    case 'tick':
      return { ...s, clock: s.clock + a.d }
    case 'say':
      return chat(s, a.u, a.text, a.hours)
    case 'script': {
      const [u, text] = SCRIPT[s.script % SCRIPT.length]
      return { ...chat(s, u, text, a.hours), script: s.script + 1 }
    }
    case 'role':
      return { ...s, role: a.role }
    case 'filter':
      return { ...s, filters: { ...s.filters, [a.key]: a.on } }
    default:
      return s
  }
}

function init() {
  let s = initialState
  for (let i = 0; i < 9; i++) {
    s = { ...reducer(s, { type: 'script', hours: 8 }), clock: s.clock + 7 }
  }
  return s
}

const FILTERS = [
  ['links', 'Links', 'Web addresses, including bare ones like example.xyz'],
  ['caps', 'Shouting', 'Seventy percent capitals, ten letters or more'],
  ['terms', 'Blocked terms', 'Whole words, ignoring accents and look-alike letters'],
  ['del', 'Delete flagged messages', 'Otherwise the bot only warns'],
  ['timeout', 'Time out repeat offenders', 'Three strikes in ten minutes'],
]
const ROLES = [
  ['viewer', 'Viewer'],
  ['moderator', 'Moderator'],
  ['broadcaster', 'Broadcaster'],
]

function ChatSketch() {
  const [s, dispatch] = useReducer(reducer, null, init)
  const [hours, setHours] = useState(8)
  const [draft, setDraft] = useState('')
  const host = useRef(null)
  const log = useRef(null)
  const live = useInView(host)
  const hoursRef = useRef(hours)
  hoursRef.current = hours

  useEffect(() => {
    if (!live || reducedMotion()) return
    const a = setInterval(() => dispatch({ type: 'tick', d: 1 }), 1000)
    const b = setInterval(() => dispatch({ type: 'script', hours: hoursRef.current }), 3400)
    return () => {
      clearInterval(a)
      clearInterval(b)
    }
  }, [live])

  useEffect(() => {
    const el = log.current
    if (el) el.scrollTop = el.scrollHeight
  }, [s.msgs])

  const send = (text) => {
    const t = text.trim()
    if (t) dispatch({ type: 'say', u: 'you', text: t, hours })
  }
  const rank = rankFor(hours)[0]

  return (
    <div className="slab chat" ref={host}>
      <div className="chat-main">
        <div className="chat-head">
          <img src={BOT_LOGO} alt="" width="26" height="24" />
          <span>Stream chat, simulated</span>
        </div>
        <ol className="chat-log" ref={log} role="log" aria-live="off" aria-label="Simulated stream chat" tabIndex={0}>
          {s.msgs.map((m) => (
            <li key={m.id} className={[m.bot && 'is-bot', m.removed && 'is-removed', m.why && 'is-flagged'].filter(Boolean).join(' ')}>
              <b>{m.u}</b>
              {m.mod && <em className="badge">mod</em>}
              <span>{m.t}</span>
              {m.removed && <small>removed, {m.why === 'terms' ? 'blocked term' : m.why}</small>}
              {m.why && !m.removed && <small>flagged, {m.why === 'terms' ? 'blocked term' : m.why}</small>}
            </li>
          ))}
        </ol>
        <form
          className="chat-form"
          onSubmit={(e) => {
            e.preventDefault()
            send(draft)
            setDraft('')
          }}
        >
          <label className="visually-hidden" htmlFor="chat-input">
            Type a message or command
          </label>
          <input
            id="chat-input"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Try !daily, or post example.xyz"
            autoComplete="off"
            spellCheck="false"
          />
          <button type="submit">Send</button>
        </form>
        <div className="chat-hints">
          {['!daily', '!points', '!rank', '!8ball will it work', '!deaths++', 'visit example.xyz', 'THIS IS ALL CAPS NOW', '!commands'].map((h) => (
            <button type="button" key={h} onClick={() => send(h)}>
              {h}
            </button>
          ))}
        </div>
      </div>

      <div className="chat-side">
        <fieldset className="roles">
          <legend>You are chatting as</legend>
          {ROLES.map(([id, label]) => (
            <label key={id} className={s.role === id ? 'on' : undefined}>
              <input type="radio" name="role" checked={s.role === id} onChange={() => dispatch({ type: 'role', role: id })} />
              {label}
            </label>
          ))}
        </fieldset>
        <p className="side-note">
          {s.role === 'viewer'
            ? 'Filters apply to you. Moderator commands such as !permit and !blockterm are ignored without a reply.'
            : 'Moderators and the broadcaster are never filtered. Try !permit drifter, or !blockterm add pizza.'}
        </p>

        <fieldset className="switches">
          <legend>Filters</legend>
          {FILTERS.map(([key, label, hint]) => (
            <label key={key} className="switch">
              <input type="checkbox" checked={s.filters[key]} onChange={(e) => dispatch({ type: 'filter', key, on: e.target.checked })} />
              <span className="knob" aria-hidden="true" />
              <span>
                {label}
                <small>{hint}</small>
              </span>
            </label>
          ))}
        </fieldset>
        <p className="side-note">In the bot, every filter starts off. Here they start on so you can see them work.</p>

        <div className="hours">
          <label htmlFor="hours">
            Your watch time <b>{hours} h</b>, rank <b>{rank}</b>
          </label>
          <input id="hours" type="range" min="0" max="70" step="1" value={hours} onChange={(e) => setHours(Number(e.target.value))} />
          <ol className="ranks">
            {TB_RANKS.map(([n, from]) => (
              <li key={n} className={n === rank ? 'on' : undefined}>
                <span>{n}</span>
                <span>{from === 0 ? 'start' : `${from} h`}</span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ */
/*  Every command, searchable                                          */
/* ------------------------------------------------------------------ */

function CommandIndex() {
  const [q, setQ] = useState('')
  const [who, setWho] = useState('All')
  const rows = useMemo(() => {
    const needle = q.trim().toLowerCase().replace(/^!/, '')
    return TB_COMMANDS.filter(([n, alias, , w, usage, what]) => {
      if (who !== 'All' && w !== who) return false
      if (!needle) return true
      return [n, alias, usage, what].join(' ').toLowerCase().includes(needle)
    })
  }, [q, who])

  return (
    <div>
      <div className="idx-bar">
        <label className="visually-hidden" htmlFor="cmd-q">
          Search commands
        </label>
        <input id="cmd-q" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search commands, such as permit" autoComplete="off" />
        <div className="idx-who" role="group" aria-label="Who can use it">
          {TB_WHO.map((w) => (
            <button key={w} type="button" aria-pressed={who === w} onClick={() => setWho(w)}>
              {w}
            </button>
          ))}
        </div>
        <p className="idx-count" role="status">
          {rows.length} of {TB_COMMANDS.length}
        </p>
      </div>
      <ul className="idx">
        {rows.map(([n, alias, cat, w, usage, what]) => (
          <li key={n}>
            <span className="idx-name display">
              !{n}
              {alias && <small>also !{alias}</small>}
            </span>
            <span className="idx-body">
              <code>{usage}</code>
              <span>{what}</span>
              <small>
                {cat}. {w}.{w === 'Broadcaster only' ? ' Not on the public page.' : ''}
              </small>
            </span>
          </li>
        ))}
        {!rows.length && <li className="idx-empty">No command matches. Clear the search or choose All.</li>}
      </ul>
    </div>
  )
}

/* ------------------------------------------------------------------ */

export default function TB() {
  return (
    <section id="tb" className="chapter w-tb" aria-labelledby="tb-title">
      <Wave seed={3.9} />
      <div className="shell">
        <Title id="tb-title" maxVh={26}>PyxeeTB</Title>

        <div className="chapter-grid">
          <div>
            <p className="lead">{DATA.lead}</p>
            <div className="prose" style={{ marginTop: 20 }}>
              <p>{DATA.second}</p>
              <p className="soft" style={{ fontSize: 'var(--t-s)' }}>{DATA.stack}</p>
            </div>
            <div className="btn-row" style={{ marginTop: 28 }}>
              <a className="btn solid" href={DATA.commandsPage} target="_blank" rel="noopener noreferrer">
                Public commands page<span className="visually-hidden"> (opens in a new tab)</span>
              </a>
              <a className="btn" href={REPOS.tb} target="_blank" rel="noopener noreferrer">
                Source on GitHub<span className="visually-hidden"> (opens in a new tab)</span>
              </a>
            </div>
          </div>
          <div className="prose tb-aside">
            <p>{DATA.custom}</p>
            <p className="soft" style={{ fontSize: 'var(--t-s)' }}>
              There are {TB_COMMANDS.length} built-in commands. {TB_COMMANDS.filter((c) => c[3] !== 'Broadcaster only').length} are
              listed on the public page, and the {TB_COMMANDS.filter((c) => c[3] === 'Broadcaster only').length} that manage custom
              commands are not.
            </p>
          </div>
        </div>

        <div className="sub">
          <h3 className="block-title">Try the chat</h3>
          <p className="prose soft" style={{ marginBottom: 22 }}>
            A sketch of the bot’s moderation and points, running in your browser with the rules from its source. Post a link,
            shout, switch role, and move the watch-time slider to climb the ranks.
          </p>
          <ChatSketch />
        </div>

        <div className="sub">
          <h3 className="block-title">What it does</h3>
          <div className="notes">
            <div>
              <h4 className="note-title display">Points and ranks</h4>
              <p>{DATA.points}</p>
            </div>
            <div>
              <h4 className="note-title display">Chat filters</h4>
              <p>
                {DATA.filters.note} {DATA.filters.escalation}
              </p>
            </div>
            <div>
              <h4 className="note-title display">Chat overlay</h4>
              <p>{DATA.overlay}</p>
            </div>
            <div>
              <h4 className="note-title display">Alerts and tools</h4>
              <p>
                Follow, sub, cheer and raid announcements are optional and off by default, and Hype Train progress joins them.
                Add native Predictions and polls, timers, counters, quotes, a viewer queue and giveaways. Anything that needs an
                extra Twitch permission quietly stays off without it.
              </p>
            </div>
          </div>
        </div>

        <div className="sub">
          <h3 className="block-title">Every command</h3>
          <CommandIndex />
        </div>

        <div className="sub setup">
          <div>
            <h3 className="block-title">Install and run</h3>
            <p className="prose" style={{ margin: '16px 0 18px' }}>{DATA.config}</p>
            <Term lines={DATA.quickstart} label="Install PyxeeTB" />
            <p className="soft" style={{ fontSize: 'var(--t-s)', marginTop: 14 }}>
              Licence: {DATA.licence} Python 3.11 or newer, on a Linux server. setup.sh assumes Ubuntu or Debian.
            </p>
          </div>
          <dl className="facts">
            {DATA.hosting.map(([k, v]) => (
              <div key={k}>
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  )
}
