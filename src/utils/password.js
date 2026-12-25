export const passwordRules = [
  { id: 'length', label: 'At least 8 characters', test: (value) => value.length >= 8 },
  { id: 'lower', label: 'One lowercase letter', test: (value) => /\p{Ll}/u.test(value) },
  { id: 'upper', label: 'One uppercase letter', test: (value) => /\p{Lu}/u.test(value) },
  { id: 'number', label: 'One number', test: (value) => /\d/.test(value) },
]

export function checkPassword(value) {
  return passwordRules.map((rule) => ({ ...rule, passed: rule.test(value) }))
}

export function isPasswordValid(value) {
  return passwordRules.every((rule) => rule.test(value))
}
