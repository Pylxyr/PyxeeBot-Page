/* Each station is a colour world, applied to <html> so the whole page,
   including the area behind it, changes together.

   Safety: colour changes are a slow cross-fade (see base.css), and they are
   also rate limited here. However fast someone clicks through the tabs, the
   page never changes world more than once every 800 ms, so it cannot
   flash more than once or twice a second, well under the three-per-second
   limit in WCAG 2.3.1. Nothing on the page changes colour by itself. */

const MIN_GAP = 800
const KEYS = ['--bg', '--ink', '--accent']

let last = -Infinity
let timer = 0
let pending = null

function flush() {
  timer = 0
  const next = pending
  pending = null
  if (!next) return
  last = performance.now()
  const root = document.documentElement
  root.dataset.world = next.world
  KEYS.forEach((k) => {
    if (next.vars) root.style.setProperty(k, next.vars[k])
    else root.style.removeProperty(k)
  })
}

/* world: 'suite' | 'radio' | 'pyxee' | 'tb'. vars: optional colours that
   override the world, used by Pyxee's theme picker. */
export function applyWorld(world, vars = null) {
  pending = { world, vars }
  clearTimeout(timer)
  const wait = last + MIN_GAP - performance.now()
  if (wait <= 0) flush()
  else timer = setTimeout(flush, wait)
}
