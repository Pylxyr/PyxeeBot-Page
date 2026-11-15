import { useRef } from 'react'
import { useFit, useStretch } from '../lib/hooks'

/* A station title. It is sized so that, at its widest, it spans the page,
   and it widens from a narrow cut to that width once, when you arrive. */
export default function Title({ id, children, maxVh = 17, tag: Tag = 'h2' }) {
  const ref = useRef(null)
  const text = String(children)
  useFit(ref, text, { wdth: 140, wght: 850, maxVh })
  useStretch(ref, { from: 56, to: 140, fromW: 480, toW: 850 })
  return (
    <Tag className="station-title display" id={id} ref={ref} tabIndex={-1}>
      {children}
    </Tag>
  )
}
