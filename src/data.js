/* Content for the Pyxee Suite page.
   Everything here was checked against the source of each repository
   (PyxeeRadio 1.4.6, Pyxee 0.5.2, PyxeeTB main) and not only its README. */

export const GITHUB = 'https://github.com/Pylxyr'

export const REPOS = {
  radio: 'https://github.com/Pylxyr/PyxeeRadio',
  pyxee: 'https://github.com/Pylxyr/Pyxee',
  tb: 'https://github.com/Pylxyr/PyxeeTB',
}

export const SUITE = {
  lede: 'Song requests for your stream, a chat bot that keeps it tidy, and a music player for your own listening. Three open-source tools by one developer. None of them needs a Pyxee account.',
  manifesto:
    'Each tool does one job and runs on hardware you control. They are separate programs, and none depends on another. Pick the one you came for.',
}

export const STATIONS = [
  { id: 'radio', name: 'PyxeeRadio', job: 'Viewers request songs in Twitch chat. They play into OBS.' },
  { id: 'pyxee', name: 'Pyxee', job: 'A gapless music player for Windows.' },
  { id: 'tb', name: 'PyxeeTB', job: 'A Twitch chat bot for moderation, points and alerts.' },
]

export const MARQUEE = [
  'Open source',
  'Self-hosted',
  'No Pyxee account',
  'Runs on hardware you control',
  'One developer',
  'Vibe coded with AI',
]

/* ------------------------------------------------------------------ */
/*  PyxeeRadio                                                         */
/* ------------------------------------------------------------------ */

export const RADIO = {
  version: '1.4.6',
  lead: 'Viewers type !sr with a song name or a YouTube link. The bot queues it and plays it through OBS next to a now-playing overlay.',
  second:
    'It runs on your own PC, serves on 127.0.0.1 only, and has no account, cloud service or telemetry. It is built to stay out of the way of your stream.',
  stack: 'Python 3.11+, a Tauri 2 and Svelte 5 desktop app, yt-dlp, and ffmpeg with Opus, bundled in the Windows installer.',
  commands: [
    ['!sr', 'Everyone', 'Queue a YouTube song by link, or search by name.'],
    ['!sq', 'Everyone', 'Show what is coming up. Also !songqueue. It is not !queue, so it never clashes with another bot.'],
    ['!skip', 'Mods, the broadcaster, or the requester', 'Skip once the next song is ready. If it is still loading, the current song keeps playing and the bot says so.'],
    ['!radio', 'Everyone checks, the broadcaster sets', 'Auto-radio on or off. When the queue runs dry, a related song plays instead of silence.'],
  ],
  notes: [
    {
      title: 'Always on air',
      text: 'The audio is one live stream that stays up as long as the bot runs. Open the address any time and you get silence while nothing plays, never a spinner or a disconnect. Songs hand over gaplessly.',
    },
    {
      title: 'Search, then pick',
      text: 'Type a name into the dashboard and up to six matches appear with picture, uploader and length. Click one to queue it. Pasting a YouTube link adds it straight away.',
    },
    {
      title: 'Sound and screen agree',
      text: 'The stream reaches OBS a few seconds after it is made, so the overlay and dashboard trail the player by the same amount. Raise or lower the overlay delay if yours still runs ahead.',
    },
    {
      title: 'Yours to look at',
      text: 'Light, dark or system, and eight colour styles: Twitch purple, Midnight, Ocean, Forest, Sunset, Rose, Graphite and AMOLED black. Closing to the tray really closes the window.',
    },
  ],
  needs: 'A free Twitch developer app (category Chat Bot, redirect http://localhost:4343/oauth/callback), a second Twitch account for the bot to chat as, made a moderator, and OBS. Authorize the two accounts in two different browsers.',
  privacy:
    'It talks to Twitch for chat, to YouTube for songs and thumbnails, and to GitHub for update checks, yt-dlp updates and a one-time download of yt-dlp’s JavaScript solver. That is the whole list. The local server refuses any request whose Host is not 127.0.0.1, localhost or ::1.',
  limits: 'YouTube only. It feeds OBS locally and does not stream to Twitch itself.',
  folder: '%APPDATA%\\TwitchRadio keeps its old name on purpose, so an existing install finds its settings and queue where it left them.',
  licence: 'Unlicense, public domain.',
  quickstart: [
    '# Windows: run PyxeeRadio Setup x.y.z.exe from the Releases page',
    '# Linux, from source (needs ffmpeg and a JS runtime such as Deno on PATH):',
    'git clone https://github.com/Pylxyr/PyxeeRadio.git',
    'cd PyxeeRadio',
    'python3 -m venv .venv && .venv/bin/pip install -r requirements.txt',
    'cp .env.example .env   # fill in the four Twitch values',
    '.venv/bin/python bot.py',
  ],
  obs: [
    ['Media Source, with Local File unticked', 'http://127.0.0.1:8098/stream.opus'],
    ['Browser Source, transparent, about 420 px wide', 'http://127.0.0.1:8098/overlay'],
  ],
  releases: 'https://github.com/Pylxyr/PyxeeRadio/releases/latest',
}

