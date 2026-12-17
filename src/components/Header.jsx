const THEMES = [['system', 'System'], ['light', 'Light'], ['dark', 'Dark']]

export function Brand() {
  return (
    <a className="brand" href="#top" aria-label="Pylxyr, back to top">
      <svg viewBox="0 0 28 20" width="28" height="20" aria-hidden="true">
        <rect x="1" y="9" width="4" height="10" /><rect x="8" y="3" width="4" height="16" /><rect x="15" y="6" width="4" height="13" /><rect x="22" y="12" width="4" height="7" />
      </svg>
      <span>Pylxyr</span>
    </a>
  )
}

export function ThemeSwitch({ theme, setTheme }) {
  return (
    <div className="seg" role="group" aria-label="Colour theme">
      {THEMES.map(([v, label]) => (
        <button key={v} type="button" aria-pressed={theme === v} onClick={() => setTheme(v)}>{label}</button>
      ))}
    </div>
  )
}
