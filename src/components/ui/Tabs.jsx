export default function Tabs({ tabs, active, onChange, label, idPrefix = 'tabs', badges = {} }) {
  function handleKeyDown(event, index) {
    let next = null
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length
    if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = tabs.length - 1
    if (next === null) return
    event.preventDefault()
    onChange(tabs[next].id)
    document.getElementById(`${idPrefix}-tab-${tabs[next].id}`)?.focus()
  }

  return (
    <div
      role="tablist"
      aria-label={label}
      className="inline-flex max-w-full gap-1 overflow-x-auto rounded-full bg-surface p-1"
    >
      {tabs.map((tab, index) => {
        const selected = tab.id === active
        const badge = badges[tab.id] ?? 0
        return (
          <button
            key={tab.id}
            id={`${idPrefix}-tab-${tab.id}`}
            type="button"
            role="tab"
            aria-selected={selected}
            aria-controls={`${idPrefix}-panel-${tab.id}`}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(tab.id)}
            onKeyDown={(event) => handleKeyDown(event, index)}
            className={`flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
              selected ? 'bg-primary font-semibold text-white' : 'text-muted hover:text-ink'
            }`}
          >
            {tab.icon && <tab.icon size={16} aria-hidden="true" />}
            {tab.label}
            {badge > 0 && (
              <span
                className={`min-w-6 rounded-full px-2 py-0.5 text-xs font-bold ${
                  selected ? 'bg-white text-primary' : 'bg-accent text-primary'
                }`}
              >
                {badge}
                <span className="sr-only"> waiting for your reply</span>
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}