/* ------------------------------------------------------------------ */
/*  Pyxee                                                              */
/* ------------------------------------------------------------------ */

/* name, scheme, background, accent. Values from builtinThemes in
   ui_flutter/lib/app/theme/colors.dart. */
export const THEMES = [
  ['Ink', 'dark', '#0c1017', '#c6f135'],
  ['Frost', 'light', '#f2f3f0', '#4d7c0f'],
  ['OLED black', 'dark', '#000000', '#ff5c6a'],
  ['Deep blue', 'dark', '#0b1426', '#8b7bff'],
  ['Sky', 'light', '#f3f8ff', '#6b4fd8'],
  ['Graphite and gold', 'dark', '#1c1c1a', '#d4a72c'],
  ['Turquoise', 'dark', '#101416', '#1fd1c1'],
  ['Ember', 'dark', '#17110e', '#ff7a2f'],
  ['Paper', 'light', '#fffaf5', '#c2410c'],
  ['Amethyst', 'dark', '#120d1f', '#b388ff'],
  ['Forest', 'dark', '#0d1410', '#4ade80'],
  ['Crimson', 'dark', '#170c10', '#ff4d6d'],
  ['Synthwave', 'dark', '#130a24', '#ff3ea5'],
  ['Steel', 'dark', '#161a20', '#5eb8ff'],
  ['Midnight sun', 'dark', '#0c1320', '#ffcf4a'],
  ['Abyss', 'dark', '#071a1c', '#2dd4bf'],
  ['Mint', 'light', '#f1faf5', '#0f766e'],
  ['Lavender', 'light', '#f7f4fd', '#6d28d9'],
  ['Rose', 'light', '#fff5f7', '#be185d'],
  ['Sandstone', 'light', '#f8f4ec', '#8a5a00'],
  ['Silver', 'light', '#f4f5f7', '#2563eb'],
  ['Lemonade', 'light', '#fffdf0', '#926200'],
]

