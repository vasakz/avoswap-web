export default function Chip({
  selected = false,
  className = '',
  children,
  ...props
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      className={`inline-flex min-h-11 items-center rounded-full px-5 text-base transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        selected
          ? 'bg-primary font-semibold text-white'
          : 'bg-surface text-ink hover:bg-surface/70'
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  )
}