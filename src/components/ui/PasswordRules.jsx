import { Check, Circle } from 'lucide-react'
import { checkPassword } from '../../utils/password'

export default function PasswordRules({ value }) {
  const results = checkPassword(value)

  return (
    <ul aria-label="Password rules" className="flex flex-col gap-1 pl-2">
      {results.map((rule) => (
        <li
          key={rule.id}
          className={`flex items-center gap-2 text-sm ${
            rule.passed ? 'text-primary' : 'text-muted'
          }`}
        >
          {rule.passed ? (
            <Check size={16} aria-hidden="true" />
          ) : (
            <Circle size={16} aria-hidden="true" />
          )}
          <span>{rule.label}</span>
          <span className="sr-only">{rule.passed ? '(done)' : '(missing)'}</span>
        </li>
      ))}
    </ul>
  )
}