export const PYXEE = {
  version: '0.5.2',
  tagline: 'Search it. Queue it. Let it play.',
  lead: 'A gapless music player for Windows that plays music found online.',
  disclaimer: 'Pyxee is a hobby project and is not affiliated with YouTube or Google. It finds music with the open-source tool yt-dlp.',
  stack: 'Rust for audio, queue and library. Flutter and Dart for the interface.',
  features: [
    ['Gapless playback', 'Audio is decoded inside the app with libav, resampled and joined without a gap. No ffmpeg process is started.'],
    ['Search', 'Songs, videos, artists and playlists, with suggestions as you type. yt-dlp finds them, and a direct YouTube Music source sits beside it.'],
    ['Home and library', 'Home brings back what you just played and what you play most. The library, in SQLite, keeps your likes, playlists and history.'],
    ['Lyrics', 'Synced lines follow the song and the current one lights up, from LRCLIB.'],
    ['Sleep timer', 'Playback stops by itself when you fall asleep, and the volume fades out first.'],
    ['Tray, media keys and Discord', 'Controls in the tray, your keyboard’s media keys and the system media tile, and optional Discord presence in Settings.'],
    ['Updates', 'Pyxee checks for a newer version, shows what is new and installs it. The same page keeps yt-dlp current, which fixes most songs that suddenly stop loading.'],
    ['Themes', 'Twenty-two built in. Colours can come from the album art, Match system follows light and dark, and the editor checks readability. Share a theme as text, with up to thirty of your own.'],
  ],
  modes: [
    { id: 'compact', label: 'Under 900 px' },
    { id: 'wide', label: '900 px and up' },
    { id: 'xl', label: '1440 px and up' },
  ],
  notBack: [
    'Last.fm',
    'start with Windows',
    'single instance',
    'notifications',
    'a mini player',
    'the tray flyout',
    'taskbar thumbnail buttons and a jump list',
    'a log file and Diagnostics',
    'the Downloads tab, which is a placeholder',
  ],
  linux: 'There is no Linux version to install yet. The Flutter app has not been built or run on Linux, and the old package was removed.',
  install: 'Download Pyxee_x.y.z_x64-setup.exe from the latest release and run it. Prefer no installer? Each release also has a portable zip: unzip it anywhere and run Pyxee.exe, and everything it saves stays in a data folder beside it. Windows 10 (22H2) and Windows 11.',
  smartscreen: 'SmartScreen may warn the first time because the installer is not code-signed yet. Choose More info, then Run anyway.',
  help: [
    '# If songs will not load, try Settings, Updates first.',
    '# If a JavaScript runtime warning bothers you, install Deno:',
    'winget install DenoLand.Deno',
    '# To see debug output, start Pyxee from PowerShell:',
    '$env:PYXEE_LOG="debug"',
    '.\\Pyxee.exe',
  ],
  licence: 'MIT. It uses FFmpeg libraries under the LGPL 2.1 and bundles yt-dlp as a separate program, whose Windows build is GPL 3 or later.',
  releases: 'https://github.com/Pylxyr/Pyxee/releases/latest',
  docs: 'https://github.com/Pylxyr/Pyxee/blob/main/docs/development.md',
}

/* ------------------------------------------------------------------ */
/*  PyxeeTB                                                            */
/* ------------------------------------------------------------------ */

const P = 'Points and leaderboard'
const G = 'Games and fun'
const S = 'Stream info'
const M = 'Moderator tools'

/* name, aliases, category, who, usage, what it does. 35 entries, as in
   pyxeetb/commands_reference.py: 32 are listed publicly, 3 are not. */
