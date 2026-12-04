import snap from './snapshot.json'
import { HIDE, PIN, OVERRIDE, SEED } from './overrides'

const hash = (s) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)
const rank = (n) => (PIN.includes(n) ? PIN.indexOf(n) : 99)

export const generated = snap.generated
export const projects = (snap.repos.length ? snap.repos : SEED)
  .filter((r) => !HIDE.includes(r.name))
  .map((r) => ({ ...r, ...OVERRIDE[r.name], hue: OVERRIDE[r.name]?.hue ?? hash(r.name) % 360, blurb: OVERRIDE[r.name]?.blurb ?? r.description ?? '' }))
  .sort((a, b) => rank(a.name) - rank(b.name) || (b.pushed ?? '').localeCompare(a.pushed ?? ''))
