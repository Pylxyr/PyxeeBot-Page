export default function Rail({ list, active }) {
  return (
    <nav className="rail" aria-label="Jump to a project" data-show={active >= 0}>
      {list.map((p, i) => (
        <a key={p.name} href={`#${p.name}`} aria-current={i === active ? 'true' : undefined} style={{ '--hue': p.hue }}>
          <span>{p.name}</span><i aria-hidden="true" />
        </a>
      ))}
    </nav>
  )
}
