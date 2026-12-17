import snapshot from './snapshot.json'
import { HIDE, PIN, FEATURE, OVERRIDE, SEED } from './overrides.js'
import { INVENTORY } from './inventory.js'

/* A hue for a repository the config does not know yet: stable, derived from its name. */
function hueFor(name) {
  let h = 0
  for (const c of name) h = (h * 31 + c.charCodeAt(0)) % 360
  return h
}

const order = [...PIN, ...FEATURE.filter((n) => !PIN.includes(n))]

export function loadProjects() {
  const repos = snapshot.repos?.length ? snapshot.repos : SEED
  const visible = repos.filter((r) => !HIDE.includes(r.name))
  const featured = order.map((n) => visible.find((r) => r.name === n)).filter(Boolean)
  const rest = visible
    .filter((r) => !order.includes(r.name))
    .sort((a, b) => (b.pushed ?? '').localeCompare(a.pushed ?? '') || a.name.localeCompare(b.name))

  const build = (r, i, isFeatured) => {
    const o = OVERRIDE[r.name] ?? {}
    return {
      ...r,
      hue: o.hue ?? hueFor(r.name),
      blurb: o.blurb || r.description || 'A public repository by Pylxyr.',
      features: INVENTORY[r.name] ?? [],
      featured: isFeatured,
      pinned: PIN.includes(r.name),
      first: i === 0 && isFeatured,
      index: i,
    }
  }
  const projects = [...featured.map((r, i) => build(r, i, true)), ...rest.map((r, i) => build(r, featured.length + i, false))]
  return { projects, generated: snapshot.generated ?? null }
}

/* Start of the week (Sunday, UTC) that the last of the 52 bars covers. */
export function weekStarts(generated) {
  const d = new Date(generated ?? Date.now())
  const sunday = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()) - d.getUTCDay() * 864e5
  return Array.from({ length: 52 }, (_, i) => new Date(sunday - (51 - i) * 7 * 864e5))
}

export const sum = (a) => (a ?? []).reduce((x, y) => x + y, 0)
