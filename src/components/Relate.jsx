import { useState } from 'react'
import { RELATIONS } from '../data'
import '../styles/relate.css'

/* Three nodes, three lines. A line's weight is how closely the two
   projects work together, so the picture says the answer before the text. */

const NODE = {
  PyxeeTB: { x: 96, y: 96, accent: 'var(--c-tb)' },
  PyxeeRadio: { x: 324, y: 96, accent: 'var(--c-radio)' },
  Pyxee: { x: 210, y: 300, accent: 'var(--c-pyxee)' },
}
const WIDTH = { strong: 12, medium: 6, thin: 2.5 }

/* each edge bows outward a little so the three never read as a plain triangle */
const BEND = [
  [0, -34],
  [38, 22],
  [-38, 22],
]

export default function Relate() {
  const [on, setOn] = useState(null)

  return (
    <div className="relate">
      <div className="rel-grid">
          <svg className="rel-fig" viewBox="0 0 420 380" role="img" aria-label="PyxeeTB and PyxeeRadio are joined by a heavy line, PyxeeRadio and Pyxee by a medium line, and PyxeeTB and Pyxee by a thin one.">
            {RELATIONS.map((r, i) => {
              const a = NODE[r.a]
              const b = NODE[r.b]
              const [bx, by] = BEND[i]
              const cx = (a.x + b.x) / 2 + bx
              const cy = (a.y + b.y) / 2 + by
              const dim = on !== null && on !== i
              return (
                <path
                  key={r.a + r.b}
                  d={`M${a.x},${a.y} Q${cx},${cy} ${b.x},${b.y}`}
                  className={`rel-edge${on === i ? ' flow' : ''}${dim ? ' dim' : ''}`}
                  strokeWidth={WIDTH[r.weight]}
                />
              )
            })}
            {Object.entries(NODE).map(([name, n]) => (
              <g key={name} transform={`translate(${n.x} ${n.y})`}>
                <circle r="40" style={{ fill: `color-mix(in srgb, ${n.accent} 22%, var(--bg))`, stroke: n.accent }} strokeWidth="5" />
                <text y={name === 'Pyxee' ? 76 : -56} textAnchor="middle" className="rel-label">
                  {name}
                </text>
              </g>
            ))}
          </svg>

          <ul className="rel-list">
            {RELATIONS.map((r, i) => (
              <li key={r.a + r.b} tabIndex={0} onMouseEnter={() => setOn(i)} onMouseLeave={() => setOn(null)} onFocus={() => setOn(i)} onBlur={() => setOn(null)}>
                <h3 className="block-title">
                  {r.a} and {r.b}
                </h3>
                <p>{r.text}</p>
              </li>
            ))}
          </ul>
      </div>
    </div>
  )
}
