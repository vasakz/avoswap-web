import { useId } from 'react'

export default function Input({
  label,
  error,
  className = '',
  id,
  ...props
}) {
  const autoId = useId()
  const inputId = id || autoId
  const errorId = `${inputId}-error`

  return (
    <div className={`flex flex-col gap-2 ${className}`}>
      {label && (
        <label htmlFor={inputId} className="pl-2 text-sm text-muted">
          {label}
        </label>
      )}
      <input
        id={inputId}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined}
        className={`min-h-14 w-full rounded-full bg-surface px-6 text-base text-ink placeholder:text-muted focus-visible:outline-2 focus-visible:outline-accent ${
          error ? 'outline-2 outline-red-700' : ''
        }`}
        {...props}
      />
      {error && (
        <p id={errorId} className="pl-2 text-sm text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}