/* What the GitHub API cannot say. Everything else comes from snapshot.json.
   A repository that is in none of these lists still appears, under "More". */

/* Hidden everywhere: this site and the profile repository. */
export const HIDE = ['PyxeeBot-Page', 'Pylxyr']

/* Shown first, before the rest of FEATURE. */
export const PIN = ['Pyxee']

/* The projects featured in the rack, in this order (PIN is moved to the front). */
export const FEATURE = ['Pyxee', 'PyxeeBot', 'Wishtory', 'Tally', 'AK400SE']

/* hue: 0-360, the project's own colour. blurb: one line, grounded in src/data/inventory.js.
   A repository without a hue gets one derived from its name. */
export const OVERRIDE = {
  Pyxee: {
    hue: 22,
    blurb: 'A gapless music player for Windows and Android that plays songs from YouTube Music and the files on your PC.',
  },
  PyxeeBot: {
    hue: 268,
    blurb: 'A self-hosted Discord music bot with a live now-playing panel, vote-skip and Last.fm suggestions.',
  },
  Wishtory: {
    hue: 82,
    blurb: 'A wish-history and pity tracker for Genshin Impact, Honkai: Star Rail and Zenless Zone Zero, read from the game’s own files.',
  },
  Tally: {
    hue: 152,
    blurb: 'A private expense and budget tracker for Android. It asks for no internet permission and keeps everything on the phone.',
  },
  AK400SE: {
    hue: 196,
    blurb: 'A Windows tray app that shows CPU temperature and load on the display of the DeepCool AK400 Digital SE cooler.',
  },
  PyxeeRadio: { hue: 330 },
  PyxeeTB: { hue: 300, blurb: 'A Twitch chat bot written in Python.' },
  PTB: { hue: 40, blurb: 'The Rust rewrite of PyxeeTB.' },
}

/* Shown only when snapshot.json holds no repositories at all. */
export const SEED = ['Pyxee', 'PyxeeBot', 'Wishtory', 'Tally', 'AK400SE', 'PyxeeRadio', 'PyxeeTB', 'PTB'].map((name) => ({
  name,
  url: `https://github.com/Pylxyr/${name}`,
  topics: [],
  commits: [],
  weeks: null,
  release: null,
  pushed: null,
}))
