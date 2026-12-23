import { useId } from 'react'
import { ChevronDown } from 'lucide-react'

export default function Select({
  label,
  error,
  options,
  placeholder,
  className = '',
  id,
  ...props
}) {
  const autoId = useId()
  const selectId = id || autoId
  const errorId = `${selectId}-error`

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {label && (
        <label htmlFor={selectId} className="pl-2 text-sm text-muted">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          id={selectId}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={error ? errorId : undefined}
          className={`min-h-14 w-full appearance-none rounded-full bg-surface pl-6 pr-12 text-base focus-visible:outline-2 focus-visible:outline-accent ${
            props.value ? 'text-ink' : 'text-muted'
          } ${error ? 'outline-2 outline-red-700' : ''}`}
          {...props}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((option) => {
            const value = typeof option === 'string' ? option : option.value
            const text = typeof option === 'string' ? option : option.label
            return (
              <option key={value} value={value}>
                {text}
              </option>
            )
          })}
        </select>
        <ChevronDown
          size={20}
          aria-hidden="true"
          className="pointer-events-none absolute right-5 top-1/2 -translate-y-1/2 text-muted"
        />
      </div>
      {error && (
        <p id={errorId} className="pl-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}