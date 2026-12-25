import { ChevronRight } from 'lucide-react'

export default function ListRow({
  title,
  subtitle,
  image,
  selected = false,
  expanded,
  controls,
  onClick,
  className = '',
}) {
  const Tag = onClick ? 'button' : 'div'
  const isAccordion = expanded !== undefined
  const highlighted = selected || expanded === true

  return (
    <Tag
      type={onClick ? 'button' : undefined}
      onClick={onClick}
      aria-pressed={onClick && !isAccordion ? selected : undefined}
      aria-expanded={onClick && isAccordion ? expanded : undefined}
      aria-controls={onClick && isAccordion ? controls : undefined}
      className={`flex w-full items-center gap-4 rounded-3xl bg-surface px-5 py-4 text-left transition ${
        highlighted ? 'ring-2 ring-primary' : ''
      } ${
        onClick
          ? 'hover:bg-surface/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent'
          : ''
      } ${className}`}
    >
      {image ? (
        <img src={image} alt="" className="h-11 w-11 shrink-0 rounded-full object-cover" />
      ) : (
        <span className="h-11 w-11 shrink-0 rounded-full bg-accent/40" aria-hidden="true" />
      )}
      <span className="flex-1">
        <span className="block font-semibold text-ink">{title}</span>
        {subtitle && <span className="block text-sm text-muted">{subtitle}</span>}
      </span>
      {onClick && (
        <ChevronRight
          size={20}
          className={`text-muted transition-transform ${expanded ? 'rotate-90' : ''}`}
          aria-hidden="true"
        />
      )}
    </Tag>
  )
}