export const TB_COMMANDS = [
  ['points', 'balance', P, 'Anyone', '!points [user]', 'Points, watch-time and rank, yours or another chatter’s.'],
  ['rank', '', P, 'Anyone', '!rank', 'Your rank and the time to the next one.'],
  ['daily', '', P, 'Anyone', '!daily', 'Claims the daily points bonus, about every 20 hours.'],
  ['give', 'pay', P, 'Anyone', '!give <user> <amount>', 'Gives some of your points to another chatter.'],
  ['gamble', 'bet', P, 'Anyone', '!gamble <amount|all|half|25%>', 'A coin-flip bet. Only when gambling is switched on.'],
  ['watchtime', '', P, 'Anyone', '!watchtime', 'Your tracked chat-activity time.'],
  ['leaderboard', 'top', P, 'Anyone', '!leaderboard [watch]', 'The top five by points, or by chat time with watch.'],
  ['duel', '', P, 'Anyone', '!duel <user> <amount>', 'Challenges a chatter to a points wager. Only when duels are on.'],
  ['accept', '', P, 'Anyone', '!accept', 'Accepts a duel challenge against you.'],
  ['decline', '', P, 'Anyone', '!decline', 'Declines a duel challenge against you.'],
  ['quote', '', G, 'Anyone', '!quote [id]', 'A random quote, or a specific one by id.'],
  ['8ball', '', G, 'Anyone', '!8ball <question>', 'Answers a yes or no question.'],
  ['queue', '', G, 'Anyone', '!queue [join|leave|list]', 'The viewer queue: who is up next to play with the streamer.'],
  ['giveaway', '', G, 'Anyone', '!giveaway [status]', 'Enters the running giveaway.'],
  ['commands', 'help', S, 'Anyone', '!commands', 'Links to the public commands page, or lists commands in chat.'],
  ['uptime', '', S, 'Anyone', '!uptime', 'How long the channel has been live.'],
  ['title', '', S, 'Anyone', '!title', 'The current stream title.'],
  ['game', '', S, 'Anyone', '!game', 'The current category.'],
  ['followage', '', S, 'Anyone', '!followage', 'How long you have followed. Needs the follower scope.'],
  ['clip', '', S, 'Anyone', '!clip', 'Clips the last 30 seconds. Needs the clips scope.'],
  ['setlimit', '', M, 'Moderators', '!setlimit <key> [value]', 'Shows or sets a tunable live.'],
  ['toggle', '', M, 'Moderators', '!toggle <key> [on|off]', 'Flips a feature on or off.'],
  ['timer', '', M, 'Moderators', '!timer add <name> <minutes> <message>', 'Scheduled messages that post only while live and chat is active.'],
  ['permit', '', M, 'Moderators', '!permit <user> [seconds]', 'Lets a chatter post links for a short while.'],
  ['blockterm', '', M, 'Moderators', '!blockterm add|remove <term>', 'Manages the blocked-terms list.'],
  ['allowdomain', '', M, 'Moderators', '!allowdomain add|remove <domain>', 'Manages always-allowed link domains.'],
  ['counter', '', M, 'Moderators', '!counter add|del|set|public <name>', 'Manages a named counter, such as deaths.'],
  ['addquote', '', M, 'Moderators', '!addquote <text>', 'Adds a quote.'],
  ['delquote', '', M, 'Moderators', '!delquote <id>', 'Removes a quote.'],
  ['predict', '', M, 'Moderators', '!predict start <seconds> <title> ; <outcome> ; <outcome>', 'Runs a native Twitch Prediction. Twitch handles the payout.'],
  ['so', 'shoutout', M, 'Moderators', '!so <username>', 'A native Twitch shoutout.'],
  ['poll', '', M, 'Moderators', '!poll <seconds> <question> ; <choice> ; <choice>', 'A native Twitch poll with two to five choices.'],
  ['addcom', 'editcom', M, 'Broadcaster only', '!addcom <name> <response>', 'Adds or edits a custom command. Only the broadcaster can run it.'],
  ['delcom', '', M, 'Broadcaster only', '!delcom <name>', 'Removes a custom command.'],
  ['comopt', '', M, 'Broadcaster only', '!comopt <name> cd <seconds|default>', 'Sets a custom command’s cooldown.'],
]

export const TB_WHO = ['All', 'Anyone', 'Moderators', 'Broadcaster only']

export const TB_RANKS = [
  ['Newcomer', 0],
  ['Regular', 1],
  ['Fan', 10],
  ['Veteran', 25],
  ['Legend', 60],
]

