import { useState } from 'react'
import { copyText } from '../lib/hooks'

/* Lines starting with # are notes. Everything else is a command, and
   copying takes the commands only. */
export default function Term({ lines, prompt = '$', label = 'Commands' }) {
  const [done, setDone] = useState(false)
  const commands = lines.filter((l) => !l.startsWith('#')).map((l) => l.replace(/\s+#.*$/, ''))

  const copy = () => {
    copyText(commands.join('\n')).then(() => {
      setDone(true)
      setTimeout(() => setDone(false), 1800)
    })
  }

  return (
    <div className="term" role="group" aria-label={label}>
      <button type="button" className="copy" onClick={copy}>
        {done ? 'Copied' : 'Copy commands'}
      </button>
      <span className="visually-hidden" role="status">
        {done ? 'Commands copied to clipboard' : ''}
      </span>
      <pre style={{ margin: 0 }} tabIndex={0}>
        {lines.map((l, i) => {
          const note = l.startsWith('#')
          return (
            <code key={i} className={note ? 'note' : undefined}>
              {!note && (
                <span className="ps" aria-hidden="true">
                  {prompt}
                </span>
              )}
              {l}
              {'\n'}
            </code>
          )
        })}
      </pre>
    </div>
  )
}
