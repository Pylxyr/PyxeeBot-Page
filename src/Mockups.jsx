/* In-page UI sketches. Drawn with the site's tokens so they follow light/dark.
   They are illustrative: layout and labels follow each project's README, text and numbers are placeholders. */
const LOGO = `${import.meta.env.BASE_URL}assets/logo.png`
const Btn = ({ c = '', children }) => <span className={`mk-btn ${c}`}>{children}</span>
const HEALTH = [
  ['Twitch chat', 'Connected'], ['Bot account sign-in', 'Authorized'], ['Broadcaster sign-in', 'Authorized'],
  ['Audio encoder', 'Starts with the first song', 1], ['Web server', '127.0.0.1:8098 (this PC only)'],
  ['yt-dlp workers', '1 running (up to 2)'], ['ffmpeg', 'Found'], ['JS runtime (node)', 'Found'],
]
const STATS = [['Uptime', '3m 19s', 'Since 08:50 AM'], ['Listeners', '0', 'OBS audio connections'], ['In queue', '1', 'Auto-radio is on'], ['Played · last hour', '2', '1 skipped · 0 failed']]

function Dash({ lite }) {
  return (
    <div className={`mk mk-dash${lite ? ' lite' : ''}`}>
      {!lite && (
        <aside className="mk-side">
          <b>PyxeeRadio</b><span className="on">Dashboard</span><span>Logs</span><span>Settings</span>
          <small>Running</small>
        </aside>
      )}
      <div className="mk-main">
        <div className="mk-stats">
          {STATS.map(([k, v, s]) => (
            <div key={k} className="mk-card"><h6>{k}</h6><div className="mk-big">{v}</div><small>{s}</small></div>
          ))}
        </div>
        <div className="mk-two">
          <div className="mk-card">
            <h6>Now playing</h6>
            <b>YOASOBI「怪物」Official Music Video</b>
            <div className="mk-es">YOASOBI</div>
            <div className="mk-prog"><code>0:17</code><span className="mk-track"><i style={{ '--p': '8%' }} /></span><code>3:28</code></div>
          </div>
          <div className="mk-card">
            <h6>Queue</h6>
            <div className="mk-qrow"><span>1 · [MV] REOL - No title</span><small>Pylxyr</small></div>
          </div>
        </div>
        {!lite && (
          <>
            <div className="mk-card">
              <h6>Connections &amp; health</h6>
              <div className="mk-health">
                {HEALTH.map(([k, v, idle]) => (
                  <div key={k}><i className={idle ? 'idle' : ''} />{k}<span>{v}</span></div>
                ))}
              </div>
            </div>
            <div className="mk-card">
              <h6>Add to OBS</h6>
              {[['Audio source · Media Source', 'stream.opus'], ['Now-playing overlay · Browser Source', 'overlay']].map(([k, u]) => (
                <div key={u} className="mk-obs"><div>{k}<code>http://127.0.0.1:8098/{u}</code></div><Btn>Copy</Btn></div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function Overlay() {
  return (
    <div className="mk mk-ov">
      <img className="mk-cover" src={LOGO} alt="" />
      <div className="mk-ovm">
        <b>Song title</b>
        <div className="mk-es">Artist</div>
        <div className="mk-prog"><code>0:41</code><span className="mk-track"><i style={{ '--p': '20%' }} /></span><code>3:28</code></div>
      </div>
    </div>
  )
}

const CHAT = [
  ['mira', 0, '!daily'], ['pyxeetb', 1, '@mira daily points claimed'],
  ['kenji', 0, '!deaths++'], ['pyxeetb', 1, 'deaths counter bumped'],
  ['mod_ren', 0, '!permit @sol', 1], ['pyxeetb', 1, '@sol may post one link'],
]
function Chat() {
  return (
    <div className="mk">
      <div className="mk-chead">Stream chat</div>
      {CHAT.map(([u, isBot, m, mod], i) => (
        <div key={i} className={`mk-cl${isBot ? ' bot' : ''}`}>
          {mod && <em className="mk-mod">MOD</em>}
          <b>{u}</b><span>{m}</span>
        </div>
      ))}
    </div>
  )
}

function Console({ cmds = [] }) {
  return (
    <div className="mk">
      <div className="mk-url">127.0.0.1:8098/commands</div>
      <div className="mk-trows">
        {cmds.slice(0, 7).map(([c, d]) => (
          <div key={c}><code>{c}</code><span>{d}</span></div>
        ))}
      </div>
    </div>
  )
}

const QUEUE = [['Song title', 'Artist'], ['Song title', 'Artist'], ['Song title', 'Artist']]
function Player() {
  return (
    <div className="mk mk-player">
      <div className="mk-chead mk-top"><span>Pyxee</span><span>⚙ Settings</span></div>
      <div className="mk-tabs"><span className="on">Home</span><span>Search</span><span>Library</span></div>
      <div className="mk-trows">
        {QUEUE.map(([t, a], i) => (
          <div key={i}><b>{t}</b><span>{a}</span></div>
        ))}
      </div>
      <div className="mk-bar">
        <div className="mk-prog"><code>1:12</code><span className="mk-track"><i style={{ '--p': '30%' }} /></span><code>3:58</code></div>
        <div className="mk-btns"><Btn>⏮</Btn><Btn c="on">❚❚</Btn><Btn>⏭</Btn></div>
      </div>
    </div>
  )
}

const THEMES = ['Dark', 'Light', 'YT Music', 'OLED black', 'Deep blue', 'Sky', 'Graphite and gold', 'Turquoise', 'Ember', 'Paper']
function Themes() {
  return (
    <div className="mk">
      <div className="mk-chead">Settings · Appearance</div>
      <div className="mk-chips">
        {THEMES.map((t, i) => (
          <span key={t} className={i === 0 ? 'on' : undefined}>{t}</span>
        ))}
      </div>
      <div className="mk-btns"><Btn>Match system</Btn><Btn>Customize…</Btn><Btn>Export</Btn><Btn>Import</Btn></div>
    </div>
  )
}

const MOCKS = { dash: Dash, dashLite: (p) => <Dash {...p} lite />, overlay: Overlay, chat: Chat, console: Console, player: Player, themes: Themes }

export function Mock({ id, cmds }) {
  const C = MOCKS[id]
  return C ? <C cmds={cmds} /> : null
}
