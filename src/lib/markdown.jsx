/* A small, safe renderer for GitHub release notes: headings, bullet lists, paragraphs,
   **bold**, `code` and [links](https://...). No HTML is ever injected. */
const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\([^)\s]+\)|https?:\/\/[^\s)]+)/g

function inline(text, key) {
  return text.split(INLINE).filter(Boolean).map((part, i) => {
    const k = `${key}-${i}`
    if (part.startsWith('**')) return <strong key={k}>{inline(part.slice(2, -2), k)}</strong>
    if (part.startsWith('`')) return <code key={k}>{part.slice(1, -1)}</code>
    const link = part.match(/^\[([^\]]+)\]\(([^)\s]+)\)$/)
    /* Only absolute web links are kept; a link relative to the repository would point nowhere here, so its text stays. */
    if (link) return /^https?:\/\//.test(link[2]) ? <a key={k} href={link[2]} target="_blank" rel="noreferrer noopener">{link[1]}</a> : link[1]
    if (/^https?:\/\//.test(part)) return <a key={k} href={part} target="_blank" rel="noreferrer noopener">{part}</a>
    return part
  })
}

export function Markdown({ text }) {
  const lines = text.replace(/<!--[\s\S]*?-->/g, '').split('\n')
  const out = []
  let list = null
  let para = []
  const flushPara = () => { if (para.length) { out.push(<p key={`p${out.length}`}>{inline(para.join(' '), `p${out.length}`)}</p>); para = [] } }
  const flushList = () => { if (list) { out.push(<ul key={`u${out.length}`}>{list}</ul>); list = null } }
  lines.forEach((raw, n) => {
    const line = raw.trimEnd()
    const h = line.match(/^(#{1,4})\s+(.*)$/)
    const li = line.match(/^\s*[-*]\s+(.*)$/)
    if (h) { flushPara(); flushList(); out.push(<h4 key={`h${n}`}>{inline(h[2], `h${n}`)}</h4>) }
    else if (li) { flushPara(); (list ??= []).push(<li key={`l${n}`}>{inline(li[1], `l${n}`)}</li>) }
    else if (!line.trim()) { flushPara(); flushList() }
    else { flushList(); para.push(line.trim()) }
  })
  flushPara(); flushList()
  return <div className="notes">{out}</div>
}