export const TB = {
  lead: 'A standalone Twitch chat bot for moderation, viewer engagement and optional stream alerts.',
  second:
    'It serves a public commands page, a settings dashboard behind your reverse proxy’s sign-in, and a chat overlay. It is not a song-request radio. That is PyxeeRadio.',
  stack: 'Python 3.11+, TwitchIO 3.3.2, aiohttp and SQLite, on a Linux server under systemd.',
  filters: {
    note: 'All three filters are off until you switch them on. Moderators and the broadcaster are never filtered, and VIPs are exempt by default.',
    escalation:
      'The bot warns at most once every 30 seconds per chatter, can delete the message if you allow it, and can time a chatter out after 3 strikes within 600 seconds. Those numbers are the defaults.',
  },
  points:
    'Every minute, each chatter who spoke in the last five minutes earns points while the stream is live, and subscribers can earn at a higher rate. Ranks follow tracked chat time. Gambling pays even money at a 45 percent chance, so the house keeps a small edge. Duels are a fair 50 percent.',
  overlay:
    'The chat overlay is a Browser Source that shows the last ten messages or ten minutes, whichever limit hits first. Emotes from Twitch, 7TV, BetterTTV and FrankerFaceZ draw as images. Your bot’s own messages never appear, and neither does anything AutoMod caught.',
  custom:
    'Custom commands are for the broadcaster only: only you can create, edit, delete or run them. They never appear on the public page or in !commands, and the reserved-name list keeps them from clashing with another bot.',
  hosting: [
    ['Binds to loopback', 'Publish it through Caddy, which gets the certificate, redirects HTTP and puts /settings behind a password.'],
    ['Sandboxed', 'The systemd unit denies writes outside data and logs, filters system calls and drops every capability.'],
    ['Health at /healthz', 'Chat connection, live state, the age of the last message and the database. It answers 503 only if the database is down.'],
    ['Daily backups', 'community.db is copied daily and the newest seven are kept. They live on the same disk, so copy them elsewhere.'],
    ['Deploys on push', 'A push to main updates the server over SSH and restarts the bot. The data folder is never touched.'],
  ],
  quickstart: [
    'git clone https://github.com/Pylxyr/PyxeeTB.git pyxeetb',
    'cd pyxeetb',
    'bash ./deploy/setup.sh   # packages, virtualenv, systemd unit, .env wizard',
    '.venv/bin/python bot.py --check-config   # validates .env, never touches Twitch',
  ],
  config: 'Four values are required: TWITCH_CLIENT_ID, TWITCH_CLIENT_SECRET, TWITCH_BOT_ID and TWITCH_OWNER_ID. Register the Twitch app with category Chat Bot, client type Confidential and redirect http://localhost:4343/oauth/callback.',
  licence: 'MIT.',
  commandsPage: 'https://pylxyr.github.io/PyxeeTB/commands',
}

/* ------------------------------------------------------------------ */
/*  How the three relate                                               */
/* ------------------------------------------------------------------ */

export const RELATIONS = [
  {
    a: 'PyxeeTB',
    b: 'PyxeeRadio',
    text: 'PyxeeTB runs the chat: moderation, points, custom commands and alerts. PyxeeRadio takes song requests and feeds OBS. PyxeeTB had song requests once; they were removed and live in PyxeeRadio now. They are separate programs and neither needs the other. Both default to port 8098, so change one if they share a machine. PyxeeRadio’s queue command is !sq because PyxeeTB already uses !queue, and PyxeeTB can reserve the command names another bot answers to.',
    weight: 'strong',
  },
  {
    a: 'PyxeeRadio',
    b: 'Pyxee',
    text: 'Related by name, different jobs. PyxeeRadio feeds a Twitch stream through OBS. Pyxee is a player for your own listening, with a library, playlists and themes. Both use yt-dlp to find audio and both play gaplessly. Pyxee is not a bot.',
    weight: 'medium',
  },
  {
    a: 'PyxeeTB',
    b: 'Pyxee',
    text: 'They share a name and an author, not code or features. PyxeeTB runs on a Linux server for a Twitch channel. Pyxee runs on a Windows PC.',
    weight: 'thin',
  },
]

export const LICENCES = 'PyxeeRadio is under the Unlicense. Pyxee and PyxeeTB are MIT. Each repository’s README has the licence details and third-party notices.'
