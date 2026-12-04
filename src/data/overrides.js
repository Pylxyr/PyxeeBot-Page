/* What the GitHub data cannot say. Everything else comes from the snapshot. */
export const HIDE = ['PyxeeBot-Page', 'Pylxyr']          // this site and the profile repo
export const PIN = ['Pyxee']                               // shown first, in this order
export const OVERRIDE = {
  Pyxee: { hue: 22, blurb: 'A gapless music player for Windows and Linux that plays music found online.' },
  PyxeeTB: { blurb: 'A Twitch chat bot written in Python.' },
  PTB: { blurb: 'The Rust rewrite of PyxeeTB.' },
}
/* Shown only until the first snapshot exists. */
export const SEED = ['Pyxee', 'PyxeeRadio', 'PyxeeTB', 'PTB', 'Wishtory', 'AK400SE'].map((name) => ({
  name, url: `https://github.com/Pylxyr/${name}`, topics: [], commits: [], weeks: null, release: null, pushed: null,
}))
