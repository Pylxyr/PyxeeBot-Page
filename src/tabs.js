/* The page is four stations, each with a few tabs. One station and one tab
   are on screen at a time. The hint is shown beside the tab on wide screens. */

export const STATION_ORDER = ['suite', 'radio', 'pyxee', 'tb']

export const MAP = {
  suite: {
    name: 'Pyxee Suite',
    short: 'Suite',
    tabs: [
      { id: 'overview', label: 'Overview', hint: 'Three tools, one developer' },
      { id: 'together', label: 'How they relate', hint: 'What connects them, and what does not' },
    ],
  },
  radio: {
    name: 'PyxeeRadio',
    short: 'Radio',
    tabs: [
      { id: 'overview', label: 'Overview', hint: 'What it is and what it does' },
      { id: 'try', label: 'Try it', hint: 'Make a request in a live sketch' },
      { id: 'how', label: 'How it works', hint: 'The path from chat to your stream' },
      { id: 'setup', label: 'Set up', hint: 'Install it and add it to OBS' },
    ],
  },
  pyxee: {
    name: 'Pyxee',
    short: 'Pyxee',
    tabs: [
      { id: 'overview', label: 'Overview', hint: 'What the player does' },
      { id: 'playback', label: 'Playback', hint: 'Gapless playback and crossfade' },
      { id: 'themes', label: 'Themes', hint: 'Pick a theme and resize the window' },
      { id: 'install', label: 'Install', hint: 'Windows, Linux and troubleshooting' },
    ],
  },
  tb: {
    name: 'PyxeeTB',
    short: 'TB',
    tabs: [
      { id: 'overview', label: 'Overview', hint: 'What it is and what it does' },
      { id: 'try', label: 'Try the chat', hint: 'Post a link, shout, change role' },
      { id: 'commands', label: 'Commands', hint: 'Every command, searchable' },
      { id: 'setup', label: 'Set up', hint: 'Install it and host it' },
    ],
  },
}

export const firstTab = (station) => MAP[station].tabs[0].id
