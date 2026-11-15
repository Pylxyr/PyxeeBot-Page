import { useEffect, useRef, useState } from 'react'

/* A tab list that follows the WAI-ARIA tabs pattern: roving tabindex, arrow
   keys, Home and End. With activation "auto" a tab opens as focus lands on
   it; with "manual" arrows only move focus and Enter or Space opens it. */

export default function Tabs({
  label,
  tabs,
  value,
  onChange,
  idPrefix,
  panelId,
  orientation = 'horizontal',
  activation = 'auto',
  className = '',
  children,
}) {
  const refs = useRef({})
  const [rove, setRove] = useState(value)

  useEffect(() => setRove(value), [value])

  const move = (i) => {
    const t = tabs[(i + tabs.length) % tabs.length]
    setRove(t.id)
    refs.current[t.id]?.focus()
    if (activation === 'auto') onChange(t.id)
  }

  const onKey = (e, i) => {
    const vertical = orientation === 'vertical'
    const next = vertical ? 'ArrowDown' : 'ArrowRight'
    const prev = vertical ? 'ArrowUp' : 'ArrowLeft'
    if (e.key === next) move(i + 1)
    else if (e.key === prev) move(i - 1)
    else if (e.key === 'Home') move(0)
    else if (e.key === 'End') move(tabs.length - 1)
    else return
    e.preventDefault()
  }

  return (
    <div
      className={`tabs ${className}`}
      role="tablist"
      aria-label={label}
      aria-orientation={orientation}
    >
      {tabs.map((t, i) => {
        const selected = t.id === value
        return (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`${idPrefix}-tab-${t.id}`}
            ref={(n) => (refs.current[t.id] = n)}
            className="tab"
            aria-selected={selected}
            aria-controls={panelId}
            tabIndex={t.id === rove ? 0 : -1}
            onClick={() => onChange(t.id)}
            onKeyDown={(e) => onKey(e, i)}
            onFocus={() => setRove(t.id)}
            data-long={t.label}
            data-short={t.short ?? t.label}
          >
            {t.render ? t.render() : <span className="tab-label">{t.label}</span>}
            {t.hint && <span className="tab-hint">{t.hint}</span>}
          </button>
        )
      })}
      {children}
    </div>
  )
}
