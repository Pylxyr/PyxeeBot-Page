import { useState } from 'react'
import { RELATIONS } from '../data'
import Title from './Title'
import Wave from './Wave'
import '../styles/relate.css'

/* Three nodes, three lines. A line's weight is how closely the two
   projects work together, so the picture says the answer before the text. */

const NODE = {
  PyxeeTB: { x: 96, y: 96, fill: '#cbbaff', ring: '#1a0a4d' },
  PyxeeRadio: { x: 324, y: 96, fill: '#ff4f1f', ring: '#1c0602' },
  Pyxee: { x: 210, y: 300, fill: '#0c1017', ring: '#c6f135' },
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
    <section id="relate" className="chapter relate" aria-labelledby="relate-title">
      <Wave seed={5.2} />
      <div className="shell">
        <Title id="relate-title" maxVh={20}>How they relate</Title>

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
                <circle r="40" fill={n.fill} stroke={n.ring} strokeWidth="5" />
                <text y={name === 'Pyxee' ? 76 : -56} textAnchor="middle" className="rel-label">
                  {name}
                </text>
              </g>
            ))}
          </svg>

          <ul className="rel-list">
            {RELATIONS.map((r, i) => (
              <li key={r.a + r.b} onMouseEnter={() => setOn(i)} onMouseLeave={() => setOn(null)}>
                <h3 className="block-title">
                  {r.a} and {r.b}
                </h3>
                <p>{r.text}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
