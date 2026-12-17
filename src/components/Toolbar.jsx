export const RECENT = [
  ['any', 'Any time', Infinity],
  ['7', 'Past week', 7],
  ['30', 'Past month', 30],
  ['90', 'Past 3 months', 90],
]

/* Search, language filter, recent-activity filter and order. Every control is a real filter:
   the results below and the count in the live region follow it. */
export default function Toolbar({ q, setQ, searchRef, lang, setLang, languages, recent, setRecent, sort, setSort, shown, total, dirty, reset }) {
  return (
    <form className="toolbar" role="search" aria-label="Find a project" onSubmit={(e) => e.preventDefault()}>
      <div className="field grow">
        <label htmlFor="q">Search</label>
        <div className="search">
          <input
            id="q"
            ref={searchRef}
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => { if (e.key === 'Escape') { if (q) setQ(''); else e.currentTarget.blur() } }}
            placeholder="Name, language, feature"
            autoComplete="off"
            spellCheck="false"
            enterKeyHint="search"
          />
          <kbd aria-hidden="true" title="Press / to search">/</kbd>
        </div>
      </div>

      <div className="field">
        <span id="lang-l" className="label">Language</span>
        <div className="chips" role="group" aria-labelledby="lang-l">
          {['All', ...languages].map((l) => {
            const v = l === 'All' ? '' : l
            return <button key={l} type="button" aria-pressed={lang === v} onClick={() => setLang(v)}>{l}</button>
          })}
        </div>
      </div>

      <div className="field">
        <label htmlFor="recent">Updated</label>
        <select id="recent" value={recent} onChange={(e) => setRecent(e.target.value)}>
          {RECENT.map(([v, label]) => <option key={v} value={v}>{label}</option>)}
        </select>
      </div>

      <div className="field">
        <label htmlFor="sort">Order</label>
        <select id="sort" value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="featured">Featured first</option>
          <option value="updated">Recently updated</option>
          <option value="name">Name</option>
        </select>
      </div>

      <p className="count" role="status" aria-live="polite">
        Showing {shown} of {total} projects
        {dirty && <button type="button" className="link" onClick={reset}>Clear all filters</button>}
      </p>
    </form>
  )
}
