/* Feature inventories, written from the code of each project (not from its README).
   title: what it does. text: how it works. where: the file or function it was found in.
   Paths are relative to the repository root. */

export const INVENTORY = {
  Pyxee: [
    {
      title: 'Gapless playback and crossfade',
      text: 'The next song is opened and decoded while the current one plays, so the join is sample-accurate. With crossfade the two blend on an equal-power curve.',
      where: 'crates/audio/src/gapless.rs',
    },
    {
      title: 'Automix with a bass swap',
      text: 'For each pair of songs it picks gapless, a beat-matched mix or an outro mix from the measured tempo and sound, and hands the bass over between 45% and 55% of the overlap.',
      where: 'crates/audio/src/automix.rs, analysis.rs',
    },
    {
      title: 'Volume levelling',
      text: 'Each song is measured once (EBU R128 loudness and true peak), brought to a common target and remembered on disk.',
      where: 'crates/runtime/src/leveling.rs, analyzer.rs',
    },
    {
      title: 'Equalizer, tempo and pitch',
      text: 'A 10-band graphic equalizer with a preamp and soft limiter, and tempo or pitch changes through Signalsmith Stretch, all in the output callback.',
      where: 'crates/audio/src/eq.rs, tune.rs',
    },
    {
      title: 'YouTube Music without yt-dlp',
      text: 'Search, artist pages, charts, Explore, radios and playlists. Stream addresses come from YouTube’s own player endpoint; yt-dlp is only a fallback.',
      where: 'crates/sources/src/innertube.rs, ytmusic/',
    },
    {
      title: 'Your own files',
      text: 'Scans the folders you choose and plays MP3, FLAC, Ogg, Opus, M4A, AAC and WAV beside online songs. Decoding runs in the app through a minimal static FFmpeg.',
      where: 'crates/sources/src/local.rs, crates/audio/src/decode.rs',
    },
    {
      title: 'Synced lyrics',
      text: 'Timed lyrics come from LRCLIB and are kept on disk, so a song shows its words again without the network.',
      where: 'crates/lyrics/src/client.rs, store.rs',
    },
    {
      title: 'Android app on the same engine',
      text: 'A Kotlin app calls the shared Rust engine over JNI and offers four looks: Liquid Glass, Bloom, Vinyl and Ink.',
      where: 'crates/ffi/src/jni_api.rs, android/app/',
    },
    {
      title: 'Library, imports and offline',
      text: 'Likes, playlists and history stay in a local database. Import from a YouTube or Deezer link, Spotify, CSV, M3U or a text list; back up to one JSON file; keep lists offline.',
      where: 'crates/library/src/backup.rs, crates/runtime/src/list_import.rs, offline.rs',
    },
    {
      title: 'Desktop extras',
      text: 'SponsorBlock skips (only a hash prefix is sent), sleep timer, tray controls, mini player, Discord presence and Last.fm scrobbling. The online ones start off.',
      where: 'crates/sources/src/sponsorblock.rs, crates/app/src/shell/',
    },
  ],

  PyxeeBot: [
    {
      title: 'Play from links or names',
      text: 'Paste a video or playlist link, or type a name. yt-dlp resolves the stream and FFmpeg re-encodes it to Opus for Discord.',
      where: 'musicbot/cogs/music/_resolver.py, _extraction.py, _ffmpeg.py',
    },
    {
      title: 'Search with a picker',
      text: 'The search command lists up to ten results to pick from, instead of queuing the top match.',
      where: 'musicbot/cogs/music/_search_commands.py, views.py (SearchSelectionView)',
    },
    {
      title: 'Queue and playback controls',
      text: 'Skip, skip-to, vote-skip, seek, volume, loop modes, shuffle, move and remove, as prefix commands and as slash commands.',
      where: 'musicbot/cogs/music/_playback_commands.py, _queue_commands.py',
    },
    {
      title: 'Live now-playing panel',
      text: 'A message with buttons that stays in step with the queue, so playback can be controlled without typing commands.',
      where: 'musicbot/cogs/music/_panel.py, views.py (NowPlayingView)',
    },
    {
      title: 'Last.fm curation',
      text: 'The vibe command suggests similar tracks you can deselect before queuing, and can save or load them as a named playlist. Autoplay keeps music going when the queue runs dry.',
      where: 'musicbot/cogs/curation.py',
    },
    {
      title: 'Queues survive restarts',
      text: 'Per-server queue snapshots, named playlists and play history live in SQLite, with most-played tracks and top requesters.',
      where: 'musicbot/database.py, cogs/music/_queue_commands.py',
    },
    {
      title: 'DJ role and per-server settings',
      text: 'Set a DJ role, a prefix, stay-in-channel, autoplay, requester mentions and link previews for each server.',
      where: 'musicbot/cogs/admin.py',
    },
    {
      title: 'Privacy tools',
      text: 'People can see and erase what the bot stores about them. History is deleted after a retention period, and a server’s data goes when the bot leaves.',
      where: 'musicbot/cogs/admin.py, database.py',
    },
    {
      title: 'Hardened hosting',
      text: 'Private and internal addresses are refused, mentions can’t ping roles, secrets are removed from the environment, and the deploy scripts add a systemd sandbox and an egress filter.',
      where: 'musicbot/cogs/music/_urlsafety.py, deploy/musicbot.service, deploy/egress_filter.sh',
    },
  ],

  Wishtory: [
    {
      title: 'Pity and 50/50 state',
      text: 'Computes the pity counter, soft and hard pity distance and whether the next 5-star is guaranteed from the stored pulls.',
      where: 'crates/wishtory-core/src/pity.rs, rules.rs',
    },
    {
      title: 'Reads pulls from the game’s own files',
      text: 'Finds the game through its logs and extracts the history address from the game’s cache, read-only, so a running game is never blocked.',
      where: 'crates/wishtory-core/src/discover.rs, authkey.rs',
    },
    {
      title: 'Three games, many accounts',
      text: 'Genshin Impact, Honkai: Star Rail and Zenless Zone Zero, with several accounts in one local SQLite database and a nickname for each.',
      where: 'crates/wishtory-core/src/db.rs, nickname.rs, models.rs',
    },
    {
      title: 'Import and export',
      text: 'UIGF v4 and the older v2/v3, SRGF v1 and Paimon.moe files, plus a full backup export.',
      where: 'crates/wishtory-core/src/uigf.rs',
    },
    {
      title: 'Signed catalog updates',
      text: 'Banners, item names and rules arrive as a signed catalog checked against a public key (Ed25519), without a new app release.',
      where: 'crates/wishtory-core/src/catalog.rs, catalog/, .github/workflows/catalog-release.yml',
    },
    {
      title: 'Update impact review',
      text: 'Before a catalog update is applied, the app works out on your PC what it would change in your saved pulls and waits for your review.',
      where: 'crates/wishtory-core/src/impact.rs',
    },
    {
      title: 'Encrypted Google Drive backup',
      text: 'Backups are encrypted on the PC (ChaCha20-Poly1305, Argon2 key) and stored in the hidden app-data folder of your Drive. Sign-in uses OAuth with PKCE.',
      where: 'crates/wishtory-core/src/cloud/vault.rs, oauth.rs, drive.rs',
    },
    {
      title: 'Linux through Wine and Proton',
      text: 'Finds game prefixes and turns the Windows paths in a game log into real files.',
      where: 'crates/wishtory-core/src/wine.rs',
    },
    {
      title: 'Live banner board',
      text: 'Every banner running now, shown on the artwork of what it features, with time left and your pity on it. Svelte 5 in a Tauri 2 window.',
      where: 'src/components/BannerBoard.svelte, LiveHero.svelte',
    },
  ],

  Tally: [
    {
      title: 'Safe to spend today',
      text: 'The budget minus spending before today, divided by the days left in the month, minus today’s spending. It goes negative when today is over.',
      where: 'lib/logic/budget_math.dart (safeToSpendToday)',
    },
    {
      title: 'Month, week and category views',
      text: 'A month progress bar, this week’s spending by day and an animated donut of spending by category.',
      where: 'lib/ui/screens/dashboard.dart, lib/ui/widgets/charts.dart',
    },
    {
      title: 'Budgets per category',
      text: 'An overall monthly budget with optional limits for single categories.',
      where: 'lib/ui/screens/budgets.dart',
    },
    {
      title: 'Tracker with search and filters',
      text: 'Browse month by month, search notes and filter transactions through a filter sheet.',
      where: 'lib/ui/screens/tracker.dart',
    },
    {
      title: 'Recurring bills',
      text: 'A bill becomes an expense once its due day has arrived.',
      where: 'lib/logic/recurring.dart',
    },
    {
      title: 'CSV export and import',
      text: 'Exports every transaction as CSV with a byte-order mark for spreadsheets, and reads that same file back in.',
      where: 'lib/logic/csv_export.dart, csv_import.dart',
    },
    {
      title: 'Backup file',
      text: 'A .tally file is gzip-compressed JSON behind a version header. It is not encrypted, and files over 50 MB are refused.',
      where: 'lib/logic/backup.dart',
    },
    {
      title: 'Offline by design',
      text: 'Data stays in the app’s private storage and the Android build script forbids the INTERNET permission.',
      where: 'tool/prepare_android.sh, lib/state/store.dart',
    },
    {
      title: 'Respects reduced motion',
      text: 'Reveals, tab changes and the About route turn instant when the system asks for less animation.',
      where: 'lib/ui/widgets/common.dart, lib/ui/screens/dashboard.dart',
    },
  ],

  AK400SE: [
    {
      title: 'Temperature, usage or both',
      text: 'Shows CPU temperature, CPU usage, or alternates them every 3, 5, 7 or 10 seconds. The bar always follows usage.',
      where: 'src/ModeScheduler.cs, src/Settings.cs',
    },
    {
      title: 'Celsius or Fahrenheit',
      text: 'A mode byte selects the unit and the conversion is done on the PC.',
      where: 'src/Packet.cs (ToFahrenheit)',
    },
    {
      title: 'Over-temperature alarm',
      text: 'The display flashes when the CPU reaches a limit you choose, 75 to 100 °C, 90 °C by default.',
      where: 'src/Engine.cs, src/Packet.cs',
    },
    {
      title: 'Device checks before any write',
      text: 'Vendor ID, product ID, product name and the report layout the device declares must all match, so the regular AK400 Digital is refused.',
      where: 'src/DeviceCheck.cs, src/HidDescriptor.cs',
    },
    {
      title: 'Clamped, rate-limited frames',
      text: 'There is no way to send raw bytes. Every value is clamped and frames are at least 500 ms apart.',
      where: 'src/Packet.cs, src/WriteGuard.cs',
    },
    {
      title: 'Read-only CPU access',
      text: 'LibreHardwareMonitor runs with only the CPU group enabled. Temperature needs the separate PawnIO driver.',
      where: 'src/Cpu.cs, src/Ui/PawnIo.cs',
    },
    {
      title: 'Live 7-segment readout',
      text: 'The window shows temperature and usage in the DSEG7 font and follows the Windows light or dark setting.',
      where: 'src/Ui/DigitalFont.cs, DarkMode.cs, MainForm.cs',
    },
    {
      title: 'Starts without a UAC prompt',
      text: 'The installer creates a scheduled task that runs the app elevated, so start-up needs no prompt. Installing a new version removes the old one.',
      where: 'src/TaskXml.cs, src/Ui/StartTask.cs, installer/AK400SE.iss',
    },
    {
      title: 'Tray app with no network use',
      text: 'One thread wakes once per second, and the app has no telemetry or update check. Settings live in one JSON file.',
      where: 'src/Ui/TrayApp.cs, src/Settings.cs',
    },
  ],
}
