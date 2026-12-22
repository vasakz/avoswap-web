import AvocadoIcon from './AvocadoIcon'

export default function AvocadoRating({ value, onChange, readOnly = false, size = 44 }) {
  return (
    <div
      role={readOnly ? 'img' : 'radiogroup'}
      aria-label={readOnly ? `Rated ${value} out of 5 avocados` : 'Rate the avocado from 1 to 5'}
      className="flex gap-3"
    >
      {[1, 2, 3, 4, 5].map((n) => {
        const icon = <AvocadoIcon variant={n <= value ? 'ripe' : 'empty'} width={size} />

        if (readOnly) return <span key={n}>{icon}</span>

        return (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={value === n}
            aria-label={`${n} of 5`}
            onClick={() => onChange(n)}
            className="rounded-xl p-1 transition hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            {icon}
          </button>
        )
      })}
    </div>
  )
}